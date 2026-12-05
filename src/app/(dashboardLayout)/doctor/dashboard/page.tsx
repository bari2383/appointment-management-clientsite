
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import {
    Activity,
    ArrowRight,
    AlertCircle,
    CalendarDays,
    CalendarCheck2,
    CalendarPlus,
    CheckCircle2,
    ChevronRight,
    Clock3,
    CreditCard,
    FileText,
    HeartPulse,
    LayoutDashboard,
    Plus,
    Star,
    Stethoscope,
    TrendingUp,
    UsersRound,
    Wallet,
    ShieldCheck,
    type LucideIcon,
} from "lucide-react";

import { getDashboardMetaData } from "@/services/meta/metaManagement";
import { IDoctorDashboardMeta } from "../../../../../types/meta.interface";

// =============================================
// ROUTES
// =============================================

const routes = {
    appointments: "/doctor/dashboard/appointments",
    schedules: "/doctor/dashboard/my-schedules",
    prescriptions: "/doctor/dashboard/prescriptions",
    profile: "/my-profile",
};

// =============================================
// FORMATTERS
// =============================================

const formatMoney = (amount: number) =>
    `৳${amount.toLocaleString("en-US", {
        maximumFractionDigits: 2,
    })}`;

const formatDate = (date: string | Date) =>
    new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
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

// =============================================
// STATUS CONFIGURATION
// =============================================

const statusConfig: Record<
    string,
    {
        label: string;
        color: string;
        className: string;
    }
> = {
    SCHEDULE: {
        label: "Scheduled",
        color: "#3b82f6",
        className: "bg-blue-50 text-blue-700",
    },
    COMPLETED: {
        label: "Completed",
        color: "#10b981",
        className: "bg-emerald-50 text-emerald-700",
    },
    INPROGRESS: {
        label: "In Progress",
        color: "#f59e0b",
        className: "bg-amber-50 text-amber-700",
    },
    CANCELLED: {
        label: "Cancelled",
        color: "#ef4444",
        className: "bg-red-50 text-red-700",
    },
    Paid: {
        label: "Paid",
        color: "#10b981",
        className: "bg-emerald-50 text-emerald-700",
    },
    Unpaid: {
        label: "Unpaid",
        color: "#f59e0b",
        className: "bg-amber-50 text-amber-700",
    },
    Refunded: {
        label: "Refunded",
        color: "#8b5cf6",
        className: "bg-violet-50 text-violet-700",
    },
};

// =============================================
// STATUS BADGE
// =============================================

const StatusBadge = ({ status }: { status: string }) => {
    const config = statusConfig[status];

    return (
        <span
            className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold ${config?.className ??
                "bg-slate-100 text-slate-600"
                }`}
        >
            <span className="size-1.5 rounded-full bg-current" />
            {config?.label ?? status}
        </span>
    );
};

// =============================================
// AVATAR
// =============================================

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
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-blue-100 font-bold text-blue-600 ${className}`}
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

// =============================================
// STATISTICS CARD
// =============================================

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
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/60">
        <div className="flex items-center justify-between gap-3">
            <div
                className={`flex size-12 items-center justify-center rounded-xl ${color}`}
            >
                <Icon className="size-6" strokeWidth={1.8} />
            </div>

            <Activity className="size-4 text-slate-300 group-hover:text-blue-500" />
        </div>

        <p className="mt-5 text-sm font-medium text-slate-500">
            {title}
        </p>

        <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
        </h3>

        <p className="mt-2 text-xs leading-relaxed text-slate-400">
            {description}
        </p>
    </div>
);

// =============================================
// QUICK ACTION
// =============================================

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
        className="group flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3.5 transition-all hover:border-blue-200 hover:bg-blue-50/40"
    >
        <div className={`rounded-xl p-3 ${color}`}>
            <Icon className="size-5" strokeWidth={1.8} />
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

// =============================================
// PROGRESS BAR
// =============================================

