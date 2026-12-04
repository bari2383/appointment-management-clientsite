import Link from "next/link";
import { CalendarDays } from "lucide-react";

import { formatLongDate } from "./adminDashboard.utils";

interface DashboardHeaderProps {
    adminName?: string;
}

const DashboardHeader = ({ adminName }: DashboardHeaderProps) => {
    // The page is rendered per request (layout is force-dynamic), so this is always fresh.
    const today = formatLongDate(new Date());

    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <CalendarDays className="size-3.5" />
                    {today}
                </p>

                <h1 className="mt-1.5 truncate text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
                    Welcome back{adminName ? `, ${adminName}` : ""}
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Here&apos;s what&apos;s happening across your healthcare platform.
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <Link
                    href="/admin/dashboard/appointments-management"
                    className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
                >
                    Appointments
                </Link>
                <Link
                    href="/admin/dashboard/doctors-management"
                    className="inline-flex h-9 items-center rounded-lg bg-blue-600 px-3.5 text-sm font-medium text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
                >
                    Manage Doctors
                </Link>
            </div>
        </div>
    );
};

export default DashboardHeader;