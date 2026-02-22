'use client';

import { useEffect, useRef, useState } from 'react';
import type { WeekEvent, EventType, EventPriority, NewEventPayload } from '@/types';
import { HiOutlineBriefcase, HiOutlineBell, HiOutlineUser, HiOutlineHeart, HiOutlineSparkles, HiOutlinePencil, HiXMark, HiOutlineExclamationTriangle, HiOutlineArrowPath } from 'react-icons/hi2';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const EVENT_TYPE_ICONS: Record<EventType, React.ReactNode> = {
    work: <HiOutlineBriefcase className="w-6 h-6" />,
    reminder: <HiOutlineBell className="w-6 h-6" />,
    personal: <HiOutlineUser className="w-6 h-6" />,
    health: <HiOutlineHeart className="w-6 h-6" />,
    other: <HiOutlineSparkles className="w-6 h-6" />,
};

const EVENT_TYPES: { value: EventType; label: string }[] = [
    { value: 'work', label: 'Work' },
    { value: 'reminder', label: 'Reminder' },
    { value: 'personal', label: 'Personal' },
    { value: 'health', label: 'Health' },
    { value: 'other', label: 'Other' },
];

const PRIORITIES: { value: EventPriority; label: string; color: string }[] = [
    { value: 'low', label: 'Low', color: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800' },
    { value: 'medium', label: 'Medium', color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800' },
    { value: 'high', label: 'High', color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800' },
];

interface AddEventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (payload: NewEventPayload | NewEventPayload[]) => Promise<void>;
    defaultDayIndex?: number;
    weekStartDate: string;
    editEvent?: WeekEvent | null;
}

const DEFAULT_FORM = {
    title: '',
    description: '',
    type: 'work' as EventType,
    priority: 'medium' as EventPriority,
    start_time: '',
    end_time: '',
    day_of_week: 0,
};

export default function AddEventModal({
    isOpen,
    onClose,
    onSave,
    defaultDayIndex = 0,
    weekStartDate,
    editEvent,
}: AddEventModalProps) {
    const [form, setForm] = useState({ ...DEFAULT_FORM, day_of_week: defaultDayIndex });
    const [isRecurring, setIsRecurring] = useState(false);
    const [recurrenceType, setRecurrenceType] = useState<'year' | 'date'>('year');
    const [recurrenceEndDate, setRecurrenceEndDate] = useState(''); // YYYY-MM-DD

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const titleRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            if (editEvent) {
                setForm({
                    title: editEvent.title,
                    description: editEvent.description ?? '',
                    type: editEvent.type,
                    priority: editEvent.priority,
                    start_time: editEvent.start_time ?? '',
                    end_time: editEvent.end_time ?? '',
                    day_of_week: editEvent.day_of_week,
                });
                setIsRecurring(false);
                setRecurrenceType('year');
                setRecurrenceEndDate('');
            } else {
                setForm({ ...DEFAULT_FORM, day_of_week: defaultDayIndex });
                setIsRecurring(false);
                setRecurrenceType('year');
                setRecurrenceEndDate('');
            }
            setError('');
            setTimeout(() => titleRef.current?.focus(), 50);
        }
    }, [isOpen, editEvent, defaultDayIndex]);

    // Trap focus & close on Escape
    useEffect(() => {
        if (!isOpen) return;
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!form.title.trim()) {
            setError('Title is required.');
            return;
        }

        if (isRecurring && recurrenceType === 'date' && !recurrenceEndDate) {
            setError('Please select an end date for recurrence.');
            return;
        }

        setLoading(true);
        setError('');

        const basePayload: NewEventPayload = {
            title: form.title.trim(),
            description: form.description.trim() || undefined,
            type: form.type,
            priority: form.priority,
            start_time: form.start_time || undefined,
            end_time: form.end_time || undefined,
            day_of_week: form.day_of_week,
            week_start_date: weekStartDate,
        };

        try {
            if (editEvent || !isRecurring) {
                // Update single event or create single new event
                await onSave(basePayload);
            } else {
                // Determine end limit
                const payloads: NewEventPayload[] = [];
                // Parse weekStartDate (YYYY-MM-DD)
                // We'll treat it as local date at midnight to avoid timezone shifts
                const [y, m, d] = weekStartDate.split('-').map(Number);
                const currentWeekDate = new Date(y, m - 1, d); // Month is 0-indexed

                let limitDate: Date;
                if (recurrenceType === 'year') {
                    // 1 year from now (~52 weeks)
                    limitDate = new Date(currentWeekDate);
                    limitDate.setFullYear(limitDate.getFullYear() + 1);
                } else {
                    // User specified date
                    const [ey, em, ed] = recurrenceEndDate.split('-').map(Number);
                    limitDate = new Date(ey, em - 1, ed);
                    // Set to end of that day
                    limitDate.setHours(23, 59, 59, 999);
                }

                // Loop
                // Max safeguard: 100 events to prevent browser hang
                let safetyCounter = 0;
                while (safetyCounter < 100) {
                    // For current iteration
                    // Check if currentWeekDate > limitDate
                    if (currentWeekDate > limitDate) break;

                    // Format YYYY-MM-DD
                    const iso = [
                        currentWeekDate.getFullYear(),
                        String(currentWeekDate.getMonth() + 1).padStart(2, '0'),
                        String(currentWeekDate.getDate()).padStart(2, '0')
                    ].join('-');

                    payloads.push({
                        ...basePayload,
                        week_start_date: iso,
                    });

                    // Advance 7 days
                    currentWeekDate.setDate(currentWeekDate.getDate() + 7);
                    safetyCounter++;
                }

                if (payloads.length > 0) {
                    await onSave(payloads);
                }
            }
            onClose();
        } catch (err: unknown) {
            const msg =
                err instanceof Error
                    ? err.message
                    : (err as { message?: string })?.message ?? 'Unknown error';
            setError(`Failed to save: ${msg}`);
        } finally {
            setLoading(false);
        }
    }

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            aria-modal="true"
            role="dialog"
        >
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal panel — slides up on mobile, scale on desktop */}
            <div className="relative w-full sm:max-w-md bg-white dark:bg-slate-900 sm:rounded-2xl rounded-t-3xl shadow-2xl border-0 sm:border border-slate-200 dark:border-slate-700/80 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-linear-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-md shadow-rose-500/20">
                            {editEvent ? (
                                <HiOutlinePencil className="w-4 h-4 text-white" />
                            ) : (
                                <span className="text-white font-bold">+</span>
                            )}
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                {editEvent ? 'Edit Event' : 'New Event'}
                            </h2>
                            <p className="text-xs text-slate-400 dark:text-slate-500">{DAYS[form.day_of_week]}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                    >
                        <HiXMark className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="px-5 py-5 space-y-4 overflow-y-auto max-h-[70vh] sm:max-h-none">
                    {/* Title */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                            Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            ref={titleRef}
                            type="text"
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            placeholder="What needs to be done?"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-medium text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500/60 focus:border-rose-300 dark:focus:border-rose-600 transition-all"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                            Description
                        </label>
                        <textarea
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            placeholder="Optional notes..."
                            rows={2}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500/60 focus:border-rose-300 dark:focus:border-rose-600 transition-all resize-none"
                        />
                    </div>

                    {/* Day */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                            Day
                        </label>
                        <select
                            value={form.day_of_week}
                            onChange={(e) => setForm({ ...form, day_of_week: Number(e.target.value) })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/60 focus:border-rose-300 dark:focus:border-rose-600 transition-all"
                        >
                            {DAYS.map((d, i) => (
                                <option key={d} value={i}>{d}</option>
                            ))}
                        </select>
                    </div>

                    {/* Recurrence (New events only) */}
                    {!editEvent && (
                        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center justify-between">
                                <label className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                                    <HiOutlineArrowPath className="w-4 h-4 text-rose-500" />
                                    Recall Weekly?
                                </label>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={isRecurring}
                                        onChange={(e) => setIsRecurring(e.target.checked)}
                                        className="sr-only peer"
                                    />
                                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-rose-300 dark:peer-focus:ring-rose-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-rose-500"></div>
                                </label>
                            </div>

                            {isRecurring && (
                                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 space-y-3">
                                    <div className="flex items-center gap-4">
                                        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="recurrenceType"
                                                checked={recurrenceType === 'year'}
                                                onChange={() => setRecurrenceType('year')}
                                                className="text-rose-600 focus:ring-rose-500 accent-rose-600"
                                            />
                                            For 1 Year
                                        </label>
                                        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="recurrenceType"
                                                checked={recurrenceType === 'date'}
                                                onChange={() => setRecurrenceType('date')}
                                                className="text-rose-600 focus:ring-rose-500 accent-rose-600"
                                            />
                                            Until Date
                                        </label>
                                    </div>

                                    {recurrenceType === 'date' && (
                                        <div className="animate-in fade-in slide-in-from-top-1 duration-200">
                                            <input
                                                type="date"
                                                value={recurrenceEndDate}
                                                min={weekStartDate}
                                                onChange={(e) => setRecurrenceEndDate(e.target.value)}
                                                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Type */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">
                            Type
                        </label>
                        <div className="grid grid-cols-5 gap-1.5">
                            {EVENT_TYPES.map((t) => (
                                <button
                                    key={t.value}
                                    type="button"
                                    onClick={() => setForm({ ...form, type: t.value })}
                                    className={`flex flex-col items-center gap-2 py-2.5 px-1 rounded-xl border text-center transition-all duration-150 ${form.type === t.value
                                        ? 'border-rose-400 dark:border-rose-500 bg-rose-50 dark:bg-rose-950/60 shadow-sm shadow-rose-200/50 dark:shadow-none scale-[1.03]'
                                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                                        }`}
                                >
                                    <span className={`flex items-center justify-center transition-colors ${form.type === t.value ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'}`}>
                                        {EVENT_TYPE_ICONS[t.value]}
                                    </span>
                                    <span className={`text-[10px] font-semibold leading-none ${form.type === t.value ? 'text-rose-700 dark:text-rose-300' : 'text-slate-500 dark:text-slate-400'
                                        }`}>{t.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Priority */}
                    <div>
                        <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">
                            Priority
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {PRIORITIES.map((p) => (
                                <button
                                    key={p.value}
                                    type="button"
                                    onClick={() => setForm({ ...form, priority: p.value })}
                                    className={`py-2 rounded-xl border text-xs font-bold transition-all duration-150 ${form.priority === p.value
                                        ? p.color + ' scale-[1.03] shadow-sm'
                                        : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                                        }`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Time range */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">Start</label>
                            <input type="time" value={form.start_time}
                                onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/60 transition-all" />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">End</label>
                            <input type="time" value={form.end_time}
                                onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/60 transition-all" />
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/60">
                            <HiOutlineExclamationTriangle className="w-4 h-4 text-red-500 shrink-0" />
                            <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-1">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={loading}
                            className="flex-1 py-2.5 rounded-xl bg-linear-to-br from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 disabled:opacity-60 text-sm font-bold text-white transition-all shadow-md shadow-rose-500/20 hover:shadow-rose-500/30 hover:scale-[1.01] active:scale-95">
                            {loading ? 'Saving…' : editEvent ? 'Update Event' : 'Add Event'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
