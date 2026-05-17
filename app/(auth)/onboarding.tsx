import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { saveProfile, UserProfile } from '../../lib/storage';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { useTheme, ThemeColors } from '../../lib/theme-context';

// ─── Option data ─────────────────────────────────────────────────────────────

const INDUSTRIES = [
  'Technology', 'Healthcare', 'Finance', 'Education',
  'Retail', 'Manufacturing', 'Government', 'Other',
];

const INCOME_RANGES = [
  'Under $25K', '$25K–$50K', '$50K–$75K',
  '$75K–$100K', '$100K–$150K', '$150K+',
];

const DEBT_OPTIONS = [
  { label: 'Student Loans', value: 'student_loans' },
  { label: 'Credit Card', value: 'credit_card' },
  { label: 'Car Loan', value: 'car_loan' },
  { label: 'Mortgage', value: 'mortgage' },
  { label: 'Medical Debt', value: 'medical_debt' },
  { label: 'None', value: 'none' },
];

const GOAL_OPTIONS = [
  { label: 'Build Emergency Fund', value: 'emergency_fund' },
  { label: 'Pay Off Debt', value: 'pay_off_debt' },
  { label: 'Start Investing', value: 'start_investing' },
  { label: 'Buy a Home', value: 'buy_home' },
  { label: 'Save for Retirement', value: 'save_retirement' },
  { label: 'Increase Income', value: 'increase_income' },
];

const RISK_OPTIONS = [
  {
    label: 'Conservative',
    value: 'conservative',
    icon: 'shield-checkmark-outline' as const,
    description: 'Safety first — protect what I have',
  },
  {
    label: 'Moderate',
    value: 'moderate',
    icon: 'bar-chart-outline' as const,
    description: 'Balanced growth and protection',
  },
  {
    label: 'Aggressive',
    value: 'aggressive',
    icon: 'rocket-outline' as const,
    description: 'Maximize growth, accept more risk',
  },
];

const TOTAL_STEPS = 4;

// ─── Sub-components ───────────────────────────────────────────────────────────

function ProgressBar({ step, colors }: { step: number; colors: ThemeColors }) {
  return (
    <View style={progressStyles.container}>
      <View style={[progressStyles.track, { backgroundColor: colors.border }]}>
        <View
          style={[
            progressStyles.fill,
            { width: `${(step / TOTAL_STEPS) * 100}%` as any, backgroundColor: colors.accent },
          ]}
        />
      </View>
      <Text style={[progressStyles.label, { color: colors.textSecondary }]}>{step} of {TOTAL_STEPS}</Text>
    </View>
  );
}

const progressStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.lg,
  },
  track: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.full,
  },
  label: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '500',
    minWidth: 40,
    textAlign: 'right',
  },
});

function FormInput({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'email-address';
  colors: ThemeColors;
}) {
  return (
    <View style={inputStyles.wrapper}>
      <Text style={[inputStyles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        style={[
          inputStyles.input,
          {
            borderColor: colors.border,
            color: colors.text,
            backgroundColor: colors.surfaceAlt,
          },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? label}
        placeholderTextColor={colors.textTertiary}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === 'email-address' ? 'none' : 'words'}
      />
    </View>
  );
}

const inputStyles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.xl,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
    letterSpacing: 0.2,
  },
  input: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: Spacing.lg,
    fontSize: FontSize.md,
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
});

