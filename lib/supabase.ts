import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_PROJECT_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_PUBLIC_API_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/*
 * Run the following SQL in your Supabase SQL editor to create the events table:
 *
 * CREATE TABLE events (
 *   id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
 *   title         TEXT NOT NULL,
 *   description   TEXT,
 *   type          TEXT NOT NULL DEFAULT 'work',
 *   priority      TEXT NOT NULL DEFAULT 'medium',
 *   start_time    TEXT,
 *   end_time      TEXT,
 *   day_of_week   INTEGER NOT NULL,
 *   week_start_date TEXT NOT NULL,
 *   completed     BOOLEAN DEFAULT FALSE,
 *   created_at    TIMESTAMPTZ DEFAULT NOW()
 * );
 *
 * ALTER TABLE events ENABLE ROW LEVEL SECURITY;
 * CREATE POLICY "Allow all" ON events FOR ALL USING (true) WITH CHECK (true);
 */
