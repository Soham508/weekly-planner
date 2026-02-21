export type EventType = 'work' | 'reminder' | 'personal' | 'health' | 'other';
export type EventPriority = 'low' | 'medium' | 'high';

export interface WeekEvent {
  id: string;
  title: string;
  description?: string;
  type: EventType;
  priority: EventPriority;
  start_time?: string; // "HH:MM"
  end_time?: string;   // "HH:MM"
  day_of_week: number; // 0=Mon … 6=Sun
  week_start_date: string; // ISO date string of Monday (YYYY-MM-DD)
  completed: boolean;
  created_at?: string;
}

export interface NewEventPayload {
  title: string;
  description?: string;
  type: EventType;
  priority: EventPriority;
  start_time?: string;
  end_time?: string;
  day_of_week: number;
  week_start_date: string;
  completed?: boolean;
}

export type Theme = 'light' | 'dark';