function ChipGroup<T extends string>({
  label,
  options,
  selected,
  onSelect,
  multiSelect = false,
  colors,
}: {
  label: string;
  options: { label: string; value: T }[];
  selected: T | T[];
  onSelect: (value: T) => void;
  multiSelect?: boolean;
  colors: ThemeColors;
}) {
  const isSelected = (value: T) =>
    multiSelect
      ? (selected as T[]).includes(value)
      : selected === value;

  return (
    <View style={chipGroupStyles.wrapper}>
      <Text style={[chipGroupStyles.label, { color: colors.text }]}>{label}</Text>
      <View style={chipGroupStyles.chips}>
        {options.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[
              chipGroupStyles.chip,
              { borderColor: colors.border, backgroundColor: colors.surface },
              isSelected(opt.value) && { backgroundColor: colors.accent, borderColor: colors.accent },
            ]}
            onPress={() => onSelect(opt.value)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                chipGroupStyles.chipText,
                { color: colors.textSecondary },
                isSelected(opt.value) && { color: colors.textOnDark, fontWeight: '600' },
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const chipGroupStyles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.xl,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
    letterSpacing: 0.2,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.md + 4,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipSelected: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  chipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  chipTextSelected: {
    color: Colors.textOnDark,
    fontWeight: '600',
  },
});

// ─── Step screens ─────────────────────────────────────────────────────────────

function StepBasicInfo({
  name, age, location,
  onChange,
  colors,
}: {
  name: string; age: string; location: string;
  onChange: (field: 'name' | 'age' | 'location', value: string) => void;
  colors: ThemeColors;
}) {
  return (
    <ScrollView
      style={styles.stepScroll}
      contentContainerStyle={styles.stepContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.stepTitle, { color: colors.text }]}>Let's get to know you</Text>
      <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>Basic info helps us personalize your experience</Text>
      <FormInput
        label="Your Name"
        value={name}
        onChangeText={(v) => onChange('name', v)}
        placeholder="e.g. Alex Johnson"
        colors={colors}
      />
      <FormInput
        label="Age"
        value={age}
        onChangeText={(v) => onChange('age', v)}
        placeholder="e.g. 28"
        keyboardType="numeric"
        colors={colors}
      />
      <FormInput
        label="Location"
        value={location}
        onChangeText={(v) => onChange('location', v)}
        placeholder="e.g. Austin, TX"
        colors={colors}
      />
    </ScrollView>
  );
}

function StepWorkIncome({
  occupation, industry, income,
  onOccupationChange, onIndustryChange, onIncomeChange,
  colors,
}: {
  occupation: string; industry: string; income: string;
  onOccupationChange: (v: string) => void;
  onIndustryChange: (v: string) => void;
  onIncomeChange: (v: string) => void;
  colors: ThemeColors;
}) {
  return (
    <ScrollView
      style={styles.stepScroll}
      contentContainerStyle={styles.stepContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.stepTitle, { color: colors.text }]}>Work & Income</Text>
      <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>Economic news hits different depending on your industry</Text>
      <FormInput
        label="Occupation / Job Title"
        value={occupation}
        onChangeText={onOccupationChange}
        placeholder="e.g. Software Engineer"
        colors={colors}
      />
      <ChipGroup
        label="Industry"
        options={INDUSTRIES.map((i) => ({ label: i, value: i }))}
        selected={industry}
        onSelect={onIndustryChange}
        colors={colors}
      />
      <ChipGroup
        label="Annual Income Range"
        options={INCOME_RANGES.map((r) => ({ label: r, value: r }))}
        selected={income}
        onSelect={onIncomeChange}
        colors={colors}
      />
    </ScrollView>
  );
}

