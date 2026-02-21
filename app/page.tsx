'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { WeekEvent, NewEventPayload } from '@/types';
import Header from './components/Header';
import DayColumn from './components/DayColumn';
import AddEventModal from './components/AddEventModal';

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Returns the Monday of the week containing `date`. */
function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay(); // 0=Sun…6=Sat
  const diff = day === 0 ? -6 : 1 - day; // shift to Monday
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function toISODate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function addDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(d.getDate() + n);
  return result;
}

function isToday(date: Date): boolean {
  const now = new Date();
  return (
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
}

// ─── Component ──────────────────────────────────────────────────────────────

export default function WeeklyPlannerPage() {
  const [weekStart, setWeekStart] = useState<Date>(() => getWeekStart(new Date()));
  const [events, setEvents] = useState<WeekEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number>(0);
  const [editingEvent, setEditingEvent] = useState<WeekEvent | null>(null);

  const weekStartISO = toISODate(weekStart);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('week_start_date', weekStartISO)
      .order('start_time', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: true });

    if (!error && data) {
      setEvents(data as WeekEvent[]);
    }
    setLoading(false);
  }, [weekStartISO]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // ── Navigation ─────────────────────────────────────────────────────────────
  function goToPrevWeek() {
    setWeekStart((prev) => addDays(prev, -7));
  }
  function goToNextWeek() {
    setWeekStart((prev) => addDays(prev, 7));
  }
  function goToThisWeek() {
    setWeekStart(getWeekStart(new Date()));
  }

  // ── Modal helpers ──────────────────────────────────────────────────────────
  function openAddModal(dayIndex: number) {
    setSelectedDay(dayIndex);
    setEditingEvent(null);
    setModalOpen(true);
  }

  function openEditModal(event: WeekEvent) {
    setEditingEvent(event);
    setSelectedDay(event.day_of_week);
    setModalOpen(true);
  }

  // ── CRUD ───────────────────────────────────────────────────────────────────
  async function handleSave(payload: NewEventPayload) {
    if (editingEvent) {
      const { data, error } = await supabase
        .from('events')
        .update(payload)
        .eq('id', editingEvent.id)
        .select()
        .single();
      if (error) throw error;
      setEvents((prev) =>
        prev.map((e) => (e.id === editingEvent.id ? (data as WeekEvent) : e))
      );
    } else {
      const { data, error } = await supabase
        .from('events')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      setEvents((prev) => [...prev, data as WeekEvent]);
    }
  }

  async function handleToggleComplete(id: string, completed: boolean) {
    const { data, error } = await supabase
      .from('events')
      .update({ completed })
      .eq('id', id)
      .select()
      .single();
    if (!error && data) {
      setEvents((prev) =>
        prev.map((e) => (e.id === id ? (data as WeekEvent) : e))
      );
    }
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (!error) {
      setEvents((prev) => prev.filter((e) => e.id !== id));
    }
  }

  // ── Stats ──────────────────────────────────────────────────────────────────
  const totalEvents = events.length;
  const completedEvents = events.filter((e) => e.completed).length;
  const progress = totalEvents > 0 ? Math.round((completedEvents / totalEvents) * 100) : 0;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-linear-to-b from-slate-100 via-slate-50 to-white dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
      <Header
        weekStart={weekStart}
        onPrev={goToPrevWeek}
        onNext={goToNextWeek}
        onToday={goToThisWeek}
      />

      <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6">

        {/* ── Stats row ────────────────────────────────────────────────── */}
        <div className="mb-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Total */}
          <div className="col-span-1 flex items-center gap-3 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-sm">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-linear-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center">
              <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total</p>
              <p className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 leading-none">{totalEvents}</p>
            </div>
          </div>

          {/* Completed */}
          <div className="col-span-1 flex items-center gap-3 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-900/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-sm">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-linear-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/40 dark:to-emerald-800/30 flex items-center justify-center">
              <svg className="w-4 h-4 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Done</p>
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 leading-none">{completedEvents}</p>
            </div>
          </div>

          {/* Remaining */}
          <div className="col-span-1 flex items-center gap-3 p-4 rounded-2xl border border-amber-100 dark:border-amber-900/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-sm">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-linear-to-br from-amber-50 to-amber-100 dark:from-amber-900/40 dark:to-amber-800/30 flex items-center justify-center">
              <svg className="w-4 h-4 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Left</p>
              <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 leading-none">{totalEvents - completedEvents}</p>
            </div>
          </div>

          {/* Progress */}
          <div className="col-span-1 sm:col-span-1 flex flex-col justify-center gap-2 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-900/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Progress</p>
              <span className="text-sm font-extrabold bg-linear-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">{progress}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-linear-to-r from-violet-500 via-indigo-500 to-indigo-400 transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Loading skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className={`animate-pulse rounded-2xl border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-900 overflow-hidden ${i < 4 ? 'lg:col-span-3' : 'lg:col-span-4'}`}>
                <div className="h-14 bg-slate-100 dark:bg-slate-800" />
                <div className="p-3 space-y-2">
                  <div className="h-14 rounded-xl bg-slate-100 dark:bg-slate-800" />
                  <div className="h-14 rounded-xl bg-slate-100 dark:bg-slate-800 opacity-60" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* ── 7-day grid ──────────────────────────────────────────────── *
           * lg+   → 12-col grid: first 4 days = col-span-3 (4×3=12),      *
           *                      last  3 days = col-span-4 (3×4=12)        *
           * md    → 2 columns                                               *
           * default → 1 column                                              *
           * ─────────────────────────────────────────────────────────────── */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
            {Array.from({ length: 7 }).map((_, dayIndex) => {
              const dayDate = addDays(weekStart, dayIndex);
              const dayEvents = events.filter((e) => e.day_of_week === dayIndex);

              return (
                <DayColumn
                  key={dayIndex}
                  dayIndex={dayIndex}
                  date={dayDate}
                  events={dayEvents}
                  isToday={isToday(dayDate)}
                  onAddEvent={openAddModal}
                  onToggleComplete={handleToggleComplete}
                  onDeleteEvent={handleDelete}
                  onEditEvent={openEditModal}
                  className={dayIndex < 4 ? 'lg:col-span-3' : 'lg:col-span-4'}
                />
              );
            })}
          </div>
        )}

        {/* Footer note */}
        <div className="mt-10 flex items-center justify-center gap-2 text-[11px] text-slate-300 dark:text-slate-700">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Click checkbox to complete &middot; Tap pencil to edit &middot; Tap trash to delete</span>
        </div>
      </main>

      <AddEventModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingEvent(null);
        }}
        onSave={handleSave}
        defaultDayIndex={selectedDay}
        weekStartDate={weekStartISO}
        editEvent={editingEvent}
      />
    </div>
  );
}
