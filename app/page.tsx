'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { WeekEvent, NewEventPayload } from '@/types';
import Header from './components/Header';
import DayColumn from './components/DayColumn';
import AddEventModal from './components/AddEventModal';
import { HiOutlineCalendarDays, HiOutlineCheckCircle, HiOutlineClock, HiOutlineInformationCircle } from 'react-icons/hi2';

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function toISODate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(d.getDate() + n);
  return result;
}

function parseISODate(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function isToday(date: Date): boolean {
  const now = new Date();
  return (
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()
  );
}

export default function WeeklyPlannerPage() {
  const [weekStart, setWeekStart] = useState<Date>(() => getWeekStart(new Date()));
  const [events, setEvents] = useState<WeekEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number>(0);
  const [selectedDateISO, setSelectedDateISO] = useState<string>(() => toISODate(getWeekStart(new Date())));
  const [editingEvent, setEditingEvent] = useState<WeekEvent | null>(null);
  const [sendingTestMessage, setSendingTestMessage] = useState(false);
  const [testMessageStatus, setTestMessageStatus] = useState<string | null>(null);

  const weekStartISO = toISODate(weekStart);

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

  function goToPrevWeek() {
    setWeekStart((prev) => addDays(prev, -7));
  }
  function goToNextWeek() {
    setWeekStart((prev) => addDays(prev, 7));
  }
  function goToThisWeek() {
    setWeekStart(getWeekStart(new Date()));
  }

  function openAddModal(dayIndex: number, date: Date) {
    setSelectedDay(dayIndex);
    setSelectedDateISO(toISODate(date));
    setEditingEvent(null);
    setModalOpen(true);
  }

  function openEditModal(event: WeekEvent) {
    const eventDate = addDays(parseISODate(event.week_start_date), event.day_of_week);
    setEditingEvent(event);
    setSelectedDay(event.day_of_week);
    setSelectedDateISO(toISODate(eventDate));
    setModalOpen(true);
  }

  async function handleSave(payload: NewEventPayload | NewEventPayload[]) {
    if (editingEvent && !Array.isArray(payload)) {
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
      const payloads = Array.isArray(payload) ? payload : [payload];
      const { data, error } = await supabase
        .from('events')
        .insert(payloads)
        .select();
      if (error) throw error;

      if (data) {
        const newEventsHead = (data as WeekEvent[]).filter(
          (e) => e.week_start_date === weekStartISO
        );
        setEvents((prev) => [...prev, ...newEventsHead]);
      }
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

  async function handleSendTestWhatsApp() {
    setSendingTestMessage(true);
    setTestMessageStatus(null);

    try {
      const response = await fetch('/api/send/test', { method: 'POST' });
      const data = await response.json();

      if (!response.ok) {
        setTestMessageStatus(data?.error ?? 'Failed to send test message.');
        return;
      }

      setTestMessageStatus('Test WhatsApp message sent successfully.');
    } catch {
      setTestMessageStatus('Failed to send test message.');
    } finally {
      setSendingTestMessage(false);
    }
  }

  const totalEvents = events.length;
  const completedEvents = events.filter((e) => e.completed).length;
  const progress = totalEvents > 0 ? Math.round((completedEvents / totalEvents) * 100) : 0;

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-100 via-slate-50 to-white dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
      <Header
        weekStart={weekStart}
        onPrev={goToPrevWeek}
        onNext={goToNextWeek}
        onToday={goToThisWeek}
      />

      <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6">
        <div className="mb-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="hover:scale-105 transition-transform col-span-1 flex items-center gap-3 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-sm">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-linear-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center">
              <HiOutlineCalendarDays className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total</p>
              <p className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 leading-none">{totalEvents}</p>
            </div>
          </div>
          <div className="hover:scale-105 transition-transform col-span-1 flex items-center gap-3 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-900/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-sm">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-linear-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/40 dark:to-emerald-800/30 flex items-center justify-center">
              <HiOutlineCheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Done</p>
              <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 leading-none">{completedEvents}</p>
            </div>
          </div>
          <div className="hover:scale-105 transition-transform col-span-1 flex items-center gap-3 p-4 rounded-2xl border border-amber-100 dark:border-amber-900/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-sm">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-linear-to-br from-amber-50 to-amber-100 dark:from-amber-900/40 dark:to-amber-800/30 flex items-center justify-center">
              <HiOutlineClock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Left</p>
              <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 leading-none">{totalEvents - completedEvents}</p>
            </div>
          </div>
          <div className="hover:scale-105 transition-transform col-span-1 sm:col-span-1 flex flex-col justify-center gap-2 p-4 rounded-2xl border border-rose-100 dark:border-rose-900/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Progress</p>
              <span className="text-sm font-extrabold bg-linear-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">{progress}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-linear-to-r from-rose-500 via-pink-500 to-orange-400 transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            type="button"
            onClick={handleSendTestWhatsApp}
            disabled={sendingTestMessage}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 disabled:opacity-60 text-sm font-semibold text-white transition-colors"
          >
            {sendingTestMessage ? 'Sending test message…' : 'Send WhatsApp Test Message'}
          </button>
          {testMessageStatus && (
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{testMessageStatus}</p>
          )}
        </div>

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
        <div className="mt-10 flex items-center justify-center gap-2 text-[11px] text-slate-300 dark:text-slate-700">
          <HiOutlineInformationCircle className="w-3 h-3" />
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
        defaultDate={selectedDateISO}
        weekStartDate={weekStartISO}
        editEvent={editingEvent}
      />
    </div>
  );
}
