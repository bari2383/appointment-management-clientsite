"use client";

import { Bar, BarChart, CartesianGrid, Pie, PieChart, XAxis, YAxis } from "recharts";

import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { cn } from "@/lib/utils";

import type { AdminDashboardData } from "./adminDashboard.types";
import {
    formatNumber,
    formatPercent,
    getAppointmentStatusStyle,
    safeNumber,
} from "./adminDashboard.utils";
import { SectionCard } from "./DashboardPrimitives";

const AXIS_TICK = { fill: "#94a3b8", fontSize: 11 } as const;

// "base" = normal months, "peak" = the busiest month (drawn darker). Only one of the two
// is non-zero per month, and they share a stackId, so every month shows exactly one bar.
const monthlyConfig = {
    base: { label: "Appointments", color: "#60a5fa" },
    peak: { label: "Appointments", color: "#2563eb" },
} satisfies ChartConfig;

// ---------------------------------------------------------------------------
// Tooltips (self-contained so they look the same in light/dark and never crash
// on a missing payload)
// ---------------------------------------------------------------------------

interface TooltipPayloadItem {
    payload?: { label?: string; count?: number };
}

const MonthlyTooltip = ({
    active,
    payload,
}: {
    active?: boolean;
    payload?: ReadonlyArray<TooltipPayloadItem>;
}) => {
    const point = payload?.[0]?.payload;
    if (!active || !point) return null;

    return (
        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
            <p className="text-[11px] font-medium text-slate-500">{point.label}</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {formatNumber(point.count)}{" "}
                <span className="text-xs font-normal text-slate-500">appointments</span>
            </p>
        </div>
    );
};

interface PieTooltipItem {
    payload?: { label?: string; count?: number; fill?: string; percent?: number };
}

const StatusTooltip = ({
    active,
    payload,
}: {
    active?: boolean;
    payload?: ReadonlyArray<PieTooltipItem>;
}) => {
    const slice = payload?.[0]?.payload;
    if (!active || !slice) return null;

    return (
        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
            <div className="flex items-center gap-2">
                <span className="size-2 rounded-full" style={{ backgroundColor: slice.fill }} />
                <span className="text-xs font-medium text-slate-600">{slice.label}</span>
            </div>
            <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {formatNumber(slice.count)}{" "}
                <span className="text-xs font-normal text-slate-500">
                    ({formatPercent(slice.percent)})
                </span>
            </p>
        </div>
    );
};

// ---------------------------------------------------------------------------
// Completion ring (plain SVG: crisp at any size, no extra chart library work)
// ---------------------------------------------------------------------------

const CompletionRing = ({ value }: { value: number }) => {
    const size = 88;
    const stroke = 9;
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const clamped = Math.min(100, Math.max(0, value));
    const offset = circumference * (1 - clamped / 100);

    return (
        <div className="relative shrink-0" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
                <defs>
                    <linearGradient id="adminCompletionRing" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#34d399" />
                        <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                </defs>
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth={stroke}
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="url(#adminCompletionRing)"
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-base font-semibold text-slate-900">
                    {formatPercent(clamped)}
                </span>
            </div>
        </div>
    );
};

// ---------------------------------------------------------------------------

