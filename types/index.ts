export type EventType = 'work' | 'reminder' | 'personal' | 'health' | 'other';
export type EventPriority = 'low' | 'medium' | 'high';

export interface WeekEvent {
    id: string;
    title: string;
    description?: string;
    type: EventType;
    priority: EventPriority;
    start_time?: string;
    end_time?: string;
    day_of_week: number;
    week_start_date: string;
    completed: boolean;
    created_at?: string;
    reminder_whatsapp_at?: string;
    reminder_whatsapp_sent?: boolean;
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
    reminder_whatsapp_at?: string;
    reminder_whatsapp_sent?: boolean;
}

export type Theme = 'light' | 'dark';
