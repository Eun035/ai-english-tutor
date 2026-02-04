export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  audioUrl?: string; // For user recorded audio
}

export type EnglishLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type Topic = 'Travel' | 'Shopping' | 'Self Introduction' | 'Business' | 'Restaurant' | 'Free Talk';

export interface AppSettings {
  apiKey: string;
  level: EnglishLevel;
  topic: Topic;
}

export const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  level: 'Beginner',
  topic: 'Free Talk',
};