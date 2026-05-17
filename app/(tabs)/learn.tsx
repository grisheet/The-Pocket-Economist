import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  LESSONS,
  LESSON_CATEGORIES,
  MYTH_BUSTERS,
  Lesson,
  LessonSection,
  MythBuster,
} from '../../lib/lessons';
import {
  getLearningProgress,
  saveLearningProgress,
  LearningProgress,
} from '../../lib/storage';
import { Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { useTheme, ThemeColors } from '../../lib/theme-context';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function difficultyColor(d: Lesson['difficulty'], colors: { accent: string; warning: string; negative: string }): string {
  return d === 'beginner' ? colors.accent : d === 'intermediate' ? colors.warning : colors.negative;
}

function difficultyLabel(d: Lesson['difficulty']): string {
  return d.charAt(0).toUpperCase() + d.slice(1);
}

function lessonCountForCategory(catId: string): number {
  return LESSONS.filter((l) => l.category === catId).length;
}

// ─── Lesson Modal ─────────────────────────────────────────────────────────────
interface LessonModalProps {
  lesson: Lesson | null;
  onClose: (updatedProgress?: LearningProgress) => void;
  progress: LearningProgress;
}

function LessonModal({ lesson, onClose, progress }: LessonModalProps) {
  const { colors, isDark } = useTheme();
  const lessonStyles = makeLessonStyles(colors);
  const [phase, setPhase] = useState<'content' | 'quiz'>('content');
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answeredCorrectly, setAnsweredCorrectly] = useState<boolean | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Reset state when lesson changes
  useEffect(() => {
    setPhase('content');
    setQuizIndex(0);
    setSelectedAnswer(null);
    setAnsweredCorrectly(null);
    setQuizScore(0);
    setFinished(false);
  }, [lesson]);

  const handleAnswer = useCallback(
    (idx: number) => {
      if (!lesson || selectedAnswer !== null) return;
      const correct = idx === lesson.quiz[quizIndex].correctIndex;
      setSelectedAnswer(idx);
      setAnsweredCorrectly(correct);
      if (correct) setQuizScore((s) => s + 1);
    },
    [lesson, quizIndex, selectedAnswer],
  );

  const handleNext = useCallback(async () => {
    if (!lesson) return;
    if (quizIndex < lesson.quiz.length - 1) {
      setQuizIndex((i) => i + 1);
      setSelectedAnswer(null);
      setAnsweredCorrectly(null);
    } else {
      // Finished quiz — save progress
      const alreadyCompleted = progress.completedLessons.includes(lesson.id);
      const newCompleted = alreadyCompleted
        ? progress.completedLessons
        : [...progress.completedLessons, lesson.id];

      const today = new Date().toISOString().split('T')[0];
      const lastDate = progress.lastLessonDate?.split('T')[0] ?? '';
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      const newStreak =
        lastDate === today
          ? progress.streak
          : lastDate === yesterday
          ? progress.streak + 1
          : 1;

      const scoreGain = Math.round((quizScore / lesson.quiz.length) * 10);
      const updated: LearningProgress = {
        streak: newStreak,
        lessonsCompleted: alreadyCompleted
          ? progress.lessonsCompleted
          : progress.lessonsCompleted + 1,
        knowledgeScore: progress.knowledgeScore + scoreGain,
        badges: progress.badges,
        lastLessonDate: new Date().toISOString(),
        completedLessons: newCompleted,
      };

      // Award badges
      if (updated.lessonsCompleted >= 1 && !updated.badges.includes('first_lesson')) {
        updated.badges = [...updated.badges, 'first_lesson'];
      }
      if (updated.streak >= 7 && !updated.badges.includes('week_streak')) {
        updated.badges = [...updated.badges, 'week_streak'];
      }

      await saveLearningProgress(updated);
      setFinished(true);
      onClose(updated);
    }
  }, [lesson, quizIndex, quizScore, progress, onClose]);

  if (!lesson) return null;

  const currentQ = lesson.quiz[quizIndex];

  return (
    <Modal visible={!!lesson} animationType="slide" transparent={false}>
      <SafeAreaView style={[lessonStyles.safeArea, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[lessonStyles.header, { borderBottomColor: colors.borderLight, backgroundColor: colors.surface }]}>
          <TouchableOpacity onPress={() => onClose()} style={lessonStyles.closeBtn}>
            <Ionicons name="close" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
          <View style={lessonStyles.headerMeta}>
            <View style={[lessonStyles.diffBadge, { backgroundColor: difficultyColor(lesson.difficulty, colors) + '20' }]}>
              <Text style={[lessonStyles.diffBadgeText, { color: difficultyColor(lesson.difficulty, colors) }]}>
                {difficultyLabel(lesson.difficulty)}
              </Text>
            </View>
            <View style={[lessonStyles.durationBadge, { backgroundColor: colors.surfaceAlt }]}>
              <Ionicons name="time-outline" size={12} color={colors.textSecondary} />
              <Text style={[lessonStyles.durationText, { color: colors.textSecondary }]}>{lesson.duration}</Text>
            </View>
          </View>
        </View>

        <ScrollView
          style={lessonStyles.scroll}
          contentContainerStyle={lessonStyles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[lessonStyles.lessonTitle, { color: colors.text }]}>{lesson.title}</Text>

          {phase === 'content' ? (
            <>
              {lesson.content.map((section, i) => (
                <LessonSectionView key={i} section={section} />
              ))}
              <TouchableOpacity
                style={[lessonStyles.primaryBtn, { backgroundColor: colors.primary }]}
                onPress={() => setPhase('quiz')}
              >
                <Ionicons name="help-circle-outline" size={18} color={colors.textOnDark} />
                <Text style={[lessonStyles.primaryBtnText, { color: colors.textOnDark }]}>Take the Quiz</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View>
              {/* Progress */}
              <View style={lessonStyles.quizProgress}>
                <Text style={[lessonStyles.quizProgressText, { color: colors.textSecondary }]}>
                  Question {quizIndex + 1} of {lesson.quiz.length}
                </Text>
                <View style={[lessonStyles.quizProgressBar, { backgroundColor: colors.borderLight }]}>
                  <View
                    style={[
                      lessonStyles.quizProgressFill,
                      { width: `${((quizIndex + 1) / lesson.quiz.length) * 100}%`, backgroundColor: colors.accent },
                    ]}
                  />
                </View>
              </View>

              <Text style={[lessonStyles.questionText, { color: colors.text }]}>{currentQ.question}</Text>

              {currentQ.options.map((opt, i) => {
                const isSelected = selectedAnswer === i;
                const isCorrect = i === currentQ.correctIndex;
                let borderColor = colors.border;
                let bg = colors.surface;
                if (selectedAnswer !== null) {
                  if (isCorrect) {
                    borderColor = colors.accent;
                    bg = isDark ? '#0F2A1F' : '#F0FDF4';
                  } else if (isSelected && !isCorrect) {
                    borderColor = colors.negative;
                    bg = colors.negativeLight;
                  }
                } else if (isSelected) {
                  borderColor = colors.primary;
                }

                return (
                  <TouchableOpacity
                    key={i}
                    style={[lessonStyles.answerOption, { borderColor, backgroundColor: bg }]}
                    onPress={() => handleAnswer(i)}
                    disabled={selectedAnswer !== null}
                    activeOpacity={0.75}
                  >
                    <View style={[
                      lessonStyles.answerBullet,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                      selectedAnswer !== null && isCorrect && { backgroundColor: colors.accent + '20', borderColor: colors.accent },
                      selectedAnswer !== null && isSelected && !isCorrect && { backgroundColor: colors.negativeLight, borderColor: colors.negative },
                    ]}>
                      <Text style={[lessonStyles.answerBulletText, { color: colors.textSecondary }]}>
                        {String.fromCharCode(65 + i)}
                      </Text>
                    </View>
                    <Text style={[lessonStyles.answerText, { color: colors.text }]}>{opt}</Text>
                    {selectedAnswer !== null && isCorrect && (
                      <Ionicons name="checkmark-circle" size={20} color={colors.accent} />
                    )}
                    {selectedAnswer !== null && isSelected && !isCorrect && (
                      <Ionicons name="close-circle" size={20} color={colors.negative} />
                    )}
                  </TouchableOpacity>
                );
              })}

              {selectedAnswer !== null && (
                <View style={[
                  lessonStyles.explanationBox,
                  {
                    backgroundColor: answeredCorrectly ? (isDark ? '#0F2A1F' : '#F0FDF4') : colors.negativeLight,
                    borderColor: answeredCorrectly ? colors.accent : colors.negative,
                  },
                ]}>
                  <Text style={[lessonStyles.explanationLabel, { color: answeredCorrectly ? colors.accent : colors.negative }]}>
                    {answeredCorrectly ? '✓ Correct!' : '✗ Not quite'}
                  </Text>
                  <Text style={[lessonStyles.explanationText, { color: colors.text }]}>{currentQ.explanation}</Text>
                </View>
              )}

              {selectedAnswer !== null && (
                <TouchableOpacity style={[lessonStyles.primaryBtn, { backgroundColor: colors.primary }]} onPress={handleNext}>
                  <Text style={[lessonStyles.primaryBtnText, { color: colors.textOnDark }]}>
                    {quizIndex < lesson.quiz.length - 1 ? 'Next Question' : 'Finish Lesson'}
                  </Text>
                  <Ionicons name="arrow-forward" size={18} color={colors.textOnDark} />
                </TouchableOpacity>
              )}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function LessonSectionView({ section }: { section: LessonSection }) {
  const { colors, isDark } = useTheme();
  const lessonStyles = makeLessonStyles(colors);
  const isText = section.type === 'text';
  const isTip = section.type === 'tip';
  const isExample = section.type === 'example';
  const isWarning = section.type === 'warning';

  if (isTip) {
    return (
      <View style={[lessonStyles.sectionBox, { backgroundColor: isDark ? '#0F2A1F' : '#F0FDF4', borderLeftColor: colors.accent }]}>
        <View style={lessonStyles.sectionBoxHeader}>
          <Ionicons name="bulb-outline" size={16} color={colors.accent} />
          <Text style={[lessonStyles.sectionBoxLabel, { color: colors.accent }]}>Pro Tip</Text>
        </View>
        <Text style={[lessonStyles.sectionBody, { color: colors.text }]}>{section.body}</Text>
      </View>
    );
  }

  if (isExample) {
    return (
      <View style={[lessonStyles.sectionBox, { backgroundColor: isDark ? '#1A2540' : '#EFF6FF', borderLeftColor: '#2563EB' }]}>
        <View style={lessonStyles.sectionBoxHeader}>
          <Ionicons name="calculator-outline" size={16} color="#2563EB" />
          <Text style={[lessonStyles.sectionBoxLabel, { color: '#2563EB' }]}>
            {section.title ?? 'Example'}
          </Text>
        </View>
        <Text style={[lessonStyles.sectionBody, { color: colors.text }]}>{section.body}</Text>
      </View>
    );
  }

  if (isWarning) {
    return (
      <View style={[lessonStyles.sectionBox, { backgroundColor: colors.warningLight, borderLeftColor: colors.warning }]}>
        <View style={lessonStyles.sectionBoxHeader}>
          <Ionicons name="warning-outline" size={16} color={colors.warning} />
          <Text style={[lessonStyles.sectionBoxLabel, { color: colors.warning }]}>Watch Out</Text>
        </View>
        <Text style={[lessonStyles.sectionBody, { color: colors.text }]}>{section.body}</Text>
      </View>
    );
  }

  // text
  return (
    <View style={lessonStyles.sectionText}>
      {section.title && <Text style={[lessonStyles.sectionTitle, { color: colors.text }]}>{section.title}</Text>}
      <Text style={[lessonStyles.sectionBody, { color: colors.text }]}>{section.body}</Text>
    </View>
  );
}

// ─── Myth Card ─────────────────────────────────────────────────────────────────
function MythCard({ myth }: { myth: MythBuster }) {
  const { colors } = useTheme();
  const mythStyles = makeMythStyles(colors);
  const [expanded, setExpanded] = useState(false);
  return (
    <TouchableOpacity
      style={[mythStyles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}
      onPress={() => setExpanded((e) => !e)}
      activeOpacity={0.85}
    >
      <View style={mythStyles.topRow}>
        <Ionicons name="close-circle" size={18} color={colors.negative} style={{ marginTop: 2 }} />
        <Text style={[mythStyles.mythText, { color: colors.negative }]}>{myth.myth}</Text>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textSecondary} />
      </View>
      <View style={mythStyles.factRow}>
        <Ionicons name="checkmark-circle" size={18} color={colors.accent} style={{ marginTop: 2 }} />
        <Text style={[mythStyles.factText, { color: colors.accent }]}>{myth.fact}</Text>
      </View>
      {expanded && (
        <Text style={[mythStyles.explanation, { color: colors.textSecondary, borderTopColor: colors.borderLight }]}>{myth.explanation}</Text>
      )}
    </TouchableOpacity>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function LearnScreen() {
  const { colors, isDark } = useTheme();
  const styles = makeStyles(colors);
  const [progress, setProgress] = useState<LearningProgress>({
    streak: 0,
    lessonsCompleted: 0,
    knowledgeScore: 0,
    badges: [],
    lastLessonDate: '',
    completedLessons: [],
  });
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    getLearningProgress().then(setProgress);
  }, []);

  const featuredLesson =
    LESSONS.find((l) => !progress.completedLessons.includes(l.id)) ?? LESSONS[0];

  const handleLessonClose = useCallback((updated?: LearningProgress) => {
    if (updated) setProgress(updated);
    setActiveLesson(null);
  }, []);

  const stats = [
    { label: 'Streak',  value: `${progress.streak}d`,              icon: 'flame-outline',  color: '#F97316' },
    { label: 'Lessons', value: `${progress.lessonsCompleted}`,      icon: 'book-outline',   color: colors.primary },
    { label: 'Score',   value: `${progress.knowledgeScore}`,        icon: 'star-outline',   color: colors.warning },
    { label: 'Badges',  value: `${progress.badges.length}`,         icon: 'trophy-outline', color: colors.accent },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.pageHeader}>
          <Text style={[styles.pageTitle, { color: colors.text }]}>Learn</Text>
          <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>Build your financial IQ</Text>
        </View>

        {/* ── Stats bar ───────────────────────────────────────── */}
        <View style={[styles.statsBar, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
          {stats.map((s, idx) => (
            <View
              key={s.label}
              style={[
                styles.statBox,
                { borderRightColor: colors.borderLight },
                idx === stats.length - 1 && { borderRightWidth: 0 },
              ]}
            >
              <Ionicons name={s.icon as any} size={20} color={s.color} />
              <Text style={[styles.statValue, { color: colors.text }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Featured Lesson ─────────────────────────────────── */}
        <View style={[styles.featuredCard, { backgroundColor: colors.primary }]}>
          <View style={styles.featuredHeader}>
            <View style={[styles.featuredBadge, { backgroundColor: colors.accent }]}>
              <Text style={[styles.featuredBadgeText, { color: colors.textOnDark }]}>TODAY'S LESSON</Text>
            </View>
          </View>
          <Text style={[styles.featuredTitle, { color: colors.textOnDark }]}>{featuredLesson.title}</Text>
          <View style={styles.featuredMeta}>
            <View style={[styles.catBadge, { backgroundColor: LESSON_CATEGORIES.find(c => c.id === featuredLesson.category)?.color + '20' }]}>
              <Text style={[styles.catBadgeText, { color: LESSON_CATEGORIES.find(c => c.id === featuredLesson.category)?.color }]}>
                {LESSON_CATEGORIES.find(c => c.id === featuredLesson.category)?.name ?? featuredLesson.category}
              </Text>
            </View>
            <View style={[styles.diffChip, { backgroundColor: difficultyColor(featuredLesson.difficulty, colors) + '20' }]}>
              <Text style={[styles.diffChipText, { color: difficultyColor(featuredLesson.difficulty, colors) }]}>
                {difficultyLabel(featuredLesson.difficulty)}
              </Text>
            </View>
            <View style={styles.durationChip}>
              <Ionicons name="time-outline" size={12} color={colors.textOnDarkMuted} />
              <Text style={[styles.durationChipText, { color: colors.textOnDarkMuted }]}>{featuredLesson.duration}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.startBtn, { backgroundColor: colors.accent }]}
            onPress={() => setActiveLesson(featuredLesson)}
            activeOpacity={0.85}
          >
            <Ionicons name="play-circle-outline" size={20} color={colors.textOnDark} />
            <Text style={[styles.startBtnText, { color: colors.textOnDark }]}>Start Lesson</Text>
          </TouchableOpacity>
        </View>

        {/* ── All Lessons ─────────────────────────────────────── */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {selectedCategory
              ? `${LESSON_CATEGORIES.find((c) => c.id === selectedCategory)?.name ?? 'Category'} Lessons`
              : 'All Lessons'}
          </Text>
          {LESSONS.filter((l) => !selectedCategory || l.category === selectedCategory).map((lesson) => {
            const completed = progress.completedLessons.includes(lesson.id);
            const cat = LESSON_CATEGORIES.find((c) => c.id === lesson.category);
            return (
              <TouchableOpacity
                key={lesson.id}
                style={[styles.lessonRow, { borderBottomColor: colors.borderLight }]}
                onPress={() => setActiveLesson(lesson)}
                activeOpacity={0.75}
              >
                <View style={[styles.lessonIcon, { backgroundColor: (cat?.color ?? colors.primary) + '20' }]}>
                  <Ionicons name={(cat?.icon ?? 'book-outline') as any} size={18} color={cat?.color ?? colors.primary} />
                </View>
                <View style={styles.lessonInfo}>
                  <Text style={[styles.lessonTitle, { color: colors.text }]}>{lesson.title}</Text>
                  <View style={styles.lessonMeta}>
                    <Text style={[styles.lessonCat, { color: colors.textSecondary }]}>{cat?.name}</Text>
                    <Text style={[styles.lessonDot, { color: colors.textTertiary }]}>·</Text>
                    <Text style={[styles.lessonDur, { color: colors.textSecondary }]}>{lesson.duration}</Text>
                  </View>
                </View>
                {completed ? (
                  <Ionicons name="checkmark-circle" size={22} color={colors.accent} />
                ) : (
                  <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Categories grid ─────────────────────────────────── */}
        <Text style={[styles.sectHeader, { color: colors.text }]}>Browse by Category</Text>
        <View style={styles.catGrid}>
          {LESSON_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.catCard,
                { backgroundColor: colors.surface, borderColor: colors.borderLight },
                isSelected && { borderColor: cat.color, borderWidth: 2, opacity: 1 },
                !isSelected && selectedCategory !== null && { opacity: 0.55 },
              ]}
              onPress={() => setSelectedCategory(isSelected ? null : cat.id)}
              activeOpacity={0.75}
            >
              <View style={[styles.catIconCircle, { backgroundColor: cat.color + '20' }]}>
                <Ionicons name={cat.icon as any} size={22} color={cat.color} />
              </View>
              <Text style={[styles.catName, { color: colors.text }]}>{cat.name}</Text>
              <Text style={[styles.catCount, { color: colors.textSecondary }]}>{lessonCountForCategory(cat.id)} lesson{lessonCountForCategory(cat.id) !== 1 ? 's' : ''}</Text>
            </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Myth Busters ────────────────────────────────────── */}
        <Text style={[styles.sectHeader, { color: colors.text }]}>Financial Myths Debunked</Text>
        {MYTH_BUSTERS.map((myth) => (
          <MythCard key={myth.id} myth={myth} />
        ))}
      </ScrollView>

      <LessonModal
        lesson={activeLesson}
        onClose={handleLessonClose}
        progress={progress}
      />
    </SafeAreaView>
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

  // Stats bar
  statsBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderRightWidth: 1,
    borderRightColor: colors.borderLight,
  },
  statValue: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginTop: 4,
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },

  // Featured card
  featuredCard: {
    backgroundColor: colors.primary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  featuredHeader: {
    marginBottom: Spacing.sm,
  },
  featuredBadge: {
    backgroundColor: colors.accent,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  featuredBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: colors.textOnDark,
    letterSpacing: 0.8,
  },
  featuredTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: colors.textOnDark,
    marginBottom: Spacing.md,
    lineHeight: 28,
  },
  featuredMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  catBadge: {
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  catBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  diffChip: {
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  diffChipText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  durationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  durationChipText: {
    fontSize: FontSize.xs,
    color: colors.textOnDarkMuted,
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: colors.accent,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  startBtnText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: colors.textOnDark,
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
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginBottom: Spacing.md,
  },
  sectHeader: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginBottom: Spacing.md,
  },

  // Lesson rows
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  lessonIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonInfo: { flex: 1 },
  lessonTitle: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: colors.text,
  },
  lessonMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  lessonCat: { fontSize: FontSize.xs, color: colors.textSecondary },
  lessonDot: { fontSize: FontSize.xs, color: colors.textTertiary },
  lessonDur: { fontSize: FontSize.xs, color: colors.textSecondary },

  // Category grid
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  catCard: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  catIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  catName: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 2,
  },
  catCount: {
    fontSize: FontSize.xs,
    color: colors.textSecondary,
  },
});

// ─── Lesson modal dynamic styles ──────────────────────────────────────────────
const makeLessonStyles = (colors: ThemeColors) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    backgroundColor: colors.surface,
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  headerMeta: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flex: 1,
  },
  diffBadge: {
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  diffBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceAlt,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  durationText: {
    fontSize: FontSize.xs,
    color: colors.textSecondary,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  lessonTitle: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: Spacing.xl,
    lineHeight: 32,
  },

  // Sections
  sectionText: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: colors.text,
    marginBottom: Spacing.sm,
  },
  sectionBody: {
    fontSize: FontSize.md,
    color: colors.text,
    lineHeight: 24,
  },
  sectionBox: {
    borderLeftWidth: 3,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  sectionBoxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  sectionBoxLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },

  // Primary button
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  primaryBtnText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: colors.textOnDark,
  },

  // Quiz
  quizProgress: {
    marginBottom: Spacing.xl,
  },
  quizProgressText: {
    fontSize: FontSize.sm,
    color: colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  quizProgressBar: {
    height: 4,
    backgroundColor: colors.borderLight,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  quizProgressFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: BorderRadius.full,
  },
  questionText: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: colors.text,
    marginBottom: Spacing.xl,
    lineHeight: 26,
  },
  answerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderWidth: 1.5,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: colors.surface,
  },
  answerBullet: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  answerBulletCorrect: {
    backgroundColor: colors.accent + '20',
    borderColor: colors.accent,
  },
  answerBulletWrong: {
    backgroundColor: colors.negativeLight,
    borderColor: colors.negative,
  },
  answerBulletText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  answerText: {
    flex: 1,
    fontSize: FontSize.md,
    color: colors.text,
    lineHeight: 22,
  },
  explanationBox: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  explanationLabel: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  explanationText: {
    fontSize: FontSize.sm,
    color: colors.text,
    lineHeight: 20,
  },
});

// ─── Myth card dynamic styles ─────────────────────────────────────────────────
const makeMythStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  mythText: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: colors.negative,
    textDecorationLine: 'line-through',
    lineHeight: 20,
  },
  factRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  factText: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: colors.accent,
    lineHeight: 20,
  },
  explanation: {
    fontSize: FontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    marginTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingTop: Spacing.md,
  },
});
