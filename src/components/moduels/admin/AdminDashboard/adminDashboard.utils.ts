// Pure helpers for the Admin Dashboard.
// Date/number formatting uses fixed locale + timezone so the server render and the
// browser render always produce the same text (no hydration mismatch).

const DASHBOARD_TIME_ZONE = "Asia/Dhaka";

export const safeNumber = (value: unknown, fallback = 0): number =>
    typeof value === "number" && Number.isFinite(value) ? value : fallback;

export const formatNumber = (value: unknown): string =>
    new Intl.NumberFormat("en-US").format(safeNumber(value));

/** ৳10,200 or ৳1,020.5 */
export const formatTaka = (value: unknown): string =>
    `৳${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(
        safeNumber(value)
    )}`;

/** ৳5.6K — for chart axes and tight spaces */
export const formatTakaCompact = (value: unknown): string =>
    `৳${new Intl.NumberFormat("en-US", {
        notation: "compact",
        maximumFractionDigits: 1,
    }).format(safeNumber(value))}`;

export const formatPercent = (value: unknown): string =>
    `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(
        safeNumber(value)
    )}%`;

const parseDate = (value?: string | null): Date | null => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

/** Dec 7, 2026 */
export const formatDashboardDate = (value?: string | null): string => {
    const date = parseDate(value);
    if (!date) return "—";
    return new Intl.DateTimeFormat("en-US", {
        timeZone: DASHBOARD_TIME_ZONE,
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(date);
};

/** 6:20 PM */
export const formatDashboardTime = (value?: string | null): string => {
    const date = parseDate(value);
    if (!date) return "—";
    return new Intl.DateTimeFormat("en-US", {
        timeZone: DASHBOARD_TIME_ZONE,
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }).format(date);
};

/** Friday, December 4, 2026 */
export const formatLongDate = (date: Date): string =>
    new Intl.DateTimeFormat("en-US", {
        timeZone: DASHBOARD_TIME_ZONE,
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    }).format(date);

export const formatTimeRange = (
    start?: string | null,
    end?: string | null
): string => {
    const from = formatDashboardTime(start);
    const to = formatDashboardTime(end);
    if (from === "—") return "—";
    return to === "—" ? from : `${from} – ${to}`;
};

export const getInitialsSafe = (name?: string | null): string => {
    const parts = (name ?? "")
        .replace(/^dr\.?\s+/i, "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    if (parts.length === 0) return "?";
    return parts
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase();
};

// ---------------------------------------------------------------------------
// Status configs
// ---------------------------------------------------------------------------

export interface StatusStyle {
    label: string;
    badge: string; // border + bg + text classes
    dot: string; // dot / bar background class
    color: string; // hex colour for charts
}

const APPOINTMENT_STATUS: Record<string, StatusStyle> = {
    SCHEDULE: {
        label: "Scheduled",
        badge: "border-blue-200 bg-blue-50 text-blue-700",
        dot: "bg-blue-500",
        color: "#2563eb",
    },
    INPROGRESS: {
        label: "In Progress",
        badge: "border-amber-200 bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
        color: "#f59e0b",
    },
    COMPLETED: {
        label: "Completed",
        badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
        dot: "bg-emerald-500",
        color: "#10b981",
    },
    CANCELLED: {
        label: "Cancelled",
        badge: "border-rose-200 bg-rose-50 text-rose-700",
        dot: "bg-rose-500",
        color: "#f43f5e",
    },
};

const PAYMENT_STATUS: Record<string, StatusStyle> = {
    PAID: {
        label: "Paid",
        badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
        dot: "bg-emerald-500",
        color: "#10b981",
    },
    UNPAID: {
        label: "Unpaid",
        badge: "border-amber-200 bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
        color: "#f59e0b",
    },
    REFUNDED: {
        label: "Refunded",
        badge: "border-slate-200 bg-slate-100 text-slate-700",
        dot: "bg-slate-400",
        color: "#94a3b8",
    },
};

const FALLBACK_STYLE: StatusStyle = {
    label: "Unknown",
    badge: "border-slate-200 bg-slate-50 text-slate-600",
    dot: "bg-slate-400",
    color: "#94a3b8",
};

const normalizeKey = (value?: string | null): string =>
    String(value ?? "")
        .trim()
        .replace(/[\s_-]/g, "")
        .toUpperCase();

export const getAppointmentStatusStyle = (status?: string | null): StatusStyle => {
    const key = normalizeKey(status);
    // backend enum is CANCELLED; tolerate the US spelling too
    const resolved = key === "CANCELED" ? "CANCELLED" : key;
    return APPOINTMENT_STATUS[resolved] ?? {
        ...FALLBACK_STYLE,
        label: status ? String(status) : FALLBACK_STYLE.label,
    };
};

export const getPaymentStatusStyle = (status?: string | null): StatusStyle => {
    const key = normalizeKey(status);
    return PAYMENT_STATUS[key] ?? {
        ...FALLBACK_STYLE,
        label: status ? String(status) : FALLBACK_STYLE.label,
    };
};