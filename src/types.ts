export type Message = {
  id: string;
  role: 'user' | 'ai';
  content: string;
  isISTDP?: boolean;
  timestamp: number;
};

export type AssessmentResult = {
  phq8Score: number;
  phq8Dimensions: { dimension: string; score: number; fullMark: number }[];
  defenses: string[];
  defenseSummary: string;
  anxietyFluctuation: { time: string; value: number }[];
  suggestions: string[];
  timestamp: number;
};

export type GrowthLog = {
  id: string;
  date: string;
  mood: string;
  note: string;
};

export type UserProfile = {
  history: AssessmentResult[];
  logs: GrowthLog[];
  multiDimScores: {
    depression: number; // PHQ-8
    anxiety: number;    // GAD-7 (simulated)
    stress: number;     // PSS (simulated)
  };
};

export type Counselor = {
  id: string;
  name: string;
  title: string;
  specialty: string[];
  avatar: string;
  bio: string;
};

export type ViewState = 'entry' | 'room' | 'report' | 'archive';