function StepFinancialSituation({
  debts, goals, riskTolerance,
  onDebtsChange, onGoalsChange, onRiskChange,
  colors,
}: {
  debts: string[]; goals: string[]; riskTolerance: string;
  onDebtsChange: (v: string) => void;
  onGoalsChange: (v: string) => void;
  onRiskChange: (v: string) => void;
  colors: ThemeColors;
}) {
  return (
    <ScrollView
      style={styles.stepScroll}
      contentContainerStyle={styles.stepContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.stepTitle, { color: colors.text }]}>Financial Situation</Text>
      <Text style={[styles.stepSubtitle, { color: colors.textSecondary }]}>Be honest — this stays private and makes advice way more relevant</Text>

      <ChipGroup
        label="Current Debts (select all that apply)"
        options={DEBT_OPTIONS}
        selected={debts}
        onSelect={onDebtsChange}
        multiSelect
        colors={colors}
      />
      <ChipGroup
        label="Financial Goals (select all that apply)"
        options={GOAL_OPTIONS}
        selected={goals}
        onSelect={onGoalsChange}
        multiSelect
        colors={colors}
      />

      {/* Risk Tolerance — card style */}
      <View style={chipGroupStyles.wrapper}>
        <Text style={[chipGroupStyles.label, { color: colors.text }]}>Risk Tolerance</Text>
        <View style={{ gap: Spacing.sm }}>
          {RISK_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                riskStyles.card,
                { borderColor: colors.border, backgroundColor: colors.surface },
                riskTolerance === opt.value && { borderColor: colors.accent, backgroundColor: colors.surfaceAlt },
              ]}
              onPress={() => onRiskChange(opt.value)}
              activeOpacity={0.7}
            >
              <View style={[
                riskStyles.iconWrap,
                { backgroundColor: colors.surfaceAlt },
                riskTolerance === opt.value && { backgroundColor: colors.accent },
              ]}>
                <Ionicons
                  name={opt.icon}
                  size={20}
                  color={riskTolerance === opt.value ? colors.textOnDark : colors.textSecondary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[
                  riskStyles.cardTitle,
                  { color: colors.text },
                  riskTolerance === opt.value && { color: colors.accentDark },
                ]}>
                  {opt.label}
                </Text>
                <Text style={[riskStyles.cardDesc, { color: colors.textSecondary }]}>{opt.description}</Text>
              </View>
              {riskTolerance === opt.value && (
                <Ionicons name="checkmark-circle" size={20} color={colors.accent} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const riskStyles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  cardSelected: {
    borderColor: Colors.accent,
    backgroundColor: '#F0FAF5',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapSelected: {
    backgroundColor: Colors.accent,
  },
  cardTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  cardTitleSelected: {
    color: Colors.accentDark,
  },
  cardDesc: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
});

function StepAllDone({
  profile,
  isSaving,
  colors,
}: {
  profile: Partial<UserProfile>;
  isSaving: boolean;
  colors: ThemeColors;
}) {
  const summaryRows = [
    { icon: 'person-outline' as const, label: profile.name ?? '—' },
    { icon: 'business-outline' as const, label: `${profile.occupation ?? '—'} · ${profile.industry ?? '—'}` },
    { icon: 'cash-outline' as const, label: profile.income ?? '—' },
    { icon: 'location-outline' as const, label: profile.location ?? '—' },
    { icon: 'flag-outline' as const, label: profile.goals?.length ? `${profile.goals.length} financial goal${profile.goals.length > 1 ? 's' : ''}` : '—' },
    { icon: 'shield-outline' as const, label: profile.riskTolerance ? `${profile.riskTolerance.charAt(0).toUpperCase()}${profile.riskTolerance.slice(1)} investor` : '—' },
  ];

  return (
    <ScrollView
      style={styles.stepScroll}
      contentContainerStyle={[styles.stepContent, { alignItems: 'center' }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Checkmark */}
      <View style={[doneStyles.checkCircle, { backgroundColor: colors.accent, shadowColor: colors.accent }]}>
        <Ionicons name="checkmark" size={40} color={colors.textOnDark} />
      </View>

      <Text style={[doneStyles.heading, { color: colors.text }]}>Your Pocket Economist{'\n'}is ready!</Text>
      <Text style={[doneStyles.subheading, { color: colors.textSecondary }]}>Here's a snapshot of your profile</Text>

      {/* Summary card */}
      <View style={[doneStyles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {summaryRows.map((row, i) => (
          <View
            key={i}
            style={[doneStyles.row, i < summaryRows.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.borderLight }]}
          >
            <View style={[doneStyles.rowIcon, { backgroundColor: colors.surfaceAlt }]}>
              <Ionicons name={row.icon} size={16} color={colors.accent} />
            </View>
            <Text style={[doneStyles.rowText, { color: colors.text }]} numberOfLines={1}>{row.label}</Text>
          </View>
        ))}
      </View>

      {isSaving && (
        <Text style={[doneStyles.saving, { color: colors.textTertiary }]}>Saving your profile…</Text>
      )}
    </ScrollView>
  );
}

const doneStyles = StyleSheet.create({
  checkCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxl,
    marginTop: Spacing.xl,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  heading: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    lineHeight: FontSize.xxl * 1.25,
    marginBottom: Spacing.sm,
  },
  subheading: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxl,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: Spacing.lg,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  rowIcon: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.sm,
    backgroundColor: '#EDF7F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    fontSize: FontSize.sm,
    color: Colors.text,
    fontWeight: '500',
    flex: 1,
  },
  saving: {
    marginTop: Spacing.lg,
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
  },
});

// ─── Main component ───────────────────────────────────────────────────────────

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const [step, setStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);

  // Step 1
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [location, setLocation] = useState('');

  // Step 2
  const [occupation, setOccupation] = useState('');
  const [industry, setIndustry] = useState('');
  const [income, setIncome] = useState('');

  // Step 3
  const [debts, setDebts] = useState<string[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const [riskTolerance, setRiskTolerance] = useState('');

  function handleDebtToggle(value: string) {
    // 'None' is exclusive
    if (value === 'none') {
      setDebts(['none']);
      return;
    }
    setDebts((prev) => {
      const without = prev.filter((d) => d !== 'none');
      return without.includes(value)
        ? without.filter((d) => d !== value)
        : [...without, value];
    });
  }

  function handleGoalToggle(value: string) {
    setGoals((prev) =>
      prev.includes(value) ? prev.filter((g) => g !== value) : [...prev, value]
    );
  }

  function canAdvance(): boolean {
    switch (step) {
      case 1: return name.trim().length > 0 && age.trim().length > 0 && location.trim().length > 0;
      case 2: return occupation.trim().length > 0 && industry.length > 0 && income.length > 0;
      case 3: return debts.length > 0 && goals.length > 0 && riskTolerance.length > 0;
      default: return true;
    }
  }

  async function handleFinish() {
    setIsSaving(true);
    try {
      const profile: UserProfile = {
        name: name.trim(),
        age: age.trim(),
        location: location.trim(),
        occupation: occupation.trim(),
        industry,
        income,
        debts,
        goals,
        riskTolerance,
        hasCompletedOnboarding: true,
      };
      await saveProfile(profile);
      router.replace('/(tabs)');
    } catch (e) {
      console.error('Failed to save profile:', e);
      setIsSaving(false);
    }
  }

  const stepTitles = ['Basic Info', 'Work & Income', 'Financial Situation', 'All Done'];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoiding}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          {step > 1 ? (
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setStep((s) => s - 1)}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={20} color={colors.text} />
            </TouchableOpacity>
          ) : (
            <View style={styles.backButton} />
          )}
          <Text style={[styles.stepLabel, { color: colors.text }]}>{stepTitles[step - 1]}</Text>
          <View style={styles.backButton} />
        </View>

        <ProgressBar step={step} colors={colors} />

        {/* Step content */}
        <View style={styles.stepContainer}>
          {step === 1 && (
            <StepBasicInfo
              name={name} age={age} location={location}
              onChange={(field, value) => {
                if (field === 'name') setName(value);
                else if (field === 'age') setAge(value);
                else setLocation(value);
              }}
              colors={colors}
            />
          )}
          {step === 2 && (
            <StepWorkIncome
              occupation={occupation} industry={industry} income={income}
              onOccupationChange={setOccupation}
              onIndustryChange={setIndustry}
              onIncomeChange={setIncome}
              colors={colors}
            />
          )}
          {step === 3 && (
            <StepFinancialSituation
              debts={debts} goals={goals} riskTolerance={riskTolerance}
              onDebtsChange={handleDebtToggle}
              onGoalsChange={handleGoalToggle}
              onRiskChange={setRiskTolerance}
              colors={colors}
            />
          )}
          {step === 4 && (
            <StepAllDone
              profile={{ name, age, location, occupation, industry, income, debts, goals, riskTolerance }}
              isSaving={isSaving}
              colors={colors}
            />
          )}
        </View>

        {/* Bottom nav */}
        <View style={styles.bottomBar}>
          {step < TOTAL_STEPS ? (
            <TouchableOpacity
              style={[
                styles.nextButton,
                { backgroundColor: colors.accent, shadowColor: colors.accent },
                !canAdvance() && { backgroundColor: colors.textTertiary, shadowOpacity: 0, elevation: 0 },
              ]}
              onPress={() => setStep((s) => s + 1)}
              disabled={!canAdvance()}
              activeOpacity={0.85}
            >
              <Text style={[styles.nextButtonText, { color: colors.textOnDark }]}>Next</Text>
              <Ionicons name="arrow-forward" size={18} color={colors.textOnDark} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[
                styles.nextButton,
                { backgroundColor: colors.accent, shadowColor: colors.accent },
                isSaving && { backgroundColor: colors.textTertiary, shadowOpacity: 0, elevation: 0 },
              ]}
              onPress={handleFinish}
              disabled={isSaving}
              activeOpacity={0.85}
            >
              <Text style={[styles.nextButtonText, { color: colors.textOnDark }]}>Let's Go!</Text>
              <Ionicons name="rocket-outline" size={18} color={colors.textOnDark} />
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardAvoiding: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLabel: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
  },
  stepContainer: {
    flex: 1,
  },
  stepScroll: {
    flex: 1,
  },
  stepContent: {
    paddingHorizontal: Spacing.xxl,
    paddingBottom: Spacing.xxl,
  },
  stepTitle: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
    letterSpacing: -0.3,
  },
  stepSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxl,
    lineHeight: FontSize.sm * 1.5,
  },
  bottomBar: {
    paddingHorizontal: Spacing.xxl,
    paddingBottom: Spacing.xxl,
    paddingTop: Spacing.lg,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.lg,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  nextButtonDisabled: {
    backgroundColor: Colors.textTertiary,
    shadowOpacity: 0,
    elevation: 0,
  },
  nextButtonText: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textOnDark,
  },
});