const ProgressBar = ({
    value,
    color = "bg-blue-600",
}: {
    value: number;
    color?: string;
}) => (
    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
            className={`h-full rounded-full transition-all ${color}`}
            style={{
                width: `${Math.min(100, Math.max(0, value))}%`,
            }}
        />
    </div>
);

// =============================================
// MAIN DOCTOR DASHBOARD PAGE
// =============================================

const DoctorDashboardPage = async () => {
    const result = await getDashboardMetaData();

    if (!result?.success || !result?.data) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
                <div className="rounded-2xl bg-red-50 p-4">
                    <AlertCircle className="size-8 text-red-500" />
                </div>

                <h2 className="text-lg font-semibold text-slate-800">
                    Unable to load dashboard
                </h2>

                <p className="text-sm text-slate-500">
                    Please refresh the page and try again.
                </p>
            </div>
        );
    }

    const data: IDoctorDashboardMeta = result.data;

    const {
        doctorProfile,
        patientCount,
        reviewCount,
        averageRating,
        prescriptionCount,
        totalScheduleCount,
        availableScheduleCount,
        appointmentCount,
        completedAppointments,
        cancelledAppointments,
        scheduledAppointments,
        inProgressAppointments,
        upcomingAppointmentCount,
        completionRate,
        nextAppointment,
        recentAppointments,
        formattedAppointmentStatusDistribution,
        barChartData,
        paymentCount,
        totalRevenueAmount,
        financialSummary,
        monthlyRevenueData,
    } = data;

    const maxAppointments = Math.max(
        ...barChartData.map((item) => item.count),
        1
    );

    const maxRevenue = Math.max(
        ...monthlyRevenueData.map((item) => item.amount),
        1
    );

    const availabilityRate =
        totalScheduleCount > 0
            ? (availableScheduleCount / totalScheduleCount) * 100
            : 0;

    const monthlyRevenueTotal = monthlyRevenueData.reduce(
        (total, item) => total + item.amount,
        0
    );

    const monthlyAppointmentTotal = barChartData.reduce(
        (total, item) => total + item.count,
        0
    );

    const stats: StatCardProps[] = [
        {
            title: "Total Revenue",
            value: formatMoney(totalRevenueAmount),
            description: `${financialSummary.paidPaymentCount} successful payments`,
            icon: Wallet,
            color: "bg-emerald-50 text-emerald-600",
        },
        {
            title: "Total Appointments",
            value: appointmentCount,
            description: `${completedAppointments} completed consultations`,
            icon: CalendarDays,
            color: "bg-blue-50 text-blue-600",
        },
        {
            title: "Total Patients",
            value: patientCount,
            description: "Unique patients in your practice",
            icon: UsersRound,
            color: "bg-violet-50 text-violet-600",
        },
        {
            title: "Prescriptions",
            value: prescriptionCount,
            description: "Prescriptions issued to patients",
            icon: FileText,
            color: "bg-cyan-50 text-cyan-600",
        },
    ];

    const circumference = 2 * Math.PI * 48;

    return (
        <main className="mx-auto min-h-screen max-w-400 space-y-6 p-4 md:p-6">

            {/* =============================================
                PAGE HEADER
            ============================================= */}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                        <LayoutDashboard className="size-3.5" />
                        Doctor Portal
                        <ChevronRight className="size-3" />
                        <span className="text-blue-600">
                            Overview
                        </span>
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Practice Dashboard
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Monitor your practice, patients and performance.
                    </p>
                </div>

                <Link
                    href={routes.profile}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5 pr-4 shadow-sm transition hover:border-blue-200"
                >
                    <Avatar
                        name={doctorProfile.name}
                        src={doctorProfile.profilePhoto}
                        className="size-11"
                    />

                    <div>
                        <p className="text-sm font-semibold text-slate-800">
                            {doctorProfile.name}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-500">
                            {doctorProfile.designation}
                        </p>
                    </div>

                    <ChevronRight className="size-4 text-slate-400" />
                </Link>
            </div>

            {/* =============================================
                WELCOME BANNER
            ============================================= */}

            <section className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-[#0f2346] via-[#173c75] to-blue-600 p-6 text-white shadow-xl shadow-blue-900/10 sm:p-9">

                {/* Decorative Background */}

                <div className="pointer-events-none absolute -right-24 -top-44 size-112.5 rounded-full border border-white/10" />

                <div className="pointer-events-none absolute -right-14 -top-32 size-92.5 rounded-full border border-white/10" />

                <div className="pointer-events-none absolute -bottom-52 right-0 size-96 rounded-full bg-white/5" />

                <Stethoscope
                    className="pointer-events-none absolute right-16 top-1/2 hidden size-56 -translate-y-1/2 -rotate-12 text-white/10 xl:block"
                    strokeWidth={0.7}
                />

                <div className="relative flex flex-col justify-between gap-8 xl:flex-row xl:items-center">
                    <div className="max-w-2xl">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-blue-100">
                            <HeartPulse className="size-4" />
                            Empowering better healthcare
                        </div>

                        <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                            Welcome back,
                            <span className="mt-1 block text-blue-100">
                                {doctorProfile.name}
                            </span>
                        </h2>

                        <p className="mt-4 max-w-lg text-sm leading-7 text-blue-100/80">
                            Manage your consultations, organize your
                            schedules and deliver exceptional patient
                            care from one connected workspace.
                        </p>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <Link
                                href={routes.schedules}
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                            >
                                <Plus className="size-4" />
                                Manage Schedule
                            </Link>

                            <Link
                                href={routes.appointments}
                                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                            >
                                View Appointments
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>
                    </div>

                    {/* Doctor Professional Summary */}

                    <div className="grid grid-cols-2 gap-3 xl:w-[320px]">
                        <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                            <Star className="mb-3 size-5 fill-amber-300 text-amber-300" />

                            <h3 className="text-2xl font-bold">
                                {averageRating.toFixed(2)}
                                <span className="ml-1 text-sm font-normal text-blue-100">
                                    /5
                                </span>
                            </h3>

                            <p className="mt-1 text-xs text-blue-100">
                                Patient Rating
                            </p>
                        </div>

                        <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                            <Stethoscope className="mb-3 size-5 text-blue-200" />

                            <h3 className="text-2xl font-bold">
                                {doctorProfile.experience}
                            </h3>

                            <p className="mt-1 text-xs text-blue-100">
                                Years of Experience
                            </p>
                        </div>

                        <div className="col-span-2 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                            <div>
                                <p className="text-xs text-blue-100">
                                    Consultation Fee
                                </p>

                                <h3 className="mt-1 text-xl font-bold">
                                    {formatMoney(
                                        doctorProfile.appointmentFee
                                    )}
                                </h3>
                            </div>

                            <div className="rounded-xl bg-white/10 p-3">
                                <CreditCard className="size-6 text-blue-100" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* =============================================
                STATISTICS CARDS
            ============================================= */}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                    <StatCard key={stat.title} {...stat} />
                ))}
            </section>

            {/* =============================================
                APPOINTMENT STATUS SUMMARY
            ============================================= */}

            <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {[
                    {
                        label: "Upcoming",
                        value: upcomingAppointmentCount,
                        color: "text-blue-600",
                        background: "bg-blue-50",
                        icon: CalendarDays,
                    },
                    {
                        label: "Completed",
                        value: completedAppointments,
                        color: "text-emerald-600",
                        background: "bg-emerald-50",
                        icon: CheckCircle2,
                    },
                    {
                        label: "In Progress",
                        value: inProgressAppointments,
                        color: "text-amber-600",
                        background: "bg-amber-50",
                        icon: Activity,
                    },
                    {
                        label: "Cancelled",
                        value: cancelledAppointments,
                        color: "text-rose-600",
                        background: "bg-rose-50",
                        icon: AlertCircle,
                    },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
                    >
                        <div
                            className={`rounded-xl p-3 ${item.background} ${item.color}`}
                        >
                            <item.icon className="size-5" />
                        </div>

                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                {item.label}
                            </p>

                            <h3 className={`mt-1 text-2xl font-bold ${item.color}`}>
                                {item.value}
                            </h3>
                        </div>
                    </div>
                ))}
            </section>

            {/* =============================================
                REVENUE ANALYTICS & SCHEDULE OVERVIEW
            ============================================= */}

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

                {/* Revenue Chart */}

                <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Revenue Analytics
                            </p>

                            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                                {formatMoney(monthlyRevenueTotal)}
                            </h2>

                            <p className="mt-2 text-xs text-slate-400">
                                Revenue recorded over the last 12 months
                            </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-600">
                            <TrendingUp className="size-4" />
                            Revenue Overview
                        </div>
                    </div>

                    <div className="mt-8 overflow-x-auto pb-2">
                        <div className="flex min-w-120 items-end gap-3">
                            {monthlyRevenueData.map((item) => (
                                <div
                                    key={item.month}
                                    className="flex min-w-0 flex-1 flex-col items-center gap-3"
                                >
                                    <div className="flex h-56 w-full flex-col items-center justify-end">
                                        <span className="mb-2 text-[10px] font-semibold text-slate-500">
                                            {item.amount > 0
                                                ? formatMoney(item.amount)
                                                : "0"}
                                        </span>

                                        <div
                                            title={`${item.label}: ${formatMoney(item.amount)}`}
                                            className="w-full max-w-10 rounded-t-lg bg-linear-to-t from-emerald-600 to-emerald-300 transition-all hover:opacity-70"
                                            style={{
                                                height: `${item.amount > 0
                                                        ? (item.amount / maxRevenue) * 185
                                                        : 0
                                                    }px`,
                                            }}
                                        />
                                    </div>

                                    <span className="text-[11px] font-medium text-slate-400">
                                        {item.label.split(" ")[0]}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {monthlyRevenueTotal === 0 && (
                        <p className="mt-4 text-center text-xs text-slate-400">
                            No revenue recorded during this period.
                        </p>
                    )}

                    <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
                        <div>
                            <p className="text-xs text-slate-500">
                                Total Payments
                            </p>

                            <h4 className="mt-1 text-lg font-bold text-slate-900">
                                {paymentCount}
                            </h4>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500">
                                Average Paid Amount
                            </p>

                            <h4 className="mt-1 text-lg font-bold text-slate-900">
                                {formatMoney(
                                    financialSummary.averagePaidPaymentAmount
                                )}
                            </h4>
                        </div>

                        <div>
                            <p className="text-xs text-slate-500">
                                Unpaid Amount
                            </p>

                            <h4 className="mt-1 text-lg font-bold text-amber-600">
                                {formatMoney(financialSummary.unpaidAmount)}
                            </h4>
                        </div>
                    </div>
                </div>

                {/* Schedule Overview */}

                <div className="relative overflow-hidden rounded-2xl bg-[#112646] p-6 text-white shadow-lg">
                    <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-blue-400/10" />

                    <div className="relative flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Schedule Overview
                            </h2>

                            <p className="mt-1 text-xs text-slate-300">
                                Manage your availability
                            </p>
                        </div>

                        <CalendarDays className="size-6 text-blue-300" />
                    </div>

                    <div className="mt-7 rounded-2xl border border-white/10 bg-white/5 p-5">
                        <p className="text-xs text-slate-300">
                            Available Upcoming Slots
                        </p>

                        <div className="mt-2 flex items-end gap-2">
                            <h3 className="text-4xl font-bold">
                                {availableScheduleCount}
                            </h3>

                            <span className="mb-1 text-sm text-slate-400">
                                / {totalScheduleCount}
                            </span>
                        </div>

                        <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                            <div
                                className="h-full rounded-full bg-linear-to-r from-blue-400 to-cyan-300"
                                style={{
                                    width: `${Math.min(100, availabilityRate)}%`,
                                }}
                            />
                        </div>

                        <p className="mt-3 text-xs text-blue-200">
                            {availabilityRate.toFixed(1)}% of all created slots
                        </p>
                    </div>

                    <div className="mt-5 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                            <span className="flex items-center gap-2 text-sm text-slate-300">
                                <CalendarPlus className="size-4 text-blue-300" />
                                Total Schedules
                            </span>

                            <span className="font-semibold">
                                {totalScheduleCount}
                            </span>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                            <span className="flex items-center gap-2 text-sm text-slate-300">
                                <CalendarCheck2 className="size-4 text-emerald-300" />
                                Available Slots
                            </span>

                            <span className="font-semibold text-emerald-300">
                                {availableScheduleCount}
                            </span>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                            <span className="flex items-center gap-2 text-sm text-slate-300">
                                <Clock3 className="size-4 text-amber-300" />
                                Scheduled Appointments
                            </span>

                            <span className="font-semibold">
                                {scheduledAppointments}
                            </span>
                        </div>
                    </div>

                    <Link
                        href={routes.schedules}
                        className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold transition hover:bg-blue-500"
                    >
                        Manage Schedules
                        <ArrowRight className="size-4" />
                    </Link>
                </div>
            </section>

            {/* =============================================
                APPOINTMENT ANALYTICS
            ============================================= */}

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

                {/* Appointment Activity */}

                <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Appointment Activity
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                Track your monthly consultation activity
                            </p>

                            <h3 className="mt-4 text-3xl font-bold text-slate-900">
                                {monthlyAppointmentTotal}
                                <span className="ml-2 text-xs font-medium text-slate-400">
                                    Appointments
                                </span>
                            </h3>
                        </div>

                        <div className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                            Last 12 Months
                        </div>
                    </div>

                    <div className="mt-7 overflow-x-auto pb-2">
                        <div className="flex min-w-115 items-end gap-3">
                            {barChartData.map((item) => (
                                <div
                                    key={item.label}
                                    className="flex min-w-0 flex-1 flex-col items-center gap-3"
                                >
                                    <div className="flex h-52 w-full flex-col items-center justify-end">
                                        <span className="mb-2 text-xs font-semibold text-slate-500">
                                            {item.count}
                                        </span>

                                        <div
                                            title={`${item.label}: ${item.count} appointments`}
                                            className="w-full max-w-10 rounded-t-lg bg-linear-to-t from-blue-600 to-blue-300 transition hover:opacity-70"
                                            style={{
                                                height: `${item.count > 0
                                                        ? (item.count / maxAppointments) * 170
                                                        : 0
                                                    }px`,
                                            }}
                                        />
                                    </div>

                                    <span className="text-[11px] text-slate-400">
                                        {item.label.split(" ")[0]}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Appointment Donut Chart */}

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                    <h2 className="text-lg font-bold text-slate-900">
                        Appointment Status
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Overall consultation distribution
                    </p>

                    <div className="relative mx-auto my-6 flex size-44 items-center justify-center">
                        <svg
                            viewBox="0 0 120 120"
                            className="absolute inset-0 size-full -rotate-90"
                            aria-hidden="true"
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
                                    const previousCount = items
                                        .slice(0, index)
                                        .reduce(
                                            (sum, current) =>
                                                sum + current.count,
                                            0
                                        );

                                    const percentage =
                                        appointmentCount > 0
                                            ? item.count / appointmentCount
                                            : 0;

                                    const offset =
                                        appointmentCount > 0
                                            ? (previousCount / appointmentCount) *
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
                            <h3 className="text-4xl font-bold text-slate-900">
                                {appointmentCount}
                            </h3>

                            <p className="mt-1 text-xs text-slate-400">
                                Total Appointments
                            </p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {formattedAppointmentStatusDistribution.map(
                            (item) => (
                                <div
                                    key={item.status}
                                    className="flex items-center justify-between gap-3"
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

                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-semibold text-slate-800">
                                            {item.count}
                                        </span>

                                        <span className="w-12 text-right text-xs text-slate-400">
                                            {appointmentCount > 0
                                                ? (
                                                    (item.count / appointmentCount) *
                                                    100
                                                ).toFixed(0)
                                                : "0"}
                                            %
                                        </span>
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </section>

            {/* =============================================
                NEXT APPOINTMENT & QUICK ACTIONS
            ============================================= */}

            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

                {/* Next Appointment */}

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                                <CalendarDays className="size-5 text-blue-600" />
                                Next Appointment
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                Your next scheduled patient consultation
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
                                        name={nextAppointment.patient.name}
                                        src={nextAppointment.patient.profilePhoto}
                                        className="size-20 border-4 border-white shadow-sm"
                                    />

                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900">
                                            {nextAppointment.patient.name}
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Patient Consultation
                                        </p>

                                        <div className="mt-2">
                                            <StatusBadge
                                                status={nextAppointment.paymentStatus}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                    <div className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
                                        <CalendarDays className="size-5 shrink-0 text-blue-600" />

                                        <div>
                                            <p className="text-xs text-slate-400">
                                                Appointment Date
                                            </p>

                                            <p className="mt-1 text-sm font-semibold text-slate-800">
                                                {formatDate(
                                                    nextAppointment.schedule.startDateTime
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
                                        <Clock3 className="size-5 shrink-0 text-violet-600" />

                                        <div>
                                            <p className="text-xs text-slate-400">
                                                Consultation Time (Dhaka)
                                            </p>

                                            <p className="mt-1 text-sm font-semibold text-slate-800">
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

                            <div className="mt-5 flex justify-end">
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
                        <div className="flex min-h-65 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
                            <div className="rounded-2xl bg-blue-50 p-5">
                                <CalendarCheck2
                                    className="size-10 text-blue-500"
                                    strokeWidth={1.5}
                                />
                            </div>

                            <h3 className="mt-4 text-base font-semibold text-slate-800">
                                No Upcoming Appointments
                            </h3>

                            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                                You don't have any upcoming consultations.
                                Manage your availability to accept new
                                patient bookings.
                            </p>

                            <Link
                                href={routes.schedules}
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                <CalendarPlus className="size-4" />
                                Manage Availability
                            </Link>
                        </div>
                    )}
                </div>

                {/* Quick Actions */}

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                    <h2 className="text-lg font-bold text-slate-900">
                        Quick Actions
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Your everyday practice tools
                    </p>

                    <div className="mt-5 space-y-3">
                        <QuickAction
                            title="Manage Appointments"
                            description="View patient consultations"
                            href={routes.appointments}
                            icon={CalendarDays}
                            color="bg-blue-50 text-blue-600"
                        />

                        <QuickAction
                            title="Manage Schedule"
                            description="Organize your availability"
                            href={routes.schedules}
                            icon={CalendarPlus}
                            color="bg-emerald-50 text-emerald-600"
                        />

                        <QuickAction
                            title="Prescriptions"
                            description="Access patient prescriptions"
                            href={routes.prescriptions}
                            icon={FileText}
                            color="bg-violet-50 text-violet-600"
                        />

                        <QuickAction
                            title="Professional Profile"
                            description="Update your doctor information"
                            href={routes.profile}
                            icon={Stethoscope}
                            color="bg-amber-50 text-amber-600"
                        />
                    </div>
                </div>
            </section>

            {/* =============================================
                PERFORMANCE & FINANCIAL SUMMARY
            ============================================= */}

            <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">

                {/* Patient Rating */}

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-slate-800">
                            Patient Satisfaction
                        </h2>

                        <div className="rounded-xl bg-amber-50 p-3">
                            <Star className="size-5 fill-amber-400 text-amber-400" />
                        </div>
                    </div>

                    <div className="mt-4 flex items-end gap-2">
                        <h3 className="text-4xl font-bold text-slate-900">
                            {averageRating.toFixed(2)}
                        </h3>

                        <span className="mb-1 text-sm text-slate-400">
                            / 5.00
                        </span>
                    </div>

                    <div className="mt-3 flex gap-1">
                        {Array.from({ length: 5 }, (_, index) => {
                            const filled = Math.min(
                                100,
                                Math.max(
                                    0,
                                    (averageRating - index) * 100
                                )
                            );

                            return (
                                <div
                                    key={index}
                                    className="relative size-6"
                                >
                                    <Star className="size-6 fill-slate-100 text-slate-200" />

                                    <div
                                        className="absolute inset-y-0 left-0 overflow-hidden"
                                        style={{
                                            width: `${filled}%`,
                                        }}
                                    >
                                        <Star className="size-6 max-w-none fill-amber-400 text-amber-400" />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                        Based on {reviewCount} patient reviews
                    </p>
                </div>

                {/* Completion Rate */}

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-slate-800">
                            Consultation Performance
                        </h2>

                        <div className="rounded-xl bg-emerald-50 p-3">
                            <Activity className="size-5 text-emerald-600" />
                        </div>
                    </div>

                    <h3 className="mt-4 text-4xl font-bold text-slate-900">
                        {completionRate}%
                    </h3>

                    <p className="mt-2 text-xs text-slate-500">
                        Appointment completion rate
                    </p>

                    <div className="mt-5">
                        <ProgressBar
                            value={completionRate}
                            color="bg-linear-to-r from-emerald-500 to-emerald-400"
                        />
                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                        {completedAppointments} of {appointmentCount} consultations completed
                    </p>
                </div>

                {/* Payment Overview */}

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-slate-800">
                            Payment Overview
                        </h2>

                        <div className="rounded-xl bg-blue-50 p-3">
                            <Wallet className="size-5 text-blue-600" />
                        </div>
                    </div>

                    <div className="mt-5 space-y-4">
                        {financialSummary.formattedPaymentStatusDistribution.map(
                            (item) => (
                                <div
                                    key={item.status}
                                    className="flex items-center justify-between gap-3"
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
                                            {item.status}
                                        </span>

                                        <span className="text-xs text-slate-400">
                                            ({item.count})
                                        </span>
                                    </div>

                                    <span className="text-sm font-bold text-slate-900">
                                        {formatMoney(item.amount)}
                                    </span>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </section>

            {/* =============================================
                RECENT APPOINTMENTS
            ============================================= */}

            <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Recent Appointments
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            Your latest patient consultations
                        </p>
                    </div>

                    <Link
                        href={routes.appointments}
                        className="flex items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
                    >
                        View All
                        <ArrowRight className="size-4" />
                    </Link>
                </div>

                {recentAppointments.length > 0 ? (
                    <div className="divide-y divide-slate-100 border-t border-slate-100">
                        {recentAppointments.map((appointment) => (
                            <div
                                key={appointment.id}
                                className="flex flex-wrap items-center gap-4 px-5 py-4 transition-colors hover:bg-slate-50/80 sm:px-6 lg:flex-nowrap"
                            >
                                <Avatar
                                    name={appointment.patient.name}
                                    src={appointment.patient.profilePhoto}
                                    className="size-12"
                                />

                                <div className="min-w-35 flex-1">
                                    <h3 className="text-sm font-semibold text-slate-800">
                                        {appointment.patient.name}
                                    </h3>

                                    <p className="mt-1 text-xs text-slate-400">
                                        Patient Consultation
                                    </p>
                                </div>

                                <div className="min-w-32.5">
                                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                                        <CalendarDays className="size-3.5 text-slate-400" />

                                        {formatDate(
                                            appointment.schedule.startDateTime
                                        )}
                                    </p>

                                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                                        <Clock3 className="size-3.5" />

                                        {formatTime(
                                            appointment.schedule.startDateTime
                                        )}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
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
                    <div className="flex min-h-48 flex-col items-center justify-center border-t border-slate-100 p-8">
                        <UsersRound className="size-10 text-slate-300" />

                        <h3 className="mt-4 text-sm font-semibold text-slate-700">
                            No Appointments Found
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                            Your recent patient consultations will appear here.
                        </p>
                    </div>
                )}
            </section>

        </main>
    );
};

export default DoctorDashboardPage;
