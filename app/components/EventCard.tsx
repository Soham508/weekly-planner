'use client';

import type { WeekEvent, EventType, EventPriority } from '@/types';
import { HiOutlineBriefcase, HiOutlineBell, HiOutlineUser, HiOutlineHeart, HiOutlineSparkles, HiOutlinePencil, HiOutlineTrash, HiCheck, HiOutlineClock, HiOutlineChatBubbleLeftRight } from 'react-icons/hi2';

const TYPE_CONFIG: Record<EventType, {
    label: string;
    icon: React.ReactNode;
    topBar: string;
    tagBg: string;
    tagText: string;
}> = {
    work: { label: 'Work', icon: <HiOutlineBriefcase className="w-4 h-4" />, topBar: 'bg-blue-500', tagBg: 'bg-blue-50 dark:bg-blue-950/50', tagText: 'text-blue-700 dark:text-blue-300' },
    reminder: { label: 'Reminder', icon: <HiOutlineBell className="w-4 h-4" />, topBar: 'bg-amber-400', tagBg: 'bg-amber-50 dark:bg-amber-950/50', tagText: 'text-amber-700 dark:text-amber-300' },
    personal: { label: 'Personal', icon: <HiOutlineUser className="w-4 h-4" />, topBar: 'bg-emerald-500', tagBg: 'bg-emerald-50 dark:bg-emerald-950/50', tagText: 'text-emerald-700 dark:text-emerald-300' },
    health: { label: 'Health', icon: <HiOutlineHeart className="w-4 h-4" />, topBar: 'bg-teal-500', tagBg: 'bg-teal-50 dark:bg-teal-950/50', tagText: 'text-teal-700 dark:text-teal-300' },
    other: { label: 'Other', icon: <HiOutlineSparkles className="w-4 h-4" />, topBar: 'bg-fuchsia-500', tagBg: 'bg-fuchsia-50 dark:bg-fuchsia-950/50', tagText: 'text-fuchsia-700 dark:text-fuchsia-300' },
};

const PRIORITY_RING: Record<EventPriority, string> = {
    high: 'ring-1 ring-red-400/60 dark:ring-red-600/40',
    medium: 'ring-1 ring-amber-400/50 dark:ring-amber-600/30',
    low: '',
};

const PRIORITY_DOT: Record<EventPriority, string> = {
    high: 'bg-red-500',
    medium: 'bg-amber-400',
    low: 'bg-emerald-500',
};

const PRIORITY_LABEL: Record<EventPriority, string> = {
    high: 'High', medium: 'Med', low: 'Low',
};

interface EventCardProps {
    event: WeekEvent;
    onToggleComplete: (id: string, completed: boolean) => void;
    onDelete: (id: string) => void;
    onEdit: (event: WeekEvent) => void;
}

export default function EventCard({ event, onToggleComplete, onDelete, onEdit }: EventCardProps) {
    const t = TYPE_CONFIG[event.type];
    const priorityRing = PRIORITY_RING[event.priority];

    return (
        <div className={`group relative rounded-2xl border transition-all duration-200 overflow-hidden ${event.completed
            ? 'border-slate-200 dark:border-slate-700/40 bg-slate-50 dark:bg-slate-800/20 opacity-55'
            : `border-slate-200/80 dark:border-slate-700/60 bg-white dark:bg-slate-800/80 shadow-sm hover:shadow-lg hover:-translate-y-0.5 ${priorityRing}`
            }`}>
            {/* Colour top strip */}
            <div className={`h-1 w-full ${t.topBar} ${event.completed ? 'opacity-30' : ''}`} />

            <div className="px-3 pt-2.5 pb-3">
                {/* Header row: icon + tag + priority dot + actions */}
                <div className="flex items-center justify-between gap-1 mb-2.5">
                    <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 pl-1.5 pr-2 py-0.5 rounded-full text-[10px] font-bold ${t.tagBg} ${t.tagText}`}>
                            <span className="flex items-center">{t.icon}</span>
                            {t.label}
                        </span>
                        <span className="flex items-center gap-1">
                            <span className={`w-1.5 h-1.5 rounded-full ${PRIORITY_DOT[event.priority]}`} />
                            <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">{PRIORITY_LABEL[event.priority]}</span>
                        </span>
                        {event.reminder_whatsapp_at && !event.reminder_whatsapp_sent && (
                            <span title="WhatsApp reminder set" className="flex items-center text-green-500">
                                <HiOutlineChatBubbleLeftRight className="w-3.5 h-3.5" />
                            </span>
                        )}
                    </div>

                    {/* Action buttons — always painted, scale up on hover */}
                    <div className="flex items-center gap-0.5">
                        <button
                            onClick={() => onEdit(event)}
                            title="Edit"
                            className="w-6 h-6 flex items-center justify-center rounded-lg text-slate-300 dark:text-slate-600 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-all duration-150 hover:scale-110"
                        >
                            <HiOutlinePencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                            onClick={() => onDelete(event.id)}
                            title="Delete"
                            className="w-6 h-6 flex items-center justify-center rounded-lg text-slate-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all duration-150 hover:scale-110"
                        >
                            <HiOutlineTrash className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>

                {/* Title + checkbox */}
                <div className="flex items-start gap-2.5">
                    <button
                        onClick={() => onToggleComplete(event.id, !event.completed)}
                        aria-label={event.completed ? 'Mark incomplete' : 'Mark complete'}
                        className={`mt-0.5 shrink-0 w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${event.completed
                            ? 'bg-rose-500 border-rose-500 scale-90'
                            : 'border-slate-300 dark:border-slate-600 hover:border-rose-400 hover:scale-110'
                            }`}
                    >
                        {event.completed && (
                            <HiCheck className="w-2.5 h-2.5 text-white" />
                        )}
                    </button>

                    <div className="min-w-0 flex-1">
                        <p className={`text-sm font-semibold leading-snug wrap-break-word ${event.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-100'
                            }`}>
                            {event.title}
                        </p>
                        {event.description && (
                            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2 wrap-break-word">
                                {event.description}
                            </p>
                        )}
                    </div>
                </div>

                {/* Time chip */}
                {(event.start_time || event.end_time) && (
                    <div className="mt-2.5 ml-7 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700/60">
                        <HiOutlineClock className="w-3 h-3 text-slate-400 dark:text-slate-500 shrink-0" />
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {event.start_time}{event.end_time ? ` – ${event.end_time}` : ''}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}
