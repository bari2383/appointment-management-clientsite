import type { ReactNode } from "react";
import {
    CalendarCheck2,
    CalendarClock,
    CalendarDays,
    Percent,
    Stethoscope,
    UserRound,
    Users,
    Wallet,
    type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

import type { AdminDashboardData } from "./adminDashboard.types";
import {
    formatNumber,
    formatPercent,
    formatTaka,
    safeNumber,
} from "./adminDashboard.utils";

interface StatCardProps {
    label: string;
    value: string;
    hint: ReactNode;
    icon: LucideIcon;
    tone: "blue" | "emerald" | "violet" | "amber" | "slate";
    progress?: number;
}

const TONES: Record<StatCardProps["tone"], { icon: string; bar: string }> = {
    blue: { icon: "bg-blue-50 text-blue-600", bar: "bg-blue-500" },
    emerald: { icon: "bg-emerald-50 text-emerald-600", bar: "bg-emerald-500" },
    violet: { icon: "bg-violet-50 text-violet-600", bar: "bg-violet-500" },
    amber: { icon: "bg-amber-50 text-amber-600", bar: "bg-amber-500" },
    slate: { icon: "bg-slate-100 text-slate-600", bar: "bg-slate-500" },
};

const StatCard = ({ label, value, hint, icon: Icon, tone, progress }: StatCardProps) => (
    <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
        <div className="flex items-center justify-between gap-3">
            <p className="truncate text-xs font-medium text-slate-500">{label}</p>
            <span
                className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg",
                    TONES[tone].icon
                )}
            >
                <Icon className="size-4" />
            </span>
        </div>

        <p className="mt-3 truncate text-2xl font-semibold tracking-tight text-slate-900">
            {value}
        </p>

        {progress !== undefined ? (
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                    className={cn("h-full rounded-full", TONES[tone].bar)}
                    style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                />
            </div>
        ) : null}

        <p className="mt-2 truncate text-xs text-slate-500">{hint}</p>
    </div>
);

const StatCards = ({ data }: { data: AdminDashboardData }) => {
    const completionRate = safeNumber(data.completionRate);

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
                label="Total Revenue"
                value={formatTaka(data.totalRevenueAmount)}
                hint={`${formatNumber(data.paymentCount)} payments recorded`}
                icon={Wallet}
                tone="emerald"
            />
            <StatCard
                label="Total Appointments"
                value={formatNumber(data.appointmentCount)}
                hint={`${formatNumber(data.scheduledAppointments)} scheduled · ${formatNumber(
                    data.inProgressAppointments
                )} in progress`}
                icon={CalendarDays}
                tone="blue"
            />
            <StatCard
                label="Total Doctors"
                value={formatNumber(data.doctorCount)}
                hint={`${formatNumber(data.activeDoctorCount)} active · ${formatNumber(
                    data.specialtyCount
                )} specialties`}
                icon={Stethoscope}
                tone="violet"
            />
            <StatCard
                label="Total Patients"
                value={formatNumber(data.patientCount)}
                hint={`${formatNumber(data.newPatientsThisMonth)} new this month`}
                icon={UserRound}
                tone="amber"
            />
            <StatCard
                label="Total Users"
                value={formatNumber(data.userCount)}
                hint={`${formatNumber(data.activeUserCount)} active · ${formatNumber(
                    data.adminCount
                )} admins`}
                icon={Users}
                tone="slate"
            />
            <StatCard
                label="Upcoming Appointments"
                value={formatNumber(data.upcomingAppointmentCount)}
                hint="Scheduled or in progress"
                icon={CalendarClock}
                tone="blue"
            />
            <StatCard
                label="Completed Appointments"
                value={formatNumber(data.completedAppointments)}
                hint={`${formatNumber(data.cancelledAppointments)} cancelled`}
                icon={CalendarCheck2}
                tone="emerald"
            />
            <StatCard
                label="Completion Rate"
                value={formatPercent(completionRate)}
                hint={`${formatNumber(data.prescriptionCount)} prescriptions · ${formatNumber(
                    data.reviewCount
                )} reviews`}
                icon={Percent}
                tone="emerald"
                progress={completionRate}
            />
        </div>
    );
};

export default StatCards;