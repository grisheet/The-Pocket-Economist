import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { useTheme } from '../../lib/theme-context';

interface Feature {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: 'newspaper-outline',
    title: 'Personalized Economic News',
    description: 'News analyzed through YOUR lens — filtered by what actually affects you',
  },
  {
    icon: 'wallet-outline',
    title: 'Smart Financial Tools',
    description: 'Budget tracking, calculators, and financial audits built for your situation',
  },
  {
    icon: 'school-outline',
    title: 'Financial Literacy',
    description: 'Learn at your own pace with bite-sized lessons that stick',
  },
];

export default function WelcomeScreen() {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header / Hero */}
      <LinearGradient
        colors={[colors.primary, colors.primaryLight]}
        style={styles.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Decorative circle */}
        <View style={styles.decorCircle} />
        <View style={styles.decorCircleSmall} />

        <View style={styles.heroContent}>
          <View style={styles.iconBadge}>
            <Ionicons name="trending-up" size={28} color={colors.accent} />
          </View>
          <Text style={[styles.appName, { color: colors.textOnDark }]}>The Pocket{'\n'}Economist</Text>
          <Text style={[styles.tagline, { color: colors.textOnDarkMuted }]}>Your Personal Economic{'\n'}Intelligence Platform</Text>
        </View>
      </LinearGradient>

      {/* Feature list */}
      <View style={styles.featuresContainer}>
        {FEATURES.map((feature, index) => (
          <View key={index} style={styles.featureRow}>
            <View style={[styles.featureIconWrap, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
              <Ionicons name={feature.icon} size={22} color={colors.accent} />
            </View>
            <View style={styles.featureText}>
              <Text style={[styles.featureTitle, { color: colors.text }]}>{feature.title}</Text>
              <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>{feature.description}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* CTA */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.getStartedButton, { backgroundColor: colors.accent, shadowColor: colors.accent }]}
          onPress={() => router.push('/(auth)/onboarding')}
          activeOpacity={0.85}
        >
          <Text style={[styles.getStartedText, { color: colors.textOnDark }]}>Get Started</Text>
          <Ionicons name="arrow-forward" size={18} color={colors.textOnDark} />
        </TouchableOpacity>
        <Text style={[styles.footerNote, { color: colors.textTertiary }]}>Takes about 2 minutes to personalize</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Hero
  hero: {
    paddingTop: Spacing.xxxl + 12,
    paddingBottom: Spacing.xxxl + 8,
    paddingHorizontal: Spacing.xxl,
    overflow: 'hidden',
  },
  decorCircle: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.05)',
    right: -60,
    top: -40,
  },
  decorCircleSmall: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(45,159,111,0.15)',
    right: 40,
    bottom: 20,
  },
  heroContent: {
    zIndex: 1,
  },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(45,159,111,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(45,159,111,0.3)',
  },
  appName: {
    fontSize: FontSize.hero,
    fontWeight: '700',
    color: Colors.textOnDark,
    lineHeight: FontSize.hero * 1.15,
    letterSpacing: -0.5,
    marginBottom: Spacing.md,
  },
  tagline: {
    fontSize: FontSize.md,
    color: Colors.textOnDarkMuted,
    lineHeight: FontSize.md * 1.5,
    fontWeight: '400',
  },

  // Features
  featuresContainer: {
    flex: 1,
    paddingHorizontal: Spacing.xxl,
    paddingTop: Spacing.xxl,
    gap: Spacing.xl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.lg,
  },
  featureIconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.sm,
    backgroundColor: '#EDF7F2',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    borderWidth: 1,
    borderColor: 'rgba(45,159,111,0.15)',
  },
  featureText: {
    flex: 1,
    paddingTop: 2,
  },
  featureTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 3,
  },
  featureDescription: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: FontSize.sm * 1.5,
  },

  // Footer
  footer: {
    paddingHorizontal: Spacing.xxl,
    paddingBottom: Spacing.xxl,
    paddingTop: Spacing.lg,
    gap: Spacing.md,
    alignItems: 'center',
  },
  getStartedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xxxl,
    width: '100%',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  getStartedText: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textOnDark,
    letterSpacing: 0.3,
  },
  footerNote: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
});
