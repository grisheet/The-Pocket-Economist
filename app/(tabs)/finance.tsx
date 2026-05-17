import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  getFinancialData,
  saveFinancialData,
  getProfile,
  FinancialData,
  FinancialGoal,
  Bill,
} from '../../lib/storage';
import { Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { useTheme, ThemeColors } from '../../lib/theme-context';

// ─── Budget category data ────────────────────────────────────────────────────
const BUDGET_CATEGORIES = [
  { name: 'Housing',       pct: 35, color: '#1B2A4A' },
  { name: 'Food',          pct: 15, color: '#2D9F6F' },
  { name: 'Transport',     pct: 12, color: '#2563EB' },
  { name: 'Entertainment', pct: 8,  color: '#E6A817' },
  { name: 'Savings',       pct: 20, color: '#7C3AED' },
  { name: 'Other',         pct: 10, color: '#D14B4B' },
];

// ─── Default bills ────────────────────────────────────────────────────────────
const DEFAULT_BILLS: Bill[] = [
  { id: 'b1', name: 'Rent',           amount: 1200, dueDate: 'Apr 5',  isPaid: false, isRecurring: true },
  { id: 'b2', name: 'Phone',          amount: 85,   dueDate: 'Apr 12', isPaid: false, isRecurring: true },
  { id: 'b3', name: 'Internet',       amount: 60,   dueDate: 'Apr 15', isPaid: true,  isRecurring: true },
  { id: 'b4', name: 'Car Insurance',  amount: 145,  dueDate: 'Apr 18', isPaid: false, isRecurring: true },
  { id: 'b5', name: 'Gym Membership', amount: 40,   dueDate: 'Apr 22', isPaid: false, isRecurring: true },
];

// ─── Calculator definitions ───────────────────────────────────────────────────
type CalcId =
  | 'compound'
  | 'loan'
  | 'retirement'
  | 'debt'
  | 'emergency'
  | 'tax';

interface Calculator {
  id: CalcId;
  name: string;
  description: string;
  icon: string;
  color: string;
}

const CALCULATORS: Calculator[] = [
  { id: 'compound',   name: 'Compound Interest', description: 'See your money grow over time',          icon: 'trending-up',         color: '#2D9F6F' },
  { id: 'loan',       name: 'Loan Payment',      description: 'Calculate monthly payment on any loan',  icon: 'home-outline',        color: '#1B2A4A' },
  { id: 'retirement', name: 'Retirement',        description: 'Project your nest egg at retirement',    icon: 'time-outline',        color: '#7C3AED' },
  { id: 'debt',       name: 'Debt Payoff',       description: 'Find your debt-free date',               icon: 'cut-outline',         color: '#D14B4B' },
  { id: 'emergency',  name: 'Emergency Fund',    description: 'How much should you save?',              icon: 'shield-checkmark-outline', color: '#2563EB' },
  { id: 'tax',        name: 'Tax Estimator',     description: 'Estimate your federal income tax',       icon: 'document-text-outline', color: '#E6A817' },
];

// ─── Financial math helpers ───────────────────────────────────────────────────
function calcCompoundInterest(
  principal: number,
  monthlyContrib: number,
  annualRate: number,
  years: number,
): number {
  const r = annualRate / 100 / 12;
  const n = years * 12;
  if (r === 0) return principal + monthlyContrib * n;
  const futureValue =
    principal * Math.pow(1 + r, n) +
    monthlyContrib * ((Math.pow(1 + r, n) - 1) / r);
  return futureValue;
}

function calcLoanPayment(
  loanAmount: number,
  annualRate: number,
  termYears: number,
): number {
  const r = annualRate / 100 / 12;
  const n = termYears * 12;
  if (r === 0) return loanAmount / n;
  return (loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

function calcRetirement(
  currentAge: number,
  retirementAge: number,
  currentSavings: number,
  monthlyContrib: number,
  annualReturn: number,
): number {
  const years = retirementAge - currentAge;
  return calcCompoundInterest(currentSavings, monthlyContrib, annualReturn, years);
}

function calcDebtPayoff(
  balance: number,
  annualRate: number,
  monthlyPayment: number,
): { months: number; totalInterest: number } {
  const r = annualRate / 100 / 12;
  if (r === 0) {
    const months = Math.ceil(balance / monthlyPayment);
    return { months, totalInterest: 0 };
  }
  if (monthlyPayment <= balance * r) {
    return { months: Infinity, totalInterest: Infinity };
  }
  const months = Math.ceil(
    -Math.log(1 - (balance * r) / monthlyPayment) / Math.log(1 + r),
  );
  const totalPaid = monthlyPayment * months;
  return { months, totalInterest: Math.max(0, totalPaid - balance) };
}

function calcFederalTax(income: number, filingStatus: 'single' | 'married'): number {
  // 2024 approximate brackets
  const brackets =
    filingStatus === 'single'
      ? [
          { limit: 11600,  rate: 0.10 },
          { limit: 47150,  rate: 0.12 },
          { limit: 100525, rate: 0.22 },
          { limit: 191950, rate: 0.24 },
          { limit: 243725, rate: 0.32 },
          { limit: 609350, rate: 0.35 },
          { limit: Infinity, rate: 0.37 },
        ]
      : [
          { limit: 23200,  rate: 0.10 },
          { limit: 94300,  rate: 0.12 },
          { limit: 201050, rate: 0.22 },
          { limit: 383900, rate: 0.24 },
          { limit: 487450, rate: 0.32 },
          { limit: 731200, rate: 0.35 },
          { limit: Infinity, rate: 0.37 },
        ];

  const standardDeduction = filingStatus === 'single' ? 14600 : 29200;
  const taxableIncome = Math.max(0, income - standardDeduction);
  let tax = 0;
  let prev = 0;
  for (const bracket of brackets) {
    if (taxableIncome <= prev) break;
    const taxable = Math.min(taxableIncome, bracket.limit) - prev;
    tax += taxable * bracket.rate;
    prev = bracket.limit;
  }
  return tax;
}

function fmt(n: number): string {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

// ─── Budget ring (simple View-based) ─────────────────────────────────────────
function BudgetRing({ spent, budget }: { spent: number; budget: number }) {
  const { colors } = useTheme();
  const pct = Math.min(1, spent / budget);
  const size = 140;
  const stroke = 14;
  // We simulate with nested circles
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: size, height: size }}>
      {/* Outer track */}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderColor: colors.border,
          position: 'absolute',
        }}
      />
      {/* Progress overlay — we use a clip trick with a rotated half-circle pair */}
      <RingProgress pct={pct} size={size} stroke={stroke} />
      {/* Center text */}
      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: FontSize.xl, fontWeight: '700', color: colors.text }}>
          {Math.round(pct * 100)}%
        </Text>
        <Text style={{ fontSize: FontSize.xs, color: colors.textSecondary }}>spent</Text>
      </View>
    </View>
  );
}

