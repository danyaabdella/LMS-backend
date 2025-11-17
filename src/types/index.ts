export interface User {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'student';
  createdAt: Date;
}

export interface Exam {
  id: number;
  name: string;
  fileName: string;
  status: 'draft' | 'published' | 'processing';
  questionCount?: number;
  createdAt: Date;
}

export interface Question {
  id: number;
  questionText: string;
  questionNumber: number;
  difficulty: 'easy' | 'medium' | 'hard';
  answerExplanation: string;
  options: QuestionOption[];
}

export interface QuestionOption {
  id: number;
  optionText: string;
  optionNumber: number;
  isCorrect?: boolean;
}

export interface QuizAttempt {
  id: number;
  examId: number;
  studentId: number;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  duration: number;
  submittedAt: Date;
}

export interface SubmissionData {
  examId: number;
  studentId: number;
  answers: Record<string, number>;
  durationSeconds: number;
}

export interface ParsedMCQ {
  questions: Array<{
    question: string;
    options: string[];
    correctAnswer: number;
  }>;
}

export interface AnalyticsData {
  dailyVisits: Array<{
    date: string;
    uniqueVisitors: number;
    totalVisits: number;
  }>;
  enrollments: Array<{
    date: string;
    count: number;
  }>;
  purchases: Array<{
    date: string;
    count: number;
    revenue: number;
  }>;
  competition: {
    participants: number;
  };
  totalStudents: number;
  geographicalData?: Array<{
    name: string;
    value: number;
    percentage: number;
  }>;
  socialAnalytics?: {
    tiktok: {
      followers: number;
      engagement: number;
      reach: number;
    };
    telegram: {
      subscribers: number;
      activeDaily: number;
      growth: string;
    };
  };
  ethiopianRegionalData?: Array<{
    region: string;
    value: number;
    percentage: number;
  }>;
}