const AppointmentAnalytics = ({ data }: { data: AdminDashboardData }) => {
    const rawMonthly = (data.barChartData ?? []).map((item) => ({
        label: String(item.label ?? ""),
        short: String(item.label ?? "").split(" ")[0],
        count: safeNumber(item.count),
    }));

    const monthlyTotal = rawMonthly.reduce((sum, item) => sum + item.count, 0);
    const peakCount = rawMonthly.reduce((max, item) => Math.max(max, item.count), 0);
    const peakIndex = peakCount > 0 ? rawMonthly.findIndex((item) => item.count === peakCount) : -1;
    const activeMonths = rawMonthly.filter((item) => item.count > 0).length;
    const monthlyAverage = activeMonths > 0 ? monthlyTotal / activeMonths : 0;

    const monthly = rawMonthly.map((item, index) => ({
        ...item,
        base: index === peakIndex ? 0 : item.count,
        peak: index === peakIndex ? item.count : 0,
    }));
    const hasMonthlyData = monthlyTotal > 0;

    const distributionSource = data.formattedAppointmentStatusDistribution?.length
        ? data.formattedAppointmentStatusDistribution
        : data.pieChartData ?? [];

    const totalAppointments = distributionSource.reduce(
        (sum, item) => sum + safeNumber(item.count),
        0
    );

    const distribution = distributionSource.map((item) => {
        const style = getAppointmentStatusStyle(item.status);
        const count = safeNumber(item.count);
        return {
            key: item.status,
            label: style.label,
            count,
            fill: style.color,
            dot: style.dot,
            percent: totalAppointments > 0 ? (count / totalAppointments) * 100 : 0,
        };
    });

    const completionRate = safeNumber(data.completionRate);

    const pieConfig: ChartConfig = Object.fromEntries(
        distribution.map((item) => [item.label, { label: item.label, color: item.fill }])
    );

    return (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            {/* Monthly appointment statistics */}
            <SectionCard
                title="Monthly Appointments"
                description="Appointments created per month"
                className="xl:col-span-2"
            >
                <div className="mb-4 grid grid-cols-3 gap-3">
                    {[
                        { label: "Last 12 months", value: formatNumber(monthlyTotal) },
                        {
                            label: "Monthly average",
                            value: monthlyAverage.toFixed(1).replace(/\.0$/, ""),
                        },
                        {
                            label: "Busiest month",
                            value: peakIndex >= 0 ? rawMonthly[peakIndex].short : "—",
                            sub: peakIndex >= 0 ? `${formatNumber(peakCount)} appts` : undefined,
                        },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="min-w-0 rounded-lg bg-slate-50/80 px-3 py-2.5 ring-1 ring-slate-100"
                        >
                            <p className="truncate text-[11px] text-slate-500">{stat.label}</p>
                            <p className="mt-0.5 truncate text-base font-semibold text-slate-900">
                                {stat.value}
                                {stat.sub ? (
                                    <span className="ml-1.5 text-[11px] font-normal text-slate-500">
                                        {stat.sub}
                                    </span>
                                ) : null}
                            </p>
                        </div>
                    ))}
                </div>

                {hasMonthlyData ? (
                    <ChartContainer config={monthlyConfig} className="aspect-auto h-60 w-full sm:h-72">
                        <BarChart
                            data={monthly}
                            margin={{ top: 8, right: 4, left: -24, bottom: 0 }}
                            barCategoryGap="22%"
                        >
                            <defs>
                                <linearGradient id="adminBarBase" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#93c5fd" />
                                    <stop offset="100%" stopColor="#dbeafe" />
                                </linearGradient>
                                <linearGradient id="adminBarPeak" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#2563eb" />
                                    <stop offset="100%" stopColor="#60a5fa" />
                                </linearGradient>
                            </defs>
                            <CartesianGrid vertical={false} strokeDasharray="4 6" stroke="#e2e8f0" />
                            <XAxis
                                dataKey="short"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={10}
                                tick={AXIS_TICK}
                                interval="preserveStartEnd"
                            />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                allowDecimals={false}
                                width={44}
                                tick={AXIS_TICK}
                            />
                            <ChartTooltip
                                cursor={{ fill: "#eff6ff", radius: 6 }}
                                content={<MonthlyTooltip />}
                            />
                            <Bar
                                dataKey="base"
                                stackId="count"
                                fill="url(#adminBarBase)"
                                radius={[8, 8, 0, 0]}
                                maxBarSize={34}
                                animationDuration={700}
                            />
                            <Bar
                                dataKey="peak"
                                stackId="count"
                                fill="url(#adminBarPeak)"
                                radius={[8, 8, 0, 0]}
                                maxBarSize={34}
                                animationDuration={700}
                            />
                        </BarChart>
                    </ChartContainer>
                ) : (
                    <div className="flex h-60 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 text-sm text-slate-500">
                        No appointments recorded in the last 12 months.
                    </div>
                )}
            </SectionCard>

            {/* Status distribution + completion overview */}
            <SectionCard title="Appointment Status" description="Distribution by current status">
                {totalAppointments > 0 ? (
                    <div className="relative mx-auto h-52 w-full max-w-64">
                        <ChartContainer config={pieConfig} className="aspect-auto h-full w-full">
                            <PieChart>
                                <ChartTooltip content={<StatusTooltip />} />
                                <Pie
                                    data={distribution.filter((item) => item.count > 0)}
                                    dataKey="count"
                                    nameKey="label"
                                    innerRadius="66%"
                                    outerRadius="94%"
                                    paddingAngle={3}
                                    cornerRadius={6}
                                    strokeWidth={0}
                                    animationDuration={700}
                                />
                            </PieChart>
                        </ChartContainer>
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-3xl font-semibold tracking-tight text-slate-900">
                                {formatNumber(totalAppointments)}
                            </span>
                            <span className="text-[11px] text-slate-500">Total appointments</span>
                        </div>
                    </div>
                ) : (
                    <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 text-sm text-slate-500">
                        No appointment data yet.
                    </div>
                )}

                <ul className="mt-4 space-y-2.5">
                    {distribution.map((item) => (
                        <li key={item.key} className="text-xs">
                            <div className="flex items-center justify-between gap-2">
                                <span className="flex min-w-0 items-center gap-2 text-slate-600">
                                    <span className={cn("size-2 shrink-0 rounded-full", item.dot)} />
                                    <span className="truncate">{item.label}</span>
                                </span>
                                <span className="shrink-0 font-medium text-slate-900">
                                    {formatNumber(item.count)}
                                    <span className="ml-1.5 font-normal text-slate-400">
                                        {formatPercent(item.percent)}
                                    </span>
                                </span>
                            </div>
                        </li>
                    ))}
                </ul>

                <div className="mt-5 flex items-center gap-4 rounded-lg bg-emerald-50/60 p-3.5 ring-1 ring-emerald-100">
                    <CompletionRing value={completionRate} />
                    <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800">Completion overview</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                            {formatNumber(data.completedAppointments)} of{" "}
                            {formatNumber(data.appointmentCount)} appointments completed
                            {safeNumber(data.cancelledAppointments) > 0
                                ? `, ${formatNumber(data.cancelledAppointments)} cancelled`
                                : ""}
                            .
                        </p>
                    </div>
                </div>
            </SectionCard>
        </div>
    );
};

export default AppointmentAnalytics;