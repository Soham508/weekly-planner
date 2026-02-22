"use client";

import { useTheme } from "./ThemeProvider";
import {
    HiOutlineCalendarDays,
    HiOutlineChevronLeft,
    HiOutlineChevronRight,
    HiOutlineMoon,
    HiOutlineSun,
} from "react-icons/hi2";

interface HeaderProps {
    weekStart: Date;
    onPrev: () => void;
    onNext: () => void;
    onToday: () => void;
}

function formatRange(start: Date): string {
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const startStr = start.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
    });
    const endStr = end.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
    return `${startStr} – ${endStr}`;
}

export default function Header({
    weekStart,
    onPrev,
    onNext,
    onToday,
}: HeaderProps) {
    const { theme, toggleTheme } = useTheme();

    return (
        <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl">
            {/* Gradient accent bar */}
            <div className="h-0.5 w-full bg-linear-to-r from-rose-500 via-pink-500 to-orange-500" />

            <div className="max-w-screen-2xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
                {/* Brand */}
                <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center justify-center w-9 h-9 rounded-full bg-linear-to-br from-rose-600 to-pink-600 shadow-lg shadow-rose-500/25">
                        <HiOutlineCalendarDays className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex flex-col leading-none">
                        <span
                            className="text-[20px] font-semibold uppercase tracking-[0.15em] bg-linear-to-tr from-black via-slate-600 to-slate-900 dark:bg-linear-to-tl dark:from-slate-100 dark:via-slate-400 dark:to-zinc-200 text-transparent bg-clip-text inline-block">
                            Personal
                        </span>
                        <span className="text-[15px] font-extrabold text-slate-900 dark:text-white tracking-tight">
                            Weekly Planner
                        </span>
                    </div>
                </div>

                {/* Week navigation */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={onPrev}
                        aria-label="Previous week"
                        className="group w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:border-rose-300 dark:hover:border-rose-700 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all duration-150 shadow-sm"
                    >
                        <HiOutlineChevronLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
                    </button>

                    <div className="flex flex-col items-center min-w-52 px-4 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm select-none">
                        <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                            {weekStart.getFullYear()}
                        </span>
                        <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-200 leading-tight">
                            {formatRange(weekStart)}
                        </span>
                    </div>

                    <button
                        onClick={onNext}
                        aria-label="Next week"
                        className="group w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:border-rose-300 dark:hover:border-rose-700 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all duration-150 shadow-sm"
                    >
                        <HiOutlineChevronRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </button>

                    <button
                        onClick={onToday}
                        className="h-9 px-4 text-xs font-bold rounded-xl bg-linear-to-br from-rose-600 to-pink-600 text-white shadow-md shadow-rose-500/20 hover:shadow-lg hover:shadow-rose-500/30 hover:scale-[1.03] active:scale-95 transition-all duration-150"
                    >
                        Today
                    </button>
                </div>

                {/* Theme toggle */}
                <button
                    onClick={toggleTheme}
                    aria-label="Toggle theme"
                    className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:border-amber-300 dark:hover:border-amber-700 hover:text-amber-500 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-all duration-150 shadow-sm"
                >
                    {theme === "light" ? (
                        <HiOutlineMoon className="w-4 h-4" />
                    ) : (
                        <HiOutlineSun className="w-4 h-4" />
                    )}
                </button>
            </div>
        </header>
    );
}
