/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import {
    ArrowRight,
    CalendarDays,
    CalendarCheck,
    CalendarPlus,
    Clock,
    FileText,
    HeartPulse,
    Wallet,
    Stethoscope,
    Star,
    ChevronRight,
    CreditCard,
    Activity,
    CheckCircle2,
    AlertCircle,
    type LucideIcon,
} from "lucide-react";

import { getDashboardMetaData } from "@/services/meta/metaManagement";
import { IPatientDashboardMeta } from "../../../../../types/meta.interface";

// ========================================
// HELPERS
// ========================================

const routes = {
    consultation: "/consultation",
    appointments: "/dashboard/my-appointments",
    prescriptions: "/dashboard/my-prescriptions",
};

const formatMoney = (amount: number) =>
    `৳${amount.toLocaleString("en-US")}`;

const formatDate = (date: string | Date) =>
    new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Dhaka",
    });

const formatTime = (date: string | Date) =>
    new Date(date).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Dhaka",
    });

const statusConfig: Record<
    string,
    { label: string; color: string; bg: string }
> = {
    SCHEDULE: {
        label: "Scheduled",
        color: "#2563eb",
        bg: "bg-blue-50 text-blue-600",
    },
    COMPLETED: {
        label: "Completed",
        color: "#10b981",
        bg: "bg-emerald-50 text-emerald-600",
    },
    INPROGRESS: {
        label: "In Progress",
        color: "#f59e0b",
        bg: "bg-amber-50 text-amber-600",
    },
    CANCELLED: {
        label: "Cancelled",
        color: "#ef4444",
        bg: "bg-red-50 text-red-600",
    },
    Paid: {
        label: "Paid",
        color: "#10b981",
        bg: "bg-emerald-50 text-emerald-600",
    },
    Unpaid: {
        label: "Unpaid",
        color: "#f59e0b",
        bg: "bg-orange-50 text-orange-600",
    },
    Refunded: {
        label: "Refunded",
        color: "#8b5cf6",
        bg: "bg-violet-50 text-violet-600",
    },
};

// ========================================
// STATUS BADGE
// ========================================

const StatusBadge = ({ status }: { status: string }) => {
    const config = statusConfig[status];

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                config?.bg ?? "bg-slate-100 text-slate-600"
            }`}
        >
            <span className="size-1.5 rounded-full bg-current" />
            {config?.label ?? status}
        </span>
    );
};

// ========================================
// AVATAR
// ========================================

const Avatar = ({
    name,
    src,
    className = "size-12",
}: {
    name: string;
    src?: string | null;
    className?: string;
}) => (
    <div
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-blue-100 font-semibold text-blue-600 ${className}`}
    >
        {src ? (
            <img
                src={src}
                alt={name}
                className="size-full object-cover"
            />
        ) : (
            name.charAt(0).toUpperCase()
        )}
    </div>
);

// ========================================
// STAT CARD
// ========================================

interface StatCardProps {
    title: string;
    value: string | number;
    description: string;
    icon: LucideIcon;
    color: string;
}

const StatCard = ({
    title,
    value,
    description,
    icon: Icon,
    color,
}: StatCardProps) => (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
        <div className="flex items-center justify-between">
            <div
                className={`flex size-12 items-center justify-center rounded-2xl ${color}`}
            >
                <Icon className="size-6" strokeWidth={1.8} />
            </div>

            <Activity className="size-4 text-slate-300" />
        </div>

        <p className="mt-5 text-sm font-medium text-slate-500">
            {title}
        </p>

        <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
        </h3>

        <p className="mt-2 text-xs text-slate-400">
            {description}
        </p>
    </div>
);

// ========================================
// QUICK ACTION
// ========================================

const QuickAction = ({
    title,
    description,
    href,
    icon: Icon,
    color,
}: {
    title: string;
    description: string;
    href: string;
    icon: LucideIcon;
    color: string;
}) => (
    <Link
        href={href}
        className="group flex items-center gap-3 rounded-xl border border-slate-100 p-4 transition-all hover:border-blue-200 hover:bg-blue-50/40"
    >
        <div className={`rounded-xl p-3 ${color}`}>
            <Icon className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
            <h4 className="text-sm font-semibold text-slate-800">
                {title}
            </h4>

            <p className="mt-1 text-xs text-slate-500">
                {description}
            </p>
        </div>

        <ChevronRight className="size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-blue-600" />
    </Link>
);

