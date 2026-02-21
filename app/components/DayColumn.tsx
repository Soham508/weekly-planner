'use client';

import type { WeekEvent } from '@/types';
import EventCard from './EventCard';

const DAYS_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY_ABBR = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKEND = [5, 6]; // Sat, Sun

interface DayColumnProps {
    dayIndex: number;
    date: Date;
    events: WeekEvent[];
    isToday: boolean;
    onAddEvent: (dayIndex: number) => void;
    onToggleComplete: (id: string, completed: boolean) => void;
    onDeleteEvent: (id: string) => void;
    onEditEvent: (event: WeekEvent) => void;
    className?: string;
}

export default function DayColumn({
    dayIndex,
    date,
    events,
    isToday,
    onAddEvent,
    onToggleComplete,
    onDeleteEvent,
    onEditEvent,
    className = '',
}: DayColumnProps) {
    const completed = events.filter((e) => e.completed).length;
    const total = events.length;
    const isWeekend = WEEKEND.includes(dayIndex);
    const progressPct = total > 0 ? Math.round((completed / total) * 100) : 0;

    return (
        <div className={`group/col flex flex-col rounded-2xl border transition-all duration-200 overflow-hidden ${className
            } ${isToday
                ? 'border-indigo-300 dark:border-indigo-600 bg-white dark:bg-slate-900 shadow-lg shadow-indigo-100 dark:shadow-indigo-950/50 ring-1 ring-indigo-200 dark:ring-indigo-800'
                : isWeekend
                    ? 'border-slate-200 dark:border-slate-700/50 bg-slate-50/80 dark:bg-slate-900/40'
                    : 'border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-900'
            }`}>

            {/* Day header */}
            <div className={`relative flex items-center justify-between px-4 py-3 ${isToday
                    ? 'bg-linear-to-r from-violet-600 to-indigo-600'
                    : isWeekend
                        ? 'bg-slate-100/80 dark:bg-slate-800/50'
                        : 'bg-slate-50 dark:bg-slate-800/30'
                }`}>
                {/* Progress bar at bottom of header */}
                {total > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black/10 dark:bg-white/10">
                        <div
                            className={`h-full transition-all duration-500 ${isToday ? 'bg-white/60' : 'bg-indigo-500'
                                }`}
                            style={{ width: `${progressPct}%` }}
                        />
                    </div>
                )}

                <div className="flex items-center gap-3">
                    {/* Date badge */}
                    <div className={`flex flex-col items-center justify-center w-11 h-11 rounded-xl shrink-0 ${isToday
                            ? 'bg-white/20 text-white'
                            : isWeekend
                                ? 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 shadow-sm'
                        }`}>
                        <span className={`text-[9px] font-bold uppercase tracking-widest leading-none ${isToday ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'
                            }`}>{DAY_ABBR[dayIndex]}</span>
                        <span className={`text-xl font-extrabold leading-none mt-0.5 ${isToday ? 'text-white' : ''
                            }`}>{date.getDate()}</span>
                    </div>

                    {/* Day name + stats */}
                    <div className="flex flex-col">
                        <span className={`text-[11px] font-bold uppercase tracking-wide ${isToday ? 'text-white/90' : 'text-slate-700 dark:text-slate-300'
                            }`}>{DAYS_FULL[dayIndex]}</span>
                        <span className={`text-[11px] font-medium ${isToday ? 'text-white/60' : 'text-slate-400 dark:text-slate-500'
                            }`}>
                            {total === 0 ? 'No events' : `${completed}/${total} done`}
                        </span>
                    </div>
                </div>

                {/* Add button */}
                <button
                    onClick={() => onAddEvent(dayIndex)}
                    aria-label={`Add event to ${DAYS_FULL[dayIndex]}`}
                    className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all duration-150 hover:scale-110 active:scale-95 ${isToday
                            ? 'bg-white/20 text-white hover:bg-white/30'
                            : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-100 dark:border-indigo-800/60'
                        }`}
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                </button>
            </div>

            {/* Events list — min-h ensures columns have good height even when empty */}
            <div className="flex flex-col gap-2 p-3 min-h-64 flex-1">
                {events.length === 0 ? (
                    <button
                        onClick={() => onAddEvent(dayIndex)}
                        className="flex flex-col items-center justify-center gap-2 h-full min-h-52 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700/50 text-slate-300 dark:text-slate-600 hover:border-indigo-300 dark:hover:border-indigo-700/70 hover:text-indigo-400 dark:hover:text-indigo-600 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/10 transition-all duration-200 group"
                    >
                        <div className="w-10 h-10 rounded-xl border-2 border-current flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-200">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                        </div>
                        <span className="text-xs font-semibold">Add first event</span>
                    </button>
                ) : (
                    <>
                        {events.map((event) => (
                            <EventCard
                                key={event.id}
                                event={event}
                                onToggleComplete={onToggleComplete}
                                onDelete={onDeleteEvent}
                                onEdit={onEditEvent}
                            />
                        ))}
                        <button
                            onClick={() => onAddEvent(dayIndex)}
                            className="mt-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold text-slate-400 dark:text-slate-500 hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-all duration-150 border border-dashed border-transparent hover:border-indigo-200 dark:hover:border-indigo-800"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                            Add event
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
