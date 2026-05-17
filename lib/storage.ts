import AsyncStorage from '@react-native-async-storage/async-storage';

// User profile type
export interface UserProfile {
  name: string;
  age: string;
  location: string;        // city, state
  occupation: string;
  industry: string;
  income: string;          // annual income range
  debts: string[];         // e.g., ['student_loans', 'credit_card', 'mortgage']
  goals: string[];         // e.g., ['emergency_fund', 'invest', 'pay_debt']
  riskTolerance: string;   // 'conservative' | 'moderate' | 'aggressive'
  hasCompletedOnboarding: boolean;
}

export interface FinancialData {
  monthlyBudget: number;
  monthlySpent: number;
  savingsGoal: number;
  currentSavings: number;
  bills: Bill[];
  goals: FinancialGoal[];
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  isPaid: boolean;
  isRecurring: boolean;
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
}

export interface LearningProgress {
  streak: number;
  lessonsCompleted: number;
  knowledgeScore: number;
  badges: string[];
  lastLessonDate: string;
  completedLessons: string[];
}

const KEYS = {
  PROFILE: '@pocket_economist_profile',
  FINANCIAL: '@pocket_economist_financial',
  LEARNING: '@pocket_economist_learning',
  BOOKMARKS: '@pocket_economist_bookmarks',
};

// Profile
export async function saveProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
}

export async function getProfile(): Promise<UserProfile | null> {
  const data = await AsyncStorage.getItem(KEYS.PROFILE);
  return data ? JSON.parse(data) : null;
}

// Financial data
export async function saveFinancialData(data: FinancialData): Promise<void> {
  await AsyncStorage.setItem(KEYS.FINANCIAL, JSON.stringify(data));
}

export async function getFinancialData(): Promise<FinancialData> {
  const data = await AsyncStorage.getItem(KEYS.FINANCIAL);
  if (data) return JSON.parse(data);
  
  // Default data for new users
  return {
    monthlyBudget: 3200,
    monthlySpent: 0,
    savingsGoal: 5000,
    currentSavings: 0,
    bills: [],
    goals: [
      { id: '1', name: 'Emergency Fund', targetAmount: 5000, currentAmount: 0 },
    ],
  };
}

// Learning progress
export async function saveLearningProgress(progress: LearningProgress): Promise<void> {
  await AsyncStorage.setItem(KEYS.LEARNING, JSON.stringify(progress));
}

export async function getLearningProgress(): Promise<LearningProgress> {
  const data = await AsyncStorage.getItem(KEYS.LEARNING);
  if (data) return JSON.parse(data);
  
  return {
    streak: 0,
    lessonsCompleted: 0,
    knowledgeScore: 0,
    badges: [],
    lastLessonDate: '',
    completedLessons: [],
  };
}

// Bookmarked articles
export async function saveBookmarks(articleIds: string[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.BOOKMARKS, JSON.stringify(articleIds));
}

export async function getBookmarks(): Promise<string[]> {
  const data = await AsyncStorage.getItem(KEYS.BOOKMARKS);
  return data ? JSON.parse(data) : [];
}
