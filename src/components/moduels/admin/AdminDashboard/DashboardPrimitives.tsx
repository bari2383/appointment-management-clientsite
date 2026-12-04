import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, type LucideIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

import { getInitialsSafe, type StatusStyle } from "./adminDashboard.utils";

// ---------------------------------------------------------------------------
// SectionCard
// ---------------------------------------------------------------------------

interface SectionCardProps {
    title: string;
    description?: string;
    action?: { label: string; href: string };
    children: ReactNode;
    className?: string;
    contentClassName?: string;
}

export const SectionCard = ({
    title,
    description,
    action,
    children,
    className,
    contentClassName,
}: SectionCardProps) => (
    <section
        className={cn(
            "min-w-0 rounded-xl border border-slate-200/80 bg-white shadow-sm",
            className
        )}
    >
        <header className="flex items-start justify-between gap-3 px-5 pt-5">
            <div className="min-w-0">
                <h2 className="truncate text-[15px] font-semibold tracking-tight text-slate-900">
                    {title}
                </h2>
                {description && (
                    <p className="mt-0.5 text-xs text-slate-500">{description}</p>
                )}
            </div>

            {action && (
                <Link
                    href={action.href}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                >
                    {action.label}
                    <ArrowUpRight className="size-3.5" />
                </Link>
            )}
        </header>

        <div className={cn("p-5", contentClassName)}>{children}</div>
    </section>
);

// ---------------------------------------------------------------------------
// ProfileAvatar (plain <img> inside Radix Avatar: no next/image domain config
// needed, and a broken/missing photo falls back to initials automatically)
// ---------------------------------------------------------------------------

interface ProfileAvatarProps {
    name?: string | null;
    photo?: string | null;
    className?: string;
    fallbackClassName?: string;
}

export const ProfileAvatar = ({
    name,
    photo,
    className,
    fallbackClassName,
}: ProfileAvatarProps) => (
    <Avatar className={cn("size-10 rounded-full ring-1 ring-slate-200", className)}>
        {photo ? (
            <AvatarImage
                src={photo}
                alt={name ?? "Profile photo"}
                className="object-cover"
                referrerPolicy="no-referrer"
            />
        ) : null}
        <AvatarFallback
            className={cn(
                "bg-blue-50 text-xs font-semibold text-blue-700",
                fallbackClassName
            )}
        >
            {getInitialsSafe(name)}
        </AvatarFallback>
    </Avatar>
);

// ---------------------------------------------------------------------------
// StatusPill
// ---------------------------------------------------------------------------

export const StatusPill = ({ style }: { style: StatusStyle }) => (
    <span
        className={cn(
            "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
            style.badge
        )}
    >
        <span className={cn("size-1.5 rounded-full", style.dot)} />
        {style.label}
    </span>
);

// ---------------------------------------------------------------------------
// EmptyState
// ---------------------------------------------------------------------------

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description?: string;
}

export const EmptyState = ({ icon: Icon, title, description }: EmptyStateProps) => (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-4 py-10 text-center">
        <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-white text-slate-400 ring-1 ring-slate-200">
            <Icon className="size-5" />
        </div>
        <p className="text-sm font-medium text-slate-700">{title}</p>
        {description && (
            <p className="mt-1 max-w-xs text-xs text-slate-500">{description}</p>
        )}
    </div>
);