// ========================================
// MAIN DASHBOARD PAGE
// ========================================

const PatientDashboardPage = async () => {
    const result = await getDashboardMetaData();

    if (!result?.success || !result?.data) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
                <div className="rounded-2xl bg-red-50 p-4">
                    <AlertCircle className="size-8 text-red-500" />
                </div>

                <h2 className="text-lg font-semibold">
                    Unable to load dashboard
                </h2>

                <p className="text-sm text-slate-500">
                    Please refresh the page and try again.
                </p>
            </div>
        );
    }

    const data: IPatientDashboardMeta = result.data;

    const {
        patientProfile,
        appointmentCount,
        completedAppointments,
        upcomingAppointmentCount,
        prescriptionCount,
        reviewCount,
        completionRate,
        nextAppointment,
        recentAppointments,
        totalSpent,
        totalRefunded,
        unpaidAmount,
        financialSummary,
        barChartData,
        monthlySpendingData,
        formattedAppointmentStatusDistribution,
    } = data;

    const firstName = patientProfile.name.trim().split(/\s+/)[0];

    const maxAppointments = Math.max(
        ...barChartData.map((item) => item.count),
        1
    );

    const maxSpending = Math.max(
        ...monthlySpendingData.map((item) => item.amount),
        1
    );

    const stats: StatCardProps[] = [
        {
            title: "Total Appointments",
            value: appointmentCount,
            description: `${upcomingAppointmentCount} upcoming appointments`,
            icon: CalendarDays,
            color: "bg-blue-50 text-blue-600",
        },
        {
            title: "Completed Visits",
            value: completedAppointments,
            description: `${completionRate}% completion rate`,
            icon: CalendarCheck,
            color: "bg-emerald-50 text-emerald-600",
        },
        {
            title: "Prescriptions",
            value: prescriptionCount,
            description: "Your digital medical records",
            icon: FileText,
            color: "bg-violet-50 text-violet-600",
        },
        {
            title: "Total Spending",
            value: formatMoney(totalSpent),
            description: `${financialSummary.paidPaymentCount} successful payments`,
            icon: Wallet,
            color: "bg-amber-50 text-amber-600",
        },
    ];

    return (
        <main className="min-h-screen space-y-6 p-4 md:p-6">

            {/* ================= HEADER ================= */}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-blue-600">
                        Patient Portal
                    </p>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                        Health Dashboard
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage your health and appointments.
                    </p>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5 pr-4">
                    <Avatar
                        name={patientProfile.name}
                        src={patientProfile.profilePhoto}
                        className="size-10"
                    />

                    <div>
                        <h4 className="text-sm font-semibold text-slate-800">
                            {patientProfile.name}
                        </h4>

                        <p className="text-xs text-slate-400">
                            Patient Account
                        </p>
                    </div>
                </div>
            </div>

            {/* ================= WELCOME BANNER ================= */}

            <section className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-[#10264b] via-[#174583] to-[#2563eb] p-6 text-white sm:p-9">

                <div className="absolute -right-20 -top-32 size-96 rounded-full border border-white/10" />

                <div className="absolute -right-10 -top-16 size-80 rounded-full border border-white/10" />

                <div className="absolute -bottom-52 -right-10 size-96 rounded-full bg-white/5" />

                <HeartPulse
                    className="absolute right-12 top-1/2 hidden size-52 -translate-y-1/2 text-white/10 lg:block"
                    strokeWidth={0.8}
                />

                <div className="relative max-w-xl">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs">
                        <HeartPulse className="size-4" />
                        Your health, your priority
                    </div>

                    <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                        Welcome back, {firstName}!
                    </h2>

                    <p className="mt-3 text-sm leading-7 text-blue-100">
                        Stay connected with your doctors, manage your
                        appointments and access your medical records —
                        all in one place.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <Link
                            href={routes.consultation}
                            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                        >
                            <CalendarPlus className="size-4" />
                            Book Appointment
                        </Link>

                        <Link
                            href={routes.appointments}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-medium transition hover:bg-white/20"
                        >
                            My Appointments
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* ================= STATISTICS ================= */}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                    <StatCard key={stat.title} {...stat} />
                ))}
            </section>

            {/* ================= APPOINTMENT & ACTIONS ================= */}

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

                {/* NEXT APPOINTMENT */}

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">

                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                                <CalendarDays className="size-5 text-blue-600" />
                                Next Appointment
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                Your upcoming consultation
                            </p>
                        </div>

                        {nextAppointment && (
                            <StatusBadge status={nextAppointment.status} />
                        )}
                    </div>

                    {nextAppointment ? (
                        <>
                            <div className="rounded-2xl border border-blue-100 bg-linear-to-br from-blue-50 to-white p-5">
                                <div className="flex items-center gap-4">
                                    <Avatar
                                        name={nextAppointment.doctor.name}
                                        src={nextAppointment.doctor.profilePhoto}
                                        className="size-20 border-4 border-white shadow-sm"
                                    />

                                    <div className="min-w-0">
                                        <h3 className="text-lg font-bold text-slate-900">
                                            {nextAppointment.doctor.name}
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {nextAppointment.doctor.designation}
                                        </p>

                                        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-blue-600">
                                            <Stethoscope className="size-4" />
                                            Doctor Consultation
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                    <div className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
                                        <CalendarDays className="size-5 text-blue-600" />

                                        <div>
                                            <p className="text-xs text-slate-400">
                                                Appointment Date
                                            </p>

                                            <p className="mt-1 text-sm font-semibold">
                                                {formatDate(
                                                    nextAppointment.schedule.startDateTime
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
                                        <Clock className="size-5 text-violet-600" />

                                        <div>
                                            <p className="text-xs text-slate-400">
                                                Time (Bangladesh)
                                            </p>

                                            <p className="mt-1 text-sm font-semibold">
                                                {formatTime(
                                                    nextAppointment.schedule.startDateTime
                                                )}
                                                {" - "}
                                                {formatTime(
                                                    nextAppointment.schedule.endDateTime
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                    <CreditCard className="size-5 text-slate-400" />

                                    <StatusBadge
                                        status={nextAppointment.paymentStatus}
                                    />
                                </div>

                                <Link
                                    href={routes.appointments}
                                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                                >
                                    View Appointments
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        </>
                    ) : (
                        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed bg-slate-50 p-6 text-center">
                            <CalendarDays className="size-10 text-slate-300" />

                            <h3 className="mt-4 font-semibold text-slate-800">
                                No upcoming appointments
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                Schedule your next consultation.
                            </p>

                            <Link
                                href={routes.consultation}
                                className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
                            >
                                Find a Doctor
                            </Link>
                        </div>
                    )}
                </div>

                {/* QUICK ACTIONS */}

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900">
                        Quick Actions
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Access your healthcare services
                    </p>

                    <div className="mt-5 space-y-3">
                        <QuickAction
                            title="Find a Doctor"
                            description="Explore available specialists"
                            href={routes.consultation}
                            icon={Stethoscope}
                            color="bg-blue-50 text-blue-600"
                        />

                        <QuickAction
                            title="My Appointments"
                            description="Manage your consultations"
                            href={routes.appointments}
                            icon={CalendarDays}
                            color="bg-emerald-50 text-emerald-600"
                        />

                        <QuickAction
                            title="My Prescriptions"
                            description="Access medical records"
                            href={routes.prescriptions}
                            icon={FileText}
                            color="bg-violet-50 text-violet-600"
                        />
                    </div>
                </div>
            </section>

            {/* ================= ANALYTICS ================= */}

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

                {/* APPOINTMENT BAR CHART */}

                <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Appointment Activity
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                Monthly appointment overview
                            </p>
                        </div>

                        <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                            Last 12 Months
                        </span>
                    </div>

                    <div className="mt-6 overflow-x-auto">
                        <div className="flex min-w-115 items-end gap-2 sm:gap-3">
                            {barChartData.map((item) => (
                                <div
                                    key={String(item.month)}
                                    className="flex min-w-0 flex-1 flex-col items-center gap-3"
                                >
                                    <div className="flex h-48 w-full flex-col items-center justify-end">
                                        <span className="mb-2 text-xs font-semibold text-slate-600">
                                            {item.count}
                                        </span>

                                        <div
                                            title={`${item.label}: ${item.count} appointments`}
                                            className="w-full max-w-10 rounded-t-lg bg-linear-to-t from-blue-600 to-blue-400 transition-all hover:opacity-75"
                                            style={{
                                                height: `${
                                                    item.count === 0
                                                        ? 2
                                                        : (item.count /
                                                            maxAppointments) *
                                                          155
                                                }px`,
                                            }}
                                        />
                                    </div>

                                    <span className="text-[10px] text-slate-400">
                                        {item.label.split(" ")[0]}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* APPOINTMENT STATUS */}

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900">
                        Appointment Status
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Your consultation breakdown
                    </p>

                    <div className="relative mx-auto my-6 flex size-40 items-center justify-center">
                        <svg
                            viewBox="0 0 120 120"
                            className="absolute inset-0 size-full -rotate-90"
                        >
                            <circle
                                cx="60"
                                cy="60"
                                r="48"
                                fill="none"
                                stroke="#f1f5f9"
                                strokeWidth="13"
                            />

                            {formattedAppointmentStatusDistribution.map(
                                (item, index, items) => {
                                    const circumference = 2 * Math.PI * 48;

                                    const previousCount = items
                                        .slice(0, index)
                                        .reduce(
                                            (sum, current) =>
                                                sum + current.count,
                                            0
                                        );

                                    const percentage = appointmentCount
                                        ? item.count / appointmentCount
                                        : 0;

                                    const offset = appointmentCount
                                        ? (previousCount /
                                            appointmentCount) *
                                          circumference
                                        : 0;

                                    return (
                                        <circle
                                            key={item.status}
                                            cx="60"
                                            cy="60"
                                            r="48"
                                            fill="none"
                                            stroke={
                                                statusConfig[item.status]
                                                    ?.color ?? "#94a3b8"
                                            }
                                            strokeWidth="13"
                                            strokeDasharray={`${percentage * circumference} ${circumference}`}
                                            strokeDashoffset={-offset}
                                        />
                                    );
                                }
                            )}
                        </svg>

                        <div className="relative text-center">
                            <h3 className="text-3xl font-bold text-slate-900">
                                {appointmentCount}
                            </h3>

                            <p className="text-xs text-slate-400">
                                Appointments
                            </p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {formattedAppointmentStatusDistribution.map(
                            (item) => (
                                <div
                                    key={item.status}
                                    className="flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="size-2.5 rounded-full"
                                            style={{
                                                backgroundColor:
                                                    statusConfig[item.status]
                                                        ?.color ?? "#94a3b8",
                                            }}
                                        />

                                        <span className="text-sm text-slate-600">
                                            {statusConfig[item.status]?.label ??
                                                item.status}
                                        </span>
                                    </div>

                                    <span className="text-sm font-semibold text-slate-900">
                                        {item.count}
                                    </span>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </section>

            {/* ================= SPENDING & PAYMENT ================= */}

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

                {/* MONTHLY SPENDING */}

                <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Healthcare Spending
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                Monthly paid expenses
                            </p>

                            <h3 className="mt-4 text-3xl font-bold text-slate-900">
                                {formatMoney(totalSpent)}
                            </h3>
                        </div>

                        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                            <Wallet className="size-5" />
                        </div>
                    </div>

                    <div className="mt-6 overflow-x-auto">
                        <div className="flex min-w-115 items-end gap-2 sm:gap-3">
                            {monthlySpendingData.map((item) => (
                                <div
                                    key={item.month}
                                    className="flex min-w-0 flex-1 flex-col items-center gap-3"
                                >
                                    <div className="flex h-44 w-full flex-col items-center justify-end">
                                        <span className="mb-2 text-[10px] font-semibold text-slate-500">
                                            {item.amount
                                                ? formatMoney(item.amount)
                                                : "0"}
                                        </span>

                                        <div
                                            title={`${item.label}: ${formatMoney(item.amount)}`}
                                            className="w-full max-w-10 rounded-t-lg bg-linear-to-t from-emerald-600 to-emerald-300 hover:opacity-75"
                                            style={{
                                                height: `${
                                                    item.amount === 0
                                                        ? 2
                                                        : (item.amount /
                                                            maxSpending) *
                                                          140
                                                }px`,
                                            }}
                                        />
                                    </div>

                                    <span className="text-[10px] text-slate-400">
                                        {item.label.split(" ")[0]}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* PAYMENT SUMMARY */}

                <div className="rounded-2xl bg-[#112445] p-6 text-white shadow-lg">
                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold">
                            Payment Summary
                        </h2>

                        <Wallet className="size-5 text-blue-300" />
                    </div>

                    <p className="mt-7 text-xs text-slate-300">
                        Total Paid Amount
                    </p>

                    <h3 className="mt-2 text-3xl font-bold">
                        {formatMoney(totalSpent)}
                    </h3>

                    <div className="mt-6 space-y-5 border-t border-white/10 pt-6">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-slate-300">
                                Successful Payments
                            </span>

                            <span className="font-semibold text-emerald-400">
                                {financialSummary.paidPaymentCount}
                            </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-slate-300">
                                Outstanding Amount
                            </span>

                            <span className="font-semibold text-amber-400">
                                {formatMoney(unpaidAmount)}
                            </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-slate-300">
                                Total Refunded
                            </span>

                            <span className="font-semibold text-violet-300">
                                {formatMoney(totalRefunded)}
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* ================= RECENT APPOINTMENTS ================= */}

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Recent Appointments
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            Your latest consultation activities
                        </p>
                    </div>

                    <Link
                        href={routes.appointments}
                        className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                        View All
                        <ArrowRight className="size-4" />
                    </Link>
                </div>

                {recentAppointments.length > 0 ? (
                    <div className="divide-y divide-slate-100 border-t">
                        {recentAppointments.map((appointment) => (
                            <div
                                key={appointment.id}
                                className="flex flex-wrap items-center gap-4 p-5 transition hover:bg-slate-50 sm:flex-nowrap"
                            >
                                <Avatar
                                    name={appointment.doctor.name}
                                    src={appointment.doctor.profilePhoto}
                                />

                                <div className="min-w-37.5 flex-1">
                                    <h3 className="text-sm font-semibold text-slate-800">
                                        {appointment.doctor.name}
                                    </h3>

                                    <p className="mt-1 text-xs text-slate-500">
                                        {appointment.doctor.designation}
                                    </p>
                                </div>

                                <div className="min-w-27.5">
                                    <p className="text-xs text-slate-400">
                                        Scheduled Date
                                    </p>

                                    <p className="mt-1 text-xs font-medium text-slate-700">
                                        {formatDate(
                                            appointment.schedule.startDateTime
                                        )}
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <StatusBadge
                                        status={appointment.status}
                                    />

                                    <StatusBadge
                                        status={appointment.paymentStatus}
                                    />
                                </div>

                                <Link
                                    href={routes.appointments}
                                    aria-label="View appointment list"
                                    className="ml-auto rounded-lg border border-slate-200 p-2.5 text-slate-400 transition hover:border-blue-200 hover:text-blue-600"
                                >
                                    <ChevronRight className="size-4" />
                                </Link>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center border-t p-10">
                        <CalendarDays className="size-10 text-slate-300" />

                        <p className="mt-3 text-sm text-slate-500">
                            No appointments found.
                        </p>
                    </div>
                )}
            </section>

            {/* ================= ADDITIONAL SUMMARY ================= */}

            <section className="grid gap-4 sm:grid-cols-2">

                <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="rounded-2xl bg-amber-50 p-4 text-amber-500">
                        <Star className="size-7" />
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">
                            Reviews Submitted
                        </p>

                        <h3 className="mt-1 text-2xl font-bold text-slate-900">
                            {reviewCount}
                        </h3>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-600">
                            <CheckCircle2 className="size-7" />
                        </div>

                        <div className="flex-1">
                            <p className="text-sm text-slate-500">
                                Appointment Completion
                            </p>

                            <h3 className="mt-1 text-2xl font-bold text-slate-900">
                                {completionRate}%
                            </h3>

                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className="h-full rounded-full bg-emerald-500"
                                    style={{
                                        width: `${Math.min(
                                            100,
                                            Math.max(0, completionRate)
                                        )}%`,
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

            </section>
        </main>
    );
};

export default PatientDashboardPage;