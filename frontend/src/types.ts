export interface NotificationSettings {
  email: boolean;
  push: boolean;
  reminders: boolean;
  weeklyDigest: boolean;
}

export interface PrivacySettings {
  profileVisibility: "public" | "private" | "friends" | string;
  showActivity: boolean;
}

export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string | null;
  join_date?: string;
  timezone?: string;
  date_format?: string;
  time_format?: string;
  theme?: string;
  notifications?: NotificationSettings;
  privacy?: PrivacySettings;
  is_verified?: boolean;
}

export interface Event {
  id: number;
  user_id?: number;
  category_id?: number;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  duration?: string;
  is_recurring?: boolean;
  recurrence_rule?: string;
  createdAt?: string;
  original_event_id?: number;
}

export interface Todo {
  id: number;
  user_id?: number;
  category_id?: number;
  title: string;
  description?: string;
  priority?: "low" | "medium" | "high";
  estimated_duration?: string;
  due_date?: string;
  completed: boolean;
  created_at?: string;
  createdAt?: string;
}

export interface Category {
  id: number;
  name: string;
  color?: string;
  description?: string;
  usage_count?: number;
  created_at?: string;
  createdAt?: string;
}
