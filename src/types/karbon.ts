export type AppTab =
  | 'home'
  | 'tasks'
  | 'games'
  | 'notes'
  | 'finance'
  | 'notifications'
  | 'stats'
  | 'settings';

export type TaskFrequency = 'once' | 'daily' | 'weekly';

export interface KarbonTask {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  frequency: TaskFrequency;
  completed: boolean;
  completedDates: string[]; // For daily/weekly completion history
  reminderEnabled: boolean;
  reminderMinutesBefore: number; // 0, 5, 10, 30, 60
  customNotificationTitle?: string;
  customNotificationBody?: string;
  createdAt: number;
  updatedAt: number;
}

export type GameStatus = 'playing' | 'backlog' | 'completed';

export interface KarbonGame {
  id: string;
  title: string;
  category: string;
  status: GameStatus;
  playtimeMinutes: number;
  platform?: string;
  notes?: string;
  lastPlayedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface KarbonNote {
  id: string;
  title: string;
  content: string;
  category: string;
  pinned?: boolean;
  createdAt: number;
  updatedAt: number;
}

export type TransactionType = 'income' | 'expense';

export interface KarbonTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  title: string;
  category: string;
  date: string; // YYYY-MM-DD
  note?: string;
  createdAt: number;
}

export interface KarbonSavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: string;
  createdAt: number;
  updatedAt: number;
}

export type ReminderRepeat = 'none' | 'daily' | 'weekly';

export interface KarbonCustomReminder {
  id: string;
  title: string;
  body: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  repeat: ReminderRepeat;
  enabled: boolean;
  createdAt: number;
}

export interface KarbonNotificationLog {
  id: string;
  notificationId: number;
  title: string;
  body: string;
  source: 'task' | 'daily' | 'incomplete' | 'custom' | 'test';
  targetId?: string;
  triggeredAt: number;
  read: boolean;
}

export interface KarbonNotificationSettings {
  enabled: boolean;
  soundEnabled: boolean;
  dailySummaryEnabled: boolean;
  dailySummaryTime: string; // HH:mm
  dailySummaryTitle: string;
  dailySummaryBody: string;
  incompleteReminderEnabled: boolean;
  incompleteReminderTime: string; // HH:mm
  incompleteReminderTitle: string;
  incompleteReminderBody: string;
  defaultTaskTitleTemplate: string; // Supports {gorev}, {saat}
  defaultTaskBodyTemplate: string;
}

export type KarbonAccent = 'blue' | 'cyan' | 'indigo' | 'emerald';

export interface KarbonSettings {
  userName: string;
  userBio: string;
  userAvatarDataUrl?: string;
  accentColor: KarbonAccent;
  theme: 'dark' | 'light';
  currency: 'TRY' | 'USD' | 'EUR';
  notifications: KarbonNotificationSettings;
}

export interface KarbonStoreData {
  version: number;
  initialized: boolean;
  tasks: KarbonTask[];
  games: KarbonGame[];
  notes: KarbonNote[];
  transactions: KarbonTransaction[];
  savingsGoals: KarbonSavingsGoal[];
  customReminders: KarbonCustomReminder[];
  notificationLogs: KarbonNotificationLog[];
  settings: KarbonSettings;
}
