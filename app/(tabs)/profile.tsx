import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
  SafeAreaView,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { getProfile, saveProfile, UserProfile } from '../../lib/storage';
import { Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { useTheme, ThemeColors } from '../../lib/theme-context';
import type { ThemeMode } from '../../lib/theme-context';

// ─── Display helpers ──────────────────────────────────────────────────────────
function initials(name: string): string {
  if (!name) return '?';
  return name
    .trim()
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function formatLabel(str: string): string {
  return str
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

const INCOME_LABELS: Record<string, string> = {
  'under_30k':  'Under $30,000',
  '30k_50k':    '$30,000 – $50,000',
  '50k_75k':    '$50,000 – $75,000',
  '75k_100k':   '$75,000 – $100,000',
  '100k_150k':  '$100,000 – $150,000',
  '150k_plus':  '$150,000+',
};

const RISK_COLORS: Record<string, string> = {
  conservative: '#2563EB',
  moderate: '#E6A817',
  aggressive: '#D14B4B',
};

// ─── Mock account data ────────────────────────────────────────────────────────
const MOCK_ACCOUNTS = [
  { id: 'a1', name: 'Chase Checking',   icon: 'wallet-outline',  connected: false },
  { id: 'a2', name: 'Discover Card',    icon: 'card-outline',    connected: false },
  { id: 'a3', name: 'Vanguard IRA',     icon: 'trending-up',     connected: false },
];

// ─── Edit Profile Modal ───────────────────────────────────────────────────────
interface EditProfileModalProps {
  visible: boolean;
  profile: UserProfile;
  onSave: (updated: UserProfile) => void;
  onClose: () => void;
}

function EditProfileModal({ visible, profile, onSave, onClose }: EditProfileModalProps) {
  const { colors } = useTheme();
  const editStyles = makeEditStyles(colors);
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age);
  const [location, setLocation] = useState(profile.location);
  const [occupation, setOccupation] = useState(profile.occupation);

  useEffect(() => {
    setName(profile.name);
    setAge(profile.age);
    setLocation(profile.location);
    setOccupation(profile.occupation);
  }, [profile, visible]);

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter your name.');
      return;
    }
    onSave({ ...profile, name, age, location, occupation });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} statusBarTranslucent>
      <KeyboardAvoidingView
        style={[editStyles.overlay, { backgroundColor: colors.surface }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[editStyles.sheet, { backgroundColor: colors.surface }]}>
          <View style={{ height: 48, backgroundColor: colors.surface }} />
          <View style={[editStyles.header, { borderBottomColor: colors.borderLight }]}>
            <Text style={[editStyles.title, { color: colors.text }]}>Edit Profile</Text>
            <TouchableOpacity onPress={onClose} style={editStyles.closeBtn}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={editStyles.body} keyboardShouldPersistTaps="handled">
            <EditField label="Name" value={name} onChangeText={setName} placeholder="Your name" />
            <EditField label="Age" value={age} onChangeText={setAge} placeholder="30" keyboardType="numeric" />
            <EditField label="Location" value={location} onChangeText={setLocation} placeholder="City, State" />
            <EditField label="Occupation" value={occupation} onChangeText={setOccupation} placeholder="Software Engineer" />
            <TouchableOpacity style={[editStyles.saveBtn, { backgroundColor: colors.accent }]} onPress={handleSave}>
              <Text style={[editStyles.saveBtnText, { color: colors.textOnDark }]}>Save Changes</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function EditField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'numeric';
}) {
  const { colors } = useTheme();
  const editStyles = makeEditStyles(colors);
  return (
    <View style={editStyles.fieldWrapper}>
      <Text style={[editStyles.fieldLabel, { color: colors.text }]}>{label}</Text>
      <TextInput
        style={[editStyles.fieldInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surfaceAlt }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        keyboardType={keyboardType}
      />
    </View>
  );
}

// ─── Section header ───────────────────────────────────────────────────────────
function SectionHeader({ icon, title }: { icon: string; title: string }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  return (
    <View style={[styles.sectionHeaderRow, { borderBottomColor: colors.borderLight }]}>
      <Ionicons name={icon as any} size={18} color={colors.primary} />
      <Text style={[styles.sectionHeaderText, { color: colors.text }]}>{title}</Text>
    </View>
  );
}

// ─── Toggle row ───────────────────────────────────────────────────────────────
function ToggleRow({
  icon,
  label,
  value,
  onChange,
  color,
}: {
  icon: string;
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  color?: string;
}) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  return (
    <View style={[styles.toggleRow, { borderBottomColor: colors.borderLight }]}>
      <View style={[styles.toggleIconBox, { backgroundColor: (color ?? colors.primary) + '15' }]}>
        <Ionicons name={icon as any} size={16} color={color ?? colors.primary} />
      </View>
      <Text style={[styles.toggleLabel, { color: colors.text }]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.border, true: colors.accent + '80' }}
        thumbColor={value ? colors.accent : colors.textTertiary}
      />
    </View>
  );
}

