
"use client";

import {
    Area,
    AreaChart,
    CartesianGrid,
    ReferenceLine,
    XAxis,
    YAxis,
} from "recharts";
import { ArrowDownRight, ArrowUpRight, Wallet, CreditCard, TrendingUp } from "lucide-react";

import {
    ChartContainer,
    ChartTooltip,
    type ChartConfig,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";

import type {
    AdminDashboardData,
    PaymentStatusCount,
} from "./adminDashboard.types";

import {
    formatNumber,
    formatPercent,
    formatTaka,
    formatTakaCompact,
    getPaymentStatusStyle,
    safeNumber,
} from "./adminDashboard.utils";

import { SectionCard } from "./DashboardPrimitives";

const AXIS_TICK = {
    fill: "#94a3b8",
    fontSize: 11,
} as const;

const revenueConfig = {
    amount: {
        label: "Revenue",
        color: "#2563eb",
    },
} satisfies ChartConfig;

interface RevenuePoint {
    label?: string;
    amount?: number;
    previous?: number | null;
}

interface RevenueChartDatum extends RevenuePoint {
    short: string;
}

// --------------------------------------------------
// Revenue Tooltip
// --------------------------------------------------

const RevenueTooltip = ({
    active,
    payload,
}: {
    active?: boolean;
    payload?: ReadonlyArray<{ payload?: RevenuePoint }>;
}) => {
    const point = payload?.[0]?.payload;

    if (!active || !point) return null;

    const amount = safeNumber(point.amount);
    const previous = point.previous;

    const change =
        previous != null && previous > 0
            ? ((amount - previous) / previous) * 100
            : null;

    return (
        <div className="min-w-40 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
            <p className="text-xs font-medium text-slate-500">
                {point.label}
            </p>

            <p className="mt-1 text-lg font-bold tracking-tight text-slate-900">
                {formatTaka(amount)}
            </p>

            {change !== null && (
                <p
                    className={cn(
                        "mt-1 flex items-center gap-1 text-xs font-medium",
                        change >= 0
                            ? "text-emerald-600"
                            : "text-rose-600"
                    )}
                >
                    {change >= 0 ? (
                        <ArrowUpRight className="size-3.5" />
                    ) : (
                        <ArrowDownRight className="size-3.5" />
                    )}

                    {formatPercent(Math.abs(change))}

                    <span className="font-normal text-slate-400">
                        vs previous month
                    </span>
                </p>
            )}
        </div>
    );
};

// --------------------------------------------------
// Revenue Analytics
// --------------------------------------------------

const RevenueAnalytics = ({
    data,
}: {
    data: AdminDashboardData;
}) => {
    const summary = data.financialSummary ?? {};

    const totalRevenue = safeNumber(
        summary.totalRevenueAmount ?? data.totalRevenueAmount
    );

    const paymentCount = safeNumber(
        summary.paymentCount ?? data.paymentCount
    );

    const rawMonthly = (data.monthlyRevenueData ?? []).map((item) => ({
        label: String(item.label ?? ""),
        short: String(item.label ?? "").split(" ")[0],
        amount: safeNumber(item.amount),
    }));

    const monthly: RevenueChartDatum[] = rawMonthly.map(
        (item, index) => ({
            ...item,
            previous:
                index > 0
                    ? rawMonthly[index - 1].amount
                    : null,
        })
    );

    const revenueTotal = rawMonthly.reduce(
        (sum, item) => sum + item.amount,
        0
    );

    const activeMonths = rawMonthly.filter(
        (item) => item.amount > 0
    ).length;

    const averageMonthly =
        activeMonths > 0
            ? revenueTotal / activeMonths
            : 0;

    const hasRevenue = revenueTotal > 0;

    const statusSource: PaymentStatusCount[] =
        summary.formattedPaymentStatusDistribution ??
        data.formattedPaymentStatusDistribution ??
        [];

    const statuses = statusSource.map((item) => ({
        ...item,
        style: getPaymentStatusStyle(item.status),
        count: safeNumber(item.count),
        amount: safeNumber(item.amount),
    }));

    const statusTotal = statuses.reduce(
        (sum, item) => sum + item.count,
        0
    );

    const paidCount = safeNumber(summary.paidPaymentCount);
    const unpaidCount = safeNumber(summary.unpaidPaymentCount);
    const refundedCount = safeNumber(summary.refundedPaymentCount);

    return (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

            {/* ------------------------------------- */}
            {/* Revenue Overview */}
            {/* ------------------------------------- */}

            <SectionCard
                title="Revenue Analytics"
                description="Track your financial performance and monthly earnings"
                className="overflow-hidden xl:col-span-2"
            >
                {/* Revenue Header */}

                <div className="mt-2 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                    <div>
                        <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                            <div className="flex size-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                <Wallet className="size-4" />
                            </div>

                            Total Revenue
                        </div>

                        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                            {formatTaka(totalRevenue)}
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            Total collected revenue
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-emerald-700">
                        <TrendingUp className="size-4" />

                        <span className="text-xs font-semibold">
                            {activeMonths} Active Months
                        </span>
                    </div>
                </div>

                {/* Revenue Quick Stats */}

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">

                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                        <p className="text-xs font-medium text-slate-500">
                            Total Payments
                        </p>

                        <p className="mt-2 text-xl font-bold text-slate-900">
                            {formatNumber(paymentCount)}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                        <p className="text-xs font-medium text-slate-500">
                            Paid Payments
                        </p>

                        <p className="mt-2 text-xl font-bold text-emerald-600">
                            {formatNumber(paidCount)}
                        </p>
                    </div>

                    <div className="col-span-2 rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 sm:col-span-1">
                        <p className="text-xs font-medium text-blue-700">
                            Average Payment
                        </p>

                        <p className="mt-2 text-xl font-bold text-blue-700">
                            {formatTaka(summary.averagePaidPaymentAmount)}
                        </p>
                    </div>

                </div>

                {/* Chart Header */}

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                            Monthly Revenue
                        </h3>

                        <p className="mt-0.5 text-xs text-slate-500">
                            Revenue collected over the last 12 months
                        </p>
                    </div>

                    {averageMonthly > 0 && (
                        <div className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600">
                            Average:{" "}
                            <span className="font-semibold text-slate-900">
                                {formatTakaCompact(averageMonthly)}
                            </span>
                        </div>
                    )}
                </div>

                {/* Revenue Chart */}

                <div className="mt-4">
                    {hasRevenue ? (
                        <ChartContainer
                            config={revenueConfig}
                            className="aspect-auto h-64 w-full sm:h-72"
                        >
                            <AreaChart
                                data={monthly}
                                margin={{
                                    top: 12,
                                    right: 12,
                                    left: -8,
                                    bottom: 0,
                                }}
                            >
                                <defs>
                                    <linearGradient
                                        id="adminRevenueFill"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0%"
                                            stopColor="#2563eb"
                                            stopOpacity={0.22}
                                        />

                                        <stop
                                            offset="90%"
                                            stopColor="#2563eb"
                                            stopOpacity={0.01}
                                        />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid
                                    vertical={false}
                                    strokeDasharray="3 6"
                                    stroke="#e2e8f0"
                                />

                                <XAxis
                                    dataKey="short"
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={12}
                                    tick={AXIS_TICK}
                                    interval="preserveStartEnd"
                                />

                                <YAxis
                                    tickLine={false}
                                    axisLine={false}
                                    width={58}
                                    tick={AXIS_TICK}
                                    tickFormatter={(value: number) =>
                                        formatTakaCompact(value)
                                    }
                                />

                                {averageMonthly > 0 && (
                                    <ReferenceLine
                                        y={averageMonthly}
                                        stroke="#94a3b8"
                                        strokeDasharray="5 5"
                                        strokeOpacity={0.7}
                                    />
                                )}

                                <ChartTooltip
                                    cursor={{
                                        stroke: "#93c5fd",
                                        strokeWidth: 1,
                                        strokeDasharray: "4 4",
                                    }}
                                    content={<RevenueTooltip />}
                                />

                                <Area
                                    type="monotone"
                                    dataKey="amount"
                                    name="Revenue"
                                    stroke="#2563eb"
                                    strokeWidth={2.5}
                                    fill="url(#adminRevenueFill)"
                                    dot={false}
                                    activeDot={{
                                        r: 5,
                                        fill: "#ffffff",
                                        stroke: "#2563eb",
                                        strokeWidth: 2.5,
                                    }}
                                    animationDuration={800}
                                />
                            </AreaChart>
                        </ChartContainer>
                    ) : (
                        <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-sm text-slate-500">
                            No paid revenue recorded in the last 12 months.
                        </div>
                    )}
                </div>

            </SectionCard>

            {/* ------------------------------------- */}
            {/* Payment Status */}
            {/* ------------------------------------- */}

            <SectionCard
                title="Payment Overview"
                description="Summary of all payment transactions"
            >
                {/* Total Payment */}

                <div className="mt-2 rounded-xl bg-slate-900 p-5 text-white">
                    <div className="flex items-center justify-between">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-white/10">
                            <CreditCard className="size-5" />
                        </div>

                        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-slate-200">
                            All Transactions
                        </span>
                    </div>

                    <p className="mt-5 text-xs text-slate-300">
                        Total Transaction Amount
                    </p>

                    <h3 className="mt-1 text-2xl font-bold tracking-tight">
                        {formatTaka(totalRevenue)}
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                        {formatNumber(paymentCount)} transactions
                    </p>
                </div>

                {/* Payment Status List */}

                <div className="mt-6">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-slate-900">
                            Payment Breakdown
                        </h3>

                        <span className="text-xs text-slate-400">
                            {formatNumber(statusTotal)} Total
                        </span>
                    </div>

                    <div className="space-y-5">
                        {statuses.map((item) => {
                            const share =
                                statusTotal > 0
                                    ? (item.count / statusTotal) * 100
                                    : 0;

                            return (
                                <div key={item.status}>

                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <span
                                                className={cn(
                                                    "size-2.5 shrink-0 rounded-full",
                                                    item.style.dot
                                                )}
                                            />

                                            <span className="truncate text-sm font-medium text-slate-700">
                                                {item.style.label}
                                            </span>
                                        </div>

                                        <span className="text-sm font-semibold text-slate-900">
                                            {formatNumber(item.count)}
                                        </span>
                                    </div>

                                    {/* Progress */}

                                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className={cn(
                                                "h-full rounded-full transition-all duration-700",
                                                item.style.dot
                                            )}
                                            style={{
                                                width: `${share}%`,
                                            }}
                                        />
                                    </div>

                                    <div className="mt-2 flex items-center justify-between gap-2">
                                        <span className="text-[11px] text-slate-400">
                                            {formatPercent(share)}
                                        </span>

                                        <span className="text-xs font-semibold text-slate-700">
                                            {formatTaka(item.amount)}
                                        </span>
                                    </div>

                                </div>
                            );
                        })}

                        {statuses.length === 0 && (
                            <div className="py-10 text-center text-sm text-slate-500">
                                No payment data available.
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Summary */}

                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">

                    <div>
                        <p className="text-xs text-slate-500">
                            Unpaid
                        </p>

                        <p className="mt-1 text-lg font-bold text-amber-600">
                            {formatNumber(unpaidCount)}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-slate-500">
                            Refunded
                        </p>

                        <p className="mt-1 text-lg font-bold text-rose-600">
                            {formatNumber(refundedCount)}
                        </p>
                    </div>

                </div>

            </SectionCard>

        </div>
    );
};

export default RevenueAnalytics;
