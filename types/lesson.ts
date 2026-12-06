export interface CodeFrame {
  content: string;
  location?: { [key: string]: any; row: number; column: number } | null;
  fileName: string;
}

export type LessonContentType =
  | "text"
  | "quiz"
  | "code"
  | "diagram"
  | "match_pairs"
  | "cli_builder"
  | "iam_bug_hunt"
  | "architecture_builder";

export type AwsExamDomain = "CLF-C02" | "SAA-C03" | "DVA-C02" | "SOA-C02";

export interface MatchPair {
  left: string;
  right: string;
}

export interface LessonContent {
  type: LessonContentType;
  text?: string;
  question?: string;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
  pairs?: MatchPair[];
  tokens?: string[];
  expectedTokens?: string[];
  code?: string | CodeFrame;
  imageUrl?: string;
}

export interface Lesson {
  lessonId: string;
  title: string;
  service: string;
  roles: string[];
  durationSeconds: number;
  difficulty: "easy" | "medium" | "hard"; // 0.8, 1.0, 1.5 multipliers
  content: LessonContent[];
  xpReward: number; // base XP
  isAdventure: boolean;
  prerequisiteLessons?: string[];
  sourceUrl?: string;
  examDomains?: AwsExamDomain[];
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  completedAt?: string;
  xpEarned: number;
  score?: number;
}