// ─── Theme Section ────────────────────────────────────────────────────────────
function ThemeSection() {
  const { colors, mode, setMode } = useTheme();
  const themeStyles = makeThemeStyles(colors);
  const styles = makeStyles(colors);

  const options: { label: string; value: ThemeMode; icon: string }[] = [
    { label: 'System', value: 'system', icon: 'phone-portrait-outline' },
    { label: 'Light',  value: 'light',  icon: 'sunny-outline' },
    { label: 'Dark',   value: 'dark',   icon: 'moon-outline' },
  ];

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
      <SectionHeader icon="color-palette-outline" title="Theme" />
      <View style={themeStyles.optionRow}>
        {options.map((opt) => {
          const isActive = mode === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              style={[
                themeStyles.optionBtn,
                { borderColor: colors.border, backgroundColor: colors.surfaceAlt },
                isActive && { borderColor: colors.accent, backgroundColor: colors.accent + '12' },
              ]}
              onPress={() => setMode(opt.value)}
              activeOpacity={0.75}
            >
              <Ionicons
                name={opt.icon as any}
                size={20}
                color={isActive ? colors.accent : colors.textSecondary}
              />
              <Text style={[
                themeStyles.optionLabel,
                { color: colors.textSecondary },
                isActive && { color: colors.accent, fontWeight: '700' },
              ]}>
                {opt.label}
              </Text>
              {isActive && (
                <View style={[themeStyles.activeDot, { backgroundColor: colors.accent }]} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const { colors, isDark } = useTheme();
  const styles = makeStyles(colors);
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editVisible, setEditVisible] = useState(false);

  // Preferences state
  const [newsPrefs, setNewsPrefs] = useState({
    markets:    true,
    policy:     false,
    housing:    true,
    employment: false,
  });
  const [notifPrefs, setNotifPrefs] = useState({
    dailyBriefing: true,
    priceAlerts:   false,
    billReminders: true,
  });

  useEffect(() => {
    getProfile().then(setProfile);
  }, []);

  const handleSaveProfile = useCallback(async (updated: UserProfile) => {
    await saveProfile(updated);
    setProfile(updated);
    setEditVisible(false);
  }, []);

  const handleResetData = useCallback(() => {
    Alert.alert(
      'Reset App Data',
      'This will delete all your data including profile, financial data, and learning progress. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            setProfile(null);
            router.replace('/(auth)');
          },
        },
      ],
    );
  }, []);

  // Fallback for unauthenticated / new user
  const displayProfile = profile ?? {
    name: 'Guest User',
    age: '',
    location: '',
    occupation: '',
    industry: '',
    income: '',
    debts: [],
    goals: [],
    riskTolerance: 'moderate',
    hasCompletedOnboarding: false,
  };

  const avatarColor = colors.primary;
  const userInitials = initials(displayProfile.name);
  const riskColor = RISK_COLORS[displayProfile.riskTolerance] ?? colors.textSecondary;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Profile Header ───────────────────────────────────── */}
        <View style={styles.profileHeader}>
          <TouchableOpacity
            style={styles.avatarWrapper}
            onPress={() =>
              Alert.alert('Coming Soon', 'Profile photo upload will be available in a future update.')
            }
            activeOpacity={0.8}
          >
            <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
              <Text style={[styles.avatarText, { color: colors.textOnDark }]}>{userInitials}</Text>
            </View>
            <View style={[styles.cameraBadge, { backgroundColor: colors.accent, borderColor: colors.surface }]}>
              <Ionicons name="camera" size={13} color="#fff" />
            </View>
          </TouchableOpacity>
          <Text style={[styles.profileName, { color: colors.text }]}>{displayProfile.name || 'Your Name'}</Text>
          {displayProfile.age ? (
            <Text style={[styles.profileMeta, { color: colors.textSecondary }]}>
              Age {displayProfile.age}
              {displayProfile.location ? ` · ${displayProfile.location}` : ''}
            </Text>
          ) : null}
          {displayProfile.occupation ? (
            <Text style={[styles.profileOccupation, { color: colors.textSecondary }]}>
              {displayProfile.occupation}
              {displayProfile.industry ? ` · ${formatLabel(displayProfile.industry)}` : ''}
            </Text>
          ) : null}
          <TouchableOpacity
            style={[styles.editProfileBtn, { borderColor: colors.accent, backgroundColor: colors.accent + '10' }]}
            onPress={() => setEditVisible(true)}
          >
            <Ionicons name="pencil-outline" size={14} color={colors.accent} />
            <Text style={[styles.editProfileBtnText, { color: colors.accent }]}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* ── Financial Profile card ────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
          <SectionHeader icon="analytics-outline" title="Financial Profile" />

          {displayProfile.income ? (
            <InfoRow icon="cash-outline" label="Income" value={INCOME_LABELS[displayProfile.income] ?? formatLabel(displayProfile.income)} />
          ) : null}

          <InfoRow
            icon="shield-half-outline"
            label="Risk Tolerance"
            value={
              <View style={[styles.riskBadge, { backgroundColor: riskColor + '20' }]}>
                <Text style={[styles.riskBadgeText, { color: riskColor }]}>
                  {formatLabel(displayProfile.riskTolerance)}
                </Text>
              </View>
            }
          />

          {displayProfile.debts.length > 0 && (
            <View style={[styles.infoRowWrapper, { borderBottomColor: colors.borderLight }]}>
              <View style={styles.infoRowLeft}>
                <Ionicons name="cut-outline" size={16} color={colors.textSecondary} />
                <Text style={[styles.infoRowLabel, { color: colors.textSecondary }]}>Debts</Text>
              </View>
              <View style={styles.chipsRow}>
                {displayProfile.debts.map((d) => (
                  <View key={d} style={[styles.chip, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                    <Text style={[styles.chipText, { color: colors.textSecondary }]}>{formatLabel(d)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {displayProfile.goals.length > 0 && (
            <View style={[styles.infoRowWrapper, { borderBottomColor: colors.borderLight }]}>
              <View style={styles.infoRowLeft}>
                <Ionicons name="flag-outline" size={16} color={colors.textSecondary} />
                <Text style={[styles.infoRowLabel, { color: colors.textSecondary }]}>Goals</Text>
              </View>
              <View style={styles.chipsRow}>
                {displayProfile.goals.map((g) => (
                  <View key={g} style={[styles.chip, styles.chipAccent, { backgroundColor: colors.accent + '15', borderColor: colors.accent + '40' }]}>
                    <Text style={[styles.chipText, styles.chipTextAccent, { color: colors.accent }]}>{formatLabel(g)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {!profile && (
            <View style={styles.emptyProfileMsg}>
              <Ionicons name="person-circle-outline" size={32} color={colors.textTertiary} />
              <Text style={[styles.emptyProfileText, { color: colors.textTertiary }]}>
                Complete onboarding to fill out your financial profile
              </Text>
            </View>
          )}
        </View>

        {/* ── Linked Accounts ──────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
          <SectionHeader icon="link-outline" title="Linked Accounts" />
          <View style={[styles.comingSoonBanner, { backgroundColor: colors.primary + '10', borderColor: colors.primary + '20' }]}>
            <Ionicons name="business-outline" size={28} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.comingSoonTitle, { color: colors.primary }]}>Coming Soon</Text>
              <Text style={[styles.comingSoonDesc, { color: colors.textSecondary }]}>
                Link your bank accounts for automatic tracking via Plaid
              </Text>
            </View>
          </View>
          {MOCK_ACCOUNTS.map((acct) => (
            <View key={acct.id} style={[styles.accountRow, { borderBottomColor: colors.borderLight }]}>
              <View style={[styles.accountIcon, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                <Ionicons name={acct.icon as any} size={18} color={colors.textSecondary} />
              </View>
              <Text style={[styles.accountName, { color: colors.text }]}>{acct.name}</Text>
              <View style={[styles.notConnectedBadge, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                <Text style={[styles.notConnectedText, { color: colors.textTertiary }]}>Not Connected</Text>
              </View>
            </View>
          ))}
        </View>

        {/* ── News Preferences ─────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
          <SectionHeader icon="newspaper-outline" title="News Preferences" />
          <ToggleRow
            icon="bar-chart-outline"
            label="Markets"
            value={newsPrefs.markets}
            onChange={(v) => setNewsPrefs((p) => ({ ...p, markets: v }))}
            color="#2563EB"
          />
          <ToggleRow
            icon="business-outline"
            label="Policy & Regulation"
            value={newsPrefs.policy}
            onChange={(v) => setNewsPrefs((p) => ({ ...p, policy: v }))}
            color="#7C3AED"
          />
          <ToggleRow
            icon="home-outline"
            label="Housing Market"
            value={newsPrefs.housing}
            onChange={(v) => setNewsPrefs((p) => ({ ...p, housing: v }))}
            color={colors.accent}
          />
          <ToggleRow
            icon="briefcase-outline"
            label="Employment"
            value={newsPrefs.employment}
            onChange={(v) => setNewsPrefs((p) => ({ ...p, employment: v }))}
            color={colors.warning}
          />
        </View>

        {/* ── Notification Settings ────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
          <SectionHeader icon="notifications-outline" title="Notifications" />
          <ToggleRow
            icon="sunny-outline"
            label="Daily Briefing"
            value={notifPrefs.dailyBriefing}
            onChange={(v) => setNotifPrefs((p) => ({ ...p, dailyBriefing: v }))}
            color="#F97316"
          />
          <ToggleRow
            icon="trending-up"
            label="Price Alerts"
            value={notifPrefs.priceAlerts}
            onChange={(v) => setNotifPrefs((p) => ({ ...p, priceAlerts: v }))}
            color={colors.accent}
          />
          <ToggleRow
            icon="calendar-outline"
            label="Bill Reminders"
            value={notifPrefs.billReminders}
            onChange={(v) => setNotifPrefs((p) => ({ ...p, billReminders: v }))}
            color="#2563EB"
          />
        </View>

        {/* ── Theme ────────────────────────────────────────────── */}
        <ThemeSection />

        {/* ── App Info ─────────────────────────────────────────── */}
        <View style={[styles.card, styles.lastCard, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
          <SectionHeader icon="information-circle-outline" title="App Info" />

          <View style={[styles.appInfoRow, { borderBottomColor: colors.borderLight }]}>
            <Text style={[styles.appInfoLabel, { color: colors.textSecondary }]}>Version</Text>
            <Text style={[styles.appInfoValue, { color: colors.text }]}>1.0.0</Text>
          </View>
          <View style={[styles.appInfoRow, { borderBottomColor: colors.borderLight }]}>
            <Text style={[styles.appInfoLabel, { color: colors.textSecondary }]}>App</Text>
            <Text style={[styles.appInfoValue, { color: colors.text }]}>The Pocket Economist</Text>
          </View>

          <TouchableOpacity style={[styles.actionBtn, { borderBottomColor: colors.borderLight }]} onPress={() => setEditVisible(true)}>
            <Ionicons name="create-outline" size={18} color={colors.primary} />
            <Text style={[styles.actionBtnText, { color: colors.text }]}>Edit Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, { borderBottomColor: colors.borderLight }]}
            onPress={() =>
              Alert.alert(
                'The Pocket Economist',
                'Your AI-powered personal finance companion. Build financial literacy, track your budget, and make smarter money decisions.\n\nBuilt with ❤️ for financial empowerment.',
              )
            }
          >
            <Ionicons name="heart-outline" size={18} color={colors.accent} />
            <Text style={[styles.actionBtnText, { color: colors.text }]}>About The Pocket Economist</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionBtn, styles.actionBtnDanger]} onPress={handleResetData}>
            <Ionicons name="trash-outline" size={18} color={colors.negative} />
            <Text style={[styles.actionBtnText, { color: colors.negative }]}>Reset App Data</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <EditProfileModal
        visible={editVisible}
        profile={profile ?? displayProfile}
        onSave={handleSaveProfile}
        onClose={() => setEditVisible(false)}
      />
    </SafeAreaView>
  );
}

// ─── InfoRow helper ───────────────────────────────────────────────────────────
function InfoRow({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: React.ReactNode;
}) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  return (
    <View style={[styles.infoRowWrapper, { borderBottomColor: colors.borderLight }]}>
      <View style={styles.infoRowLeft}>
        <Ionicons name={icon as any} size={16} color={colors.textSecondary} />
        <Text style={[styles.infoRowLabel, { color: colors.textSecondary }]}>{label}</Text>
      </View>
      {typeof value === 'string' ? (
        <Text style={[styles.infoRowValue, { color: colors.text }]}>{value}</Text>
      ) : (
        value
      )}
    </View>
  );
}

// ─── Dynamic Styles ───────────────────────────────────────────────────────────
const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },

  // Profile header
  profileHeader: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  avatarWrapper: {
    marginBottom: Spacing.md,
    position: 'relative',
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  avatarText: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: colors.textOnDark,
  },
  profileName: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  profileMeta: {
    fontSize: FontSize.sm,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  profileOccupation: {
    fontSize: FontSize.sm,
    color: colors.textSecondary,
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: colors.accent,
    backgroundColor: colors.accent + '10',
  },
  editProfileBtnText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: colors.accent,
  },

  // Card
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

  // Section header
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  sectionHeaderText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: colors.text,
  },

  // Info rows
  infoRowWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    gap: Spacing.md,
  },
  infoRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minWidth: 100,
  },
  infoRowLabel: {
    fontSize: FontSize.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  infoRowValue: {
    fontSize: FontSize.sm,
    color: colors.text,
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
  },

  // Risk badge
  riskBadge: {
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  riskBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },

  // Chips
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    flex: 1,
    justifyContent: 'flex-end',
  },
  chip: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: {
    fontSize: FontSize.xs,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  chipAccent: {
    backgroundColor: colors.accent + '15',
    borderColor: colors.accent + '40',
  },
  chipTextAccent: {
    color: colors.accent,
  },

  // Empty state
  emptyProfileMsg: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  emptyProfileText: {
    fontSize: FontSize.sm,
    color: colors.textTertiary,
    textAlign: 'center',
    maxWidth: 240,
  },

  // Linked accounts
  comingSoonBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: colors.primary + '10',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: colors.primary + '20',
  },
  comingSoonTitle: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 2,
  },
  comingSoonDesc: {
    fontSize: FontSize.xs,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  accountIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  accountName: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: colors.text,
  },
  notConnectedBadge: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  notConnectedText: {
    fontSize: FontSize.xs,
    color: colors.textTertiary,
    fontWeight: '500',
  },

  // Toggle rows
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    gap: Spacing.md,
  },
  toggleIconBox: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleLabel: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: '500',
    color: colors.text,
  },

  // App info
  appInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  appInfoLabel: {
    fontSize: FontSize.sm,
    color: colors.textSecondary,
  },
  appInfoValue: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: colors.text,
  },

  // Action buttons
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  actionBtnText: {
    fontSize: FontSize.md,
    fontWeight: '500',
    color: colors.text,
  },
  actionBtnDanger: {
    borderBottomWidth: 0,
  },
  actionBtnTextDanger: {
    color: colors.negative,
  },
});

// ─── Edit Modal Dynamic Styles ────────────────────────────────────────────────
const makeEditStyles = (colors: ThemeColors) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  sheet: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  title: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: colors.text,
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  body: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  fieldWrapper: {
    marginBottom: Spacing.md,
  },
  fieldLabel: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: colors.text,
    marginBottom: Spacing.xs,
  },
  fieldInput: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: colors.text,
    backgroundColor: colors.surfaceAlt,
  },
  saveBtn: {
    backgroundColor: colors.accent,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  saveBtnText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: colors.textOnDark,
  },
});

// ─── Theme Option Dynamic Styles ──────────────────────────────────────────────
const makeThemeStyles = (colors: ThemeColors) => StyleSheet.create({
  optionRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  optionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    gap: Spacing.xs,
    position: 'relative',
  },
  optionLabel: {
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  activeDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
