export type Priority = 'High' | 'Medium' | 'Low';

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  tags: string[];
  createdAt: string; // ISO String
  dueAt?: string; // ISO String
  completed: boolean;
}

export type ReminderFrequency = 5 | 15 | 30 | 60;

export interface UserSettings {
  reminderFrequencyMinutes: ReminderFrequency;
  lastReportSentAt: number; // Timestamp
  darkMode: boolean;
}

export interface AiParseResult {
  title: string;
  priority: Priority;
  dueAt?: string;
  tags: string[];
}