function RingProgress({ pct, size, stroke }: { pct: number; size: number; stroke: number }) {
  const { colors } = useTheme();
  // Use two half-circle clips to render progress arc via View rotation
  const color = pct > 0.9 ? colors.negative : pct > 0.7 ? colors.warning : colors.accent;
  const r = size / 2;

  // Angle in degrees
  const angleDeg = pct * 360;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: r,
        position: 'absolute',
        overflow: 'hidden',
      }}
    >
      {/* Left half */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: r,
          height: size,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: size,
            height: size,
            borderRadius: r,
            borderWidth: stroke,
            borderColor: color,
            transform: [{ rotate: `${Math.min(angleDeg - 180, 0)}deg` }],
            opacity: angleDeg > 180 ? 1 : 0,
          }}
        />
      </View>
      {/* Right half */}
      <View
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          width: r,
          height: size,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            width: size,
            height: size,
            borderRadius: r,
            borderWidth: stroke,
            borderColor: color,
            transform: [{ rotate: `${Math.min(angleDeg, 180)}deg` }],
          }}
        />
      </View>
    </View>
  );
}

// ─── Calculator Modal ─────────────────────────────────────────────────────────
interface CalcModalProps {
  calc: Calculator | null;
  onClose: () => void;
}

function CalculatorModal({ calc, onClose }: CalcModalProps) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [result, setResult] = useState<React.ReactNode | null>(null);
  const [filingStatus, setFilingStatus] = useState<'single' | 'married'>('single');

  useEffect(() => {
    setFields({});
    setResult(null);
    setFilingStatus('single');
  }, [calc]);

  const set = (key: string, val: string) =>
    setFields((prev) => ({ ...prev, [key]: val }));
  const num = (key: string) => parseFloat(fields[key] || '0') || 0;

  function calculate() {
    if (!calc) return;
    switch (calc.id) {
      case 'compound': {
        const fv = calcCompoundInterest(num('principal'), num('monthly'), num('rate'), num('years'));
        const totalContrib = num('principal') + num('monthly') * num('years') * 12;
        const earned = fv - totalContrib;
        setResult(
          <View>
            <ResultRow label="Future Value" value={fmt(fv)} big />
            <ResultRow label="Total Contributed" value={fmt(totalContrib)} />
            <ResultRow label="Interest Earned" value={fmt(earned)} accent />
          </View>,
        );
        break;
      }
      case 'loan': {
        const mp = calcLoanPayment(num('amount'), num('rate'), num('years'));
        const totalPaid = mp * num('years') * 12;
        const totalInterest = totalPaid - num('amount');
        setResult(
          <View>
            <ResultRow label="Monthly Payment" value={fmt(mp)} big />
            <ResultRow label="Total Paid" value={fmt(totalPaid)} />
            <ResultRow label="Total Interest" value={fmt(totalInterest)} warn />
          </View>,
        );
        break;
      }
      case 'retirement': {
        const fv = calcRetirement(
          num('currentAge'),
          num('retirementAge'),
          num('savings'),
          num('monthly'),
          num('rate'),
        );
        const years = num('retirementAge') - num('currentAge');
        const totalContrib = num('savings') + num('monthly') * years * 12;
        setResult(
          <View>
            <ResultRow label="Projected Savings" value={fmt(fv)} big />
            <ResultRow label="Total Contributed" value={fmt(totalContrib)} />
            <ResultRow label="Investment Growth" value={fmt(fv - totalContrib)} accent />
          </View>,
        );
        break;
      }
      case 'debt': {
        const { months, totalInterest } = calcDebtPayoff(
          num('balance'),
          num('rate'),
          num('payment'),
        );
        if (!isFinite(months)) {
          setResult(
            <Text style={[styles.calcErrorText, { color: colors.negative }]}>
              Your payment doesn't cover the interest. Increase your monthly payment.
            </Text>,
          );
          return;
        }
        const years = Math.floor(months / 12);
        const remainingMonths = months % 12;
        const timeStr =
          years > 0
            ? `${years} yr${years > 1 ? 's' : ''} ${remainingMonths} mo`
            : `${months} months`;
        setResult(
          <View>
            <ResultRow label="Time to Pay Off" value={timeStr} big />
            <ResultRow label="Total Interest Paid" value={fmt(totalInterest)} warn />
            <ResultRow label="Total Paid" value={fmt(num('balance') + totalInterest)} />
          </View>,
        );
        break;
      }
      case 'emergency': {
        const monthly = num('monthly');
        setResult(
          <View>
            <ResultRow label="3-Month Fund" value={fmt(monthly * 3)} />
            <ResultRow label="6-Month Fund" value={fmt(monthly * 6)} accent big />
            <ResultRow label="9-Month Fund" value={fmt(monthly * 9)} />
            <ResultRow label="12-Month Fund" value={fmt(monthly * 12)} />
          </View>,
        );
        break;
      }
      case 'tax': {
        const income = num('income');
        const tax = calcFederalTax(income, filingStatus);
        const effectiveRate = income > 0 ? (tax / income) * 100 : 0;
        const afterTax = income - tax;
        setResult(
          <View>
            <ResultRow label="Estimated Federal Tax" value={fmt(tax)} big warn />
            <ResultRow label="Effective Tax Rate" value={`${effectiveRate.toFixed(1)}%`} />
            <ResultRow label="After-Tax Income" value={fmt(afterTax)} accent />
            <Text style={[styles.calcDisclaimer, { color: colors.textTertiary }]}>
              * Simplified estimate. Consult a tax professional for accuracy.
            </Text>
          </View>,
        );
        break;
      }
    }
  }

  if (!calc) return null;

  const renderInputs = () => {
    switch (calc.id) {
      case 'compound':
        return (
          <>
            <CalcInput label="Principal ($)" value={fields['principal']} onChangeText={(v) => set('principal', v)} placeholder="10000" />
            <CalcInput label="Monthly Contribution ($)" value={fields['monthly']} onChangeText={(v) => set('monthly', v)} placeholder="200" />
            <CalcInput label="Annual Interest Rate (%)" value={fields['rate']} onChangeText={(v) => set('rate', v)} placeholder="7" />
            <CalcInput label="Years" value={fields['years']} onChangeText={(v) => set('years', v)} placeholder="30" />
          </>
        );
      case 'loan':
        return (
          <>
            <CalcInput label="Loan Amount ($)" value={fields['amount']} onChangeText={(v) => set('amount', v)} placeholder="25000" />
            <CalcInput label="Annual Interest Rate (%)" value={fields['rate']} onChangeText={(v) => set('rate', v)} placeholder="6.5" />
            <CalcInput label="Loan Term (years)" value={fields['years']} onChangeText={(v) => set('years', v)} placeholder="5" />
          </>
        );
      case 'retirement':
        return (
          <>
            <CalcInput label="Current Age" value={fields['currentAge']} onChangeText={(v) => set('currentAge', v)} placeholder="30" />
            <CalcInput label="Retirement Age" value={fields['retirementAge']} onChangeText={(v) => set('retirementAge', v)} placeholder="65" />
            <CalcInput label="Current Savings ($)" value={fields['savings']} onChangeText={(v) => set('savings', v)} placeholder="15000" />
            <CalcInput label="Monthly Contribution ($)" value={fields['monthly']} onChangeText={(v) => set('monthly', v)} placeholder="500" />
            <CalcInput label="Expected Annual Return (%)" value={fields['rate']} onChangeText={(v) => set('rate', v)} placeholder="7" />
          </>
        );
      case 'debt':
        return (
          <>
            <CalcInput label="Balance ($)" value={fields['balance']} onChangeText={(v) => set('balance', v)} placeholder="8000" />
            <CalcInput label="Annual Interest Rate (%)" value={fields['rate']} onChangeText={(v) => set('rate', v)} placeholder="19.99" />
            <CalcInput label="Monthly Payment ($)" value={fields['payment']} onChangeText={(v) => set('payment', v)} placeholder="250" />
          </>
        );
      case 'emergency':
        return (
          <CalcInput label="Monthly Expenses ($)" value={fields['monthly']} onChangeText={(v) => set('monthly', v)} placeholder="3000" />
        );
      case 'tax':
        return (
          <>
            <CalcInput label="Annual Income ($)" value={fields['income']} onChangeText={(v) => set('income', v)} placeholder="65000" />
            <Text style={[styles.calcLabel, { color: colors.text }]}>Filing Status</Text>
            <View style={styles.filingRow}>
              {(['single', 'married'] as const).map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.filingBtn,
                    { borderColor: colors.border },
                    filingStatus === s && { borderColor: colors.accent, backgroundColor: colors.accent + '10' },
                  ]}
                  onPress={() => setFilingStatus(s)}
                >
                  <Text style={[
                    styles.filingBtnText,
                    { color: colors.textSecondary },
                    filingStatus === s && { color: colors.accent },
                  ]}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        );
    }
  };

  return (
    <Modal visible={!!calc} animationType="slide" transparent>
      <KeyboardAvoidingView
        style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.calcModalSheet, { backgroundColor: colors.surface }]}>
          {/* Header */}
          <View style={[styles.calcModalHeader, { borderBottomColor: colors.borderLight }]}>
            <View style={[styles.calcModalIcon, { backgroundColor: calc.color + '20' }]}>
              <Ionicons name={calc.icon as any} size={24} color={calc.color} />
            </View>
            <Text style={[styles.calcModalTitle, { color: colors.text }]}>{calc.name}</Text>
            <TouchableOpacity onPress={onClose} style={styles.calcCloseBtn}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.calcModalBody}
            keyboardShouldPersistTaps="handled"
          >
            {renderInputs()}

            <TouchableOpacity style={[styles.calcBtn, { backgroundColor: calc.color }]} onPress={calculate}>
              <Text style={styles.calcBtnText}>Calculate</Text>
            </TouchableOpacity>

            {result && (
              <View style={[styles.calcResultCard, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                <Text style={[styles.calcResultTitle, { color: colors.textSecondary }]}>Result</Text>
                {result}
              </View>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function CalcInput({
  label,
  value,
  onChangeText,
  placeholder,
}: {
  label: string;
  value?: string;
  onChangeText: (v: string) => void;
  placeholder: string;
}) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  return (
    <View style={styles.calcInputWrapper}>
      <Text style={[styles.calcLabel, { color: colors.text }]}>{label}</Text>
      <TextInput
        style={[styles.calcInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surfaceAlt }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        keyboardType="numeric"
      />
    </View>
  );
}

function ResultRow({
  label,
  value,
  big,
  accent,
  warn,
}: {
  label: string;
  value: string;
  big?: boolean;
  accent?: boolean;
  warn?: boolean;
}) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const valueColor = accent
    ? colors.accent
    : warn
    ? colors.warning
    : colors.text;
  return (
    <View style={[styles.resultRow, { borderBottomColor: colors.borderLight }]}>
      <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.resultValue, big && styles.resultValueBig, { color: valueColor }]}>
        {value}
      </Text>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function FinanceScreen() {
  const { colors, isDark } = useTheme();
  const styles = makeStyles(colors);
  const [financialData, setFinancialData] = useState<FinancialData | null>(null);
  const [bills, setBills] = useState<Bill[]>(DEFAULT_BILLS);
  const [activeCalc, setActiveCalc] = useState<Calculator | null>(null);
  const [profileName, setProfileName] = useState('');

  useEffect(() => {
    (async () => {
      const [data, profile] = await Promise.all([getFinancialData(), getProfile()]);
      setFinancialData(data);
      if (profile) setProfileName(profile.name);
      if (data.bills && data.bills.length > 0) setBills(data.bills);
    })();
  }, []);

  const toggleBillPaid = useCallback(
    async (id: string) => {
      const updated = bills.map((b) => (b.id === id ? { ...b, isPaid: !b.isPaid } : b));
      setBills(updated);
      if (financialData) {
        const newData = { ...financialData, bills: updated };
        await saveFinancialData(newData);
      }
    },
    [bills, financialData],
  );

  const budget = financialData?.monthlyBudget ?? 3200;
  const spent = financialData?.monthlySpent ?? 1860;
  const goals = financialData?.goals ?? [];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.pageHeader}>
          <Text style={[styles.pageTitle, { color: colors.text }]}>Finance Hub</Text>
          <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>April 2026</Text>
        </View>

        {/* ── Budget Overview ─────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Budget Overview</Text>
          <View style={styles.budgetRow}>
            <BudgetRing spent={spent} budget={budget} />
            <View style={styles.budgetInfo}>
              <Text style={[styles.budgetSpentText, { color: colors.text }]}>{fmt(spent)}</Text>
              <Text style={[styles.budgetOfText, { color: colors.textSecondary }]}>of {fmt(budget)} spent</Text>
              <Text style={[styles.budgetRemaining, { color: colors.accent }]}>
                {fmt(budget - spent)} remaining
              </Text>
            </View>
          </View>

          {/* Category bars */}
          <View style={styles.categoryBars}>
            {BUDGET_CATEGORIES.map((cat) => (
              <View key={cat.name} style={styles.categoryBarRow}>
                <Text style={[styles.categoryName, { color: colors.textSecondary }]}>{cat.name}</Text>
                <View style={[styles.categoryBarTrack, { backgroundColor: colors.borderLight }]}>
                  <View
                    style={[
                      styles.categoryBarFill,
                      { width: `${cat.pct}%`, backgroundColor: cat.color },
                    ]}
                  />
                </View>
                <Text style={[styles.categoryPct, { color: colors.textSecondary }]}>{cat.pct}%</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Smart Insights ──────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
          <View style={styles.insightHeader}>
            <Ionicons name="bulb-outline" size={20} color={colors.warning} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>AI Insights</Text>
          </View>
          <InsightItem
            icon="warning-outline"
            iconColor={colors.warning}
            bg={colors.warningLight}
            text="You spent 23% more on dining out this month"
            textColor={colors.text}
          />
          <InsightItem
            icon="information-circle-outline"
            iconColor="#2563EB"
            bg={isDark ? '#1A2540' : '#EFF6FF'}
            text="Emergency fund at 2.1 months — aim for 3–6"
            textColor={colors.text}
          />
          <InsightItem
            icon="leaf-outline"
            iconColor={colors.accent}
            bg={isDark ? '#0F2A1F' : '#F0FDF4'}
            text="Could save $47/mo by reviewing subscriptions"
            textColor={colors.text}
          />
        </View>

        {/* ── Calculators ─────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Financial Calculators</Text>
          <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>Tap any calculator to get started</Text>
          <View style={styles.calcGrid}>
            {CALCULATORS.map((calc) => (
              <TouchableOpacity
                key={calc.id}
                style={[styles.calcCard, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
                onPress={() => setActiveCalc(calc)}
                activeOpacity={0.75}
              >
                <View style={[styles.calcCardIcon, { backgroundColor: calc.color + '20' }]}>
                  <Ionicons name={calc.icon as any} size={22} color={calc.color} />
                </View>
                <Text style={[styles.calcCardName, { color: colors.text }]}>{calc.name}</Text>
                <Text style={[styles.calcCardDesc, { color: colors.textSecondary }]}>{calc.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Bills & Reminders ───────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
          <View style={styles.billsHeader}>
            <Ionicons name="calendar-outline" size={20} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Bills & Reminders</Text>
          </View>
          {bills.map((bill) => (
            <View key={bill.id} style={[styles.billRow, { borderBottomColor: colors.borderLight }]}>
              <View style={styles.billLeft}>
                <Text style={[styles.billName, { color: colors.text }, bill.isPaid && { textDecorationLine: 'line-through', color: colors.textTertiary }]}>
                  {bill.name}
                </Text>
                <Text style={[styles.billDue, { color: colors.textSecondary }]}>Due {bill.dueDate}</Text>
              </View>
              <Text style={[styles.billAmount, { color: colors.text }, bill.isPaid && { color: colors.textTertiary }]}>
                {fmt(bill.amount)}
              </Text>
              <Switch
                value={bill.isPaid}
                onValueChange={() => toggleBillPaid(bill.id)}
                trackColor={{ false: colors.border, true: colors.accent + '80' }}
                thumbColor={bill.isPaid ? colors.accent : colors.textTertiary}
              />
            </View>
          ))}
        </View>

        {/* ── Goals ───────────────────────────────────────────── */}
        <View style={[styles.card, styles.lastCard, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
          <View style={styles.insightHeader}>
            <Ionicons name="flag-outline" size={20} color={colors.accent} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Financial Goals</Text>
          </View>
          {goals.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>No goals yet. Complete onboarding to add goals.</Text>
          ) : (
            goals.map((goal) => (
              <GoalCard key={goal.id} goal={goal} />
            ))
          )}
          {/* Sample goal if only defaults */}
          {goals.length === 1 && goals[0].currentAmount === 0 && (
            <GoalCard
              goal={{
                id: 'sample',
                name: 'Vacation Fund',
                targetAmount: 2500,
                currentAmount: 900,
              }}
            />
          )}
        </View>
      </ScrollView>

      <CalculatorModal calc={activeCalc} onClose={() => setActiveCalc(null)} />
    </SafeAreaView>
  );
}

function InsightItem({
  icon,
  iconColor,
  bg,
  text,
  textColor,
}: {
  icon: string;
  iconColor: string;
  bg: string;
  text: string;
  textColor: string;
}) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  return (
    <View style={[styles.insightItem, { backgroundColor: bg }]}>
      <Ionicons name={icon as any} size={18} color={iconColor} style={{ marginTop: 1 }} />
      <Text style={[styles.insightText, { color: textColor }]}>{text}</Text>
    </View>
  );
}

function GoalCard({ goal }: { goal: FinancialGoal }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const pct = Math.min(1, goal.currentAmount / goal.targetAmount);
  return (
    <View style={styles.goalCard}>
      <View style={styles.goalHeaderRow}>
        <Text style={[styles.goalName, { color: colors.text }]}>{goal.name}</Text>
        <Text style={[styles.goalPct, { color: colors.accent }]}>{Math.round(pct * 100)}%</Text>
      </View>
      <Text style={[styles.goalAmounts, { color: colors.textSecondary }]}>
        {fmt(goal.currentAmount)} of {fmt(goal.targetAmount)}
      </Text>
      <View style={[styles.goalBarTrack, { backgroundColor: colors.borderLight }]}>
        <View
          style={[styles.goalBarFill, { width: `${pct * 100}%`, backgroundColor: colors.accent }]}
        />
      </View>
    </View>
  );
}

// ─── Dynamic Styles ───────────────────────────────────────────────────────────
const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  pageHeader: {
    marginBottom: Spacing.lg,
  },
  pageTitle: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: colors.text,
  },
  pageSubtitle: {
    fontSize: FontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  lastCard: {
    marginBottom: 0,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  sectionSubtitle: {
    fontSize: FontSize.sm,
    color: colors.textSecondary,
    marginBottom: Spacing.md,
    marginTop: -Spacing.xs,
  },

  // Budget
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    gap: Spacing.xl,
  },
  budgetInfo: {
    flex: 1,
  },
  budgetSpentText: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: colors.text,
  },
  budgetOfText: {
    fontSize: FontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  budgetRemaining: {
    fontSize: FontSize.sm,
    color: colors.accent,
    fontWeight: '600',
    marginTop: Spacing.xs,
  },
  categoryBars: {
    gap: Spacing.sm,
  },
  categoryBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  categoryName: {
    fontSize: FontSize.xs,
    color: colors.textSecondary,
    width: 80,
  },
  categoryBarTrack: {
    flex: 1,
    height: 8,
    backgroundColor: colors.borderLight,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  categoryPct: {
    fontSize: FontSize.xs,
    color: colors.textSecondary,
    width: 30,
    textAlign: 'right',
  },

  // Insights
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  insightText: {
    fontSize: FontSize.sm,
    color: colors.text,
    flex: 1,
    lineHeight: 20,
  },

  // Calculator grid
  calcGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  calcCard: {
    width: '47%',
    backgroundColor: colors.surfaceAlt,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  calcCardIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  calcCardName: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 2,
  },
  calcCardDesc: {
    fontSize: FontSize.xs,
    color: colors.textSecondary,
    lineHeight: 16,
  },

  // Bills
  billsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    gap: Spacing.sm,
  },
  billLeft: {
    flex: 1,
  },
  billName: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
  billNamePaid: {
    textDecorationLine: 'line-through',
    color: colors.textTertiary,
  },
  billDue: {
    fontSize: FontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  billAmount: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: colors.text,
    marginRight: Spacing.sm,
  },
  billAmountPaid: {
    color: colors.textTertiary,
  },

  // Goals
  goalCard: {
    marginBottom: Spacing.md,
  },
  goalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  goalName: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
  goalPct: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: colors.accent,
  },
  goalAmounts: {
    fontSize: FontSize.xs,
    color: colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  goalBarTrack: {
    height: 10,
    backgroundColor: colors.borderLight,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  goalBarFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: BorderRadius.full,
  },
  emptyText: {
    fontSize: FontSize.sm,
    color: colors.textTertiary,
    textAlign: 'center',
    paddingVertical: Spacing.lg,
  },

  // Calculator Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
  calcModalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: '90%',
  },
  calcModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  calcModalIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calcModalTitle: {
    flex: 1,
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: colors.text,
  },
  calcCloseBtn: {
    padding: Spacing.xs,
  },
  calcModalBody: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  calcInputWrapper: {
    marginBottom: Spacing.md,
  },
  calcLabel: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: colors.text,
    marginBottom: Spacing.xs,
  },
  calcInput: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: colors.text,
    backgroundColor: colors.surfaceAlt,
  },
  filingRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  filingBtn: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
  },
  filingBtnActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accent + '10',
  },
  filingBtnText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filingBtnTextActive: {
    color: colors.accent,
  },
  calcBtn: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: 'center',
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  calcBtnText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: colors.textOnDark,
  },
  calcResultCard: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  calcResultTitle: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.md,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  resultLabel: {
    fontSize: FontSize.sm,
    color: colors.textSecondary,
    flex: 1,
  },
  resultValue: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: colors.text,
  },
  resultValueBig: {
    fontSize: FontSize.xl,
  },
  calcErrorText: {
    fontSize: FontSize.sm,
    color: colors.negative,
    textAlign: 'center',
    padding: Spacing.md,
  },
  calcDisclaimer: {
    fontSize: FontSize.xs,
    color: colors.textTertiary,
    marginTop: Spacing.md,
    textAlign: 'center',
  },
});
