// Financial Literacy Lesson Content
export interface Lesson {
  id: string;
  title: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: string; // e.g., "5 min"
  content: LessonSection[];
  quiz: QuizQuestion[];
}

export interface LessonSection {
  type: 'text' | 'tip' | 'example' | 'warning';
  title?: string;
  body: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MythBuster {
  id: string;
  myth: string;
  fact: string;
  explanation: string;
  category: string;
}

export const LESSON_CATEGORIES = [
  { id: 'budgeting', name: 'Budgeting 101', icon: 'wallet-outline', color: '#2D9F6F' },
  { id: 'investing', name: 'Investing Basics', icon: 'trending-up', color: '#1B2A4A' },
  { id: 'credit', name: 'Understanding Credit', icon: 'card-outline', color: '#E6A817' },
  { id: 'taxes', name: 'Taxes Explained', icon: 'document-text-outline', color: '#D14B4B' },
  { id: 'retirement', name: 'Retirement Planning', icon: 'time-outline', color: '#7C3AED' },
  { id: 'economics', name: 'Economic Concepts', icon: 'globe-outline', color: '#2563EB' },
];

export const LESSONS: Lesson[] = [
  {
    id: 'budget-basics',
    title: 'The 50/30/20 Rule',
    category: 'budgeting',
    difficulty: 'beginner',
    duration: '5 min',
    content: [
      {
        type: 'text',
        title: 'What is the 50/30/20 Rule?',
        body: 'The 50/30/20 rule is a simple budgeting framework that divides your after-tax income into three categories:\n\n• 50% for NEEDS — rent, groceries, utilities, insurance, minimum debt payments\n• 30% for WANTS — dining out, entertainment, subscriptions, shopping\n• 20% for SAVINGS — emergency fund, investments, extra debt payments',
      },
      {
        type: 'example',
        title: 'Real Example',
        body: 'If you take home $3,000/month after taxes:\n\n• $1,500 goes to needs (rent, food, bills)\n• $900 goes to wants (fun stuff)\n• $600 goes to savings and debt payoff\n\nThis is a starting point — adjust based on your situation. If you live in an expensive city, your needs might be 60% and wants 20%.',
      },
      {
        type: 'tip',
        body: 'Start by tracking every dollar you spend for one month. Most people are surprised where their money actually goes. Use your bank\'s transaction history to categorize spending.',
      },
      {
        type: 'warning',
        body: 'Don\'t confuse "needs" with "wants." Netflix is a want. Your phone bill is a need. A $5 coffee every morning is a want — coffee at home is the need.',
      },
    ],
    quiz: [
      {
        question: 'In the 50/30/20 rule, what percentage goes to savings?',
        options: ['50%', '30%', '20%', '10%'],
        correctIndex: 2,
        explanation: '20% of your after-tax income should go toward savings, investments, and extra debt payments.',
      },
      {
        question: 'Which of these is a "need" in the 50/30/20 framework?',
        options: ['Netflix subscription', 'Dining out', 'Rent/Mortgage', 'New sneakers'],
        correctIndex: 2,
        explanation: 'Rent or mortgage is a need — it\'s essential for having a roof over your head. The others are wants.',
      },
      {
        question: 'You earn $4,000/month after taxes. How much should go to wants?',
        options: ['$800', '$1,200', '$2,000', '$1,600'],
        correctIndex: 1,
        explanation: '30% of $4,000 = $1,200 for wants like entertainment, dining, and non-essential shopping.',
      },
    ],
  },
  {
    id: 'compound-interest',
    title: 'The Magic of Compound Interest',
    category: 'investing',
    difficulty: 'beginner',
    duration: '6 min',
    content: [
      {
        type: 'text',
        title: 'What is Compound Interest?',
        body: 'Compound interest is earning interest on your interest. It\'s the reason why starting to save early matters so much.\n\nSimple interest: You earn interest only on your original amount.\nCompound interest: You earn interest on your original amount PLUS all the interest you\'ve already earned.',
      },
      {
        type: 'example',
        title: 'The Power of Starting Early',
        body: 'Person A starts investing $200/month at age 20.\nPerson B starts investing $200/month at age 30.\nBoth earn 8% annually and stop at 60.\n\nPerson A total invested: $96,000 → Grows to $702,856\nPerson B total invested: $72,000 → Grows to $298,072\n\nPerson A invested only $24,000 more but ended up with $404,784 MORE. That\'s compound interest at work.',
      },
      {
        type: 'tip',
        body: 'The Rule of 72: Divide 72 by your interest rate to estimate how many years it takes to double your money. At 8% return: 72 ÷ 8 = 9 years to double.',
      },
    ],
    quiz: [
      {
        question: 'What makes compound interest different from simple interest?',
        options: [
          'It has a higher rate',
          'You earn interest on your interest',
          'It only applies to stocks',
          'It requires more money to start',
        ],
        correctIndex: 1,
        explanation: 'Compound interest earns interest on both your original amount AND previously earned interest, creating exponential growth.',
      },
      {
        question: 'Using the Rule of 72, how long to double money at 6% annual return?',
        options: ['6 years', '12 years', '18 years', '72 years'],
        correctIndex: 1,
        explanation: '72 ÷ 6 = 12 years to double your money at a 6% annual return.',
      },
    ],
  },
  {
    id: 'credit-score',
    title: 'How Credit Scores Actually Work',
    category: 'credit',
    difficulty: 'beginner',
    duration: '7 min',
    content: [
      {
        type: 'text',
        title: 'What is a Credit Score?',
        body: 'A credit score is a number (300-850) that tells lenders how risky it is to lend you money. Higher = better.\n\n• 750+ = Excellent — best rates on everything\n• 700-749 = Good — solid rates\n• 650-699 = Fair — higher rates, some denials\n• 600-649 = Poor — limited options, high rates\n• Below 600 = Very Poor — difficulty getting approved',
      },
      {
        type: 'text',
        title: 'The 5 Factors',
        body: 'Your FICO score is calculated from:\n\n1. Payment History (35%) — Do you pay on time? This is the biggest factor.\n2. Credit Utilization (30%) — How much of your available credit are you using? Keep it under 30%.\n3. Length of History (15%) — How old are your accounts? Older is better.\n4. Credit Mix (10%) — Having different types (cards, loans) helps slightly.\n5. New Credit (10%) — Too many applications in a short time hurts.',
      },
      {
        type: 'tip',
        body: 'The #1 thing you can do: ALWAYS pay at least the minimum on time. One missed payment can drop your score 100+ points and stays on your report for 7 years.',
      },
      {
        type: 'warning',
        body: 'Checking your OWN credit score (soft inquiry) does NOT hurt your score. Only applications for new credit (hard inquiries) affect it. Check your score regularly at annualcreditreport.com — it\'s free.',
      },
    ],
    quiz: [
      {
        question: 'What is the most important factor in your credit score?',
        options: ['Credit utilization', 'Payment history', 'Length of history', 'Credit mix'],
        correctIndex: 1,
        explanation: 'Payment history makes up 35% of your FICO score — the single biggest factor. Always pay on time.',
      },
      {
        question: 'What credit utilization ratio should you try to stay under?',
        options: ['50%', '75%', '30%', '10%'],
        correctIndex: 2,
        explanation: 'Keeping your credit utilization under 30% is the general rule. Under 10% is even better for your score.',
      },
    ],
  },
  {
    id: 'inflation-explained',
    title: 'What is Inflation and Why Does it Matter?',
    category: 'economics',
    difficulty: 'beginner',
    duration: '5 min',
    content: [
      {
        type: 'text',
        title: 'Inflation in Plain English',
        body: 'Inflation means prices are going up over time. The same dollar buys you less stuff next year than it does today.\n\nIf inflation is 3%, something that costs $100 today will cost about $103 next year. Your money is losing purchasing power.',
      },
      {
        type: 'text',
        title: 'Why Does it Happen?',
        body: 'Three main causes:\n\n1. Demand-pull: Too many dollars chasing too few goods (everyone wants to buy, prices go up)\n2. Cost-push: It costs more to make things (oil prices rise → everything gets more expensive)\n3. Money supply: Government prints more money → each dollar is worth less',
      },
      {
        type: 'example',
        title: 'Why This Matters to You',
        body: 'If you keep $10,000 in a savings account earning 0.5% but inflation is 3%, you\'re actually LOSING 2.5% purchasing power per year.\n\nAfter 10 years, your $10,000 can only buy what $7,800 could buy today.\n\nThis is why investing matters — you need your money to grow faster than inflation.',
      },
      {
        type: 'tip',
        body: 'The Federal Reserve targets 2% annual inflation as "healthy." When it goes above that (like 8-9% in 2022), the Fed raises interest rates to cool things down.',
      },
    ],
    quiz: [
      {
        question: 'If inflation is 4% and your savings account earns 1%, what happens to your purchasing power?',
        options: [
          'It grows by 5%',
          'It stays the same',
          'It shrinks by about 3%',
          'It grows by 1%',
        ],
        correctIndex: 2,
        explanation: 'You\'re earning 1% but prices are rising 4%, so your real purchasing power decreases by about 3% per year.',
      },
    ],
  },
];

export const MYTH_BUSTERS: MythBuster[] = [
  {
    id: 'myth-1',
    myth: 'You need a lot of money to start investing',
    fact: 'You can start investing with as little as $1',
    explanation: 'Apps like Acorns, Fidelity, and Schwab let you buy fractional shares. You don\'t need $300 for a share of Apple — you can buy $5 worth. The important thing is to start, not to start big.',
    category: 'investing',
  },
  {
    id: 'myth-2',
    myth: 'Renting is throwing money away',
    fact: 'Renting can be the smarter financial choice depending on your situation',
    explanation: 'When you buy a home, a huge chunk of early mortgage payments goes to interest, not equity. Add property taxes, maintenance, insurance, and closing costs — renting and investing the difference can often build more wealth. It depends on your local market, how long you\'ll stay, and your financial goals.',
    category: 'housing',
  },
  {
    id: 'myth-3',
    myth: 'Credit cards are always bad',
    fact: 'Responsible credit card use builds your credit score and earns rewards',
    explanation: 'Credit cards are a tool. Used irresponsibly (carrying balances, missing payments), they\'re expensive. Used wisely (pay in full every month, earn cashback), they build your credit history, offer purchase protection, and earn you rewards. The key is never spending more than you can pay off.',
    category: 'credit',
  },
  {
    id: 'myth-4',
    myth: 'You should always pay off your mortgage as fast as possible',
    fact: 'It depends on your interest rate and other investment opportunities',
    explanation: 'If your mortgage rate is 3% and the stock market historically returns 8-10%, you mathematically come out ahead by investing extra money rather than paying down the mortgage early. However, there\'s a psychological benefit to being debt-free. Both approaches have merit.',
    category: 'debt',
  },
  {
    id: 'myth-5',
    myth: 'A higher salary means you\'re wealthier',
    fact: 'Wealth is about what you keep, not what you earn',
    explanation: 'Someone earning $80K who saves 25% builds more wealth than someone earning $200K who spends it all. Lifestyle inflation — spending more as you earn more — is the wealth killer. Focus on your savings rate, not just your income.',
    category: 'budgeting',
  },
  {
    id: 'myth-6',
    myth: 'The stock market is basically gambling',
    fact: 'Long-term diversified investing is fundamentally different from gambling',
    explanation: 'In gambling, the house always wins over time. In the stock market, the S&P 500 has returned about 10% annually over the last 100 years. Short-term trading IS closer to gambling, but buying and holding a diversified index fund for decades is one of the most proven wealth-building strategies.',
    category: 'investing',
  },
];
