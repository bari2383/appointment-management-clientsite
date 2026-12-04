import { AlertTriangle } from "lucide-react";

import AppointmentAnalytics from "@/components/moduels/admin/AdminDashboard/AppointmentAnalytics";
import DashboardHeader from "@/components/moduels/admin/AdminDashboard/DashboardHeader";
import NextAppointmentCard from "@/components/moduels/admin/AdminDashboard/NextAppointmentCard";
import RecentAppointments from "@/components/moduels/admin/AdminDashboard/RecentAppointments";
import RevenueAnalytics from "@/components/moduels/admin/AdminDashboard/RevenueAnalytics";
import StatCards from "@/components/moduels/admin/AdminDashboard/StatCards";
import TopDoctors from "@/components/moduels/admin/AdminDashboard/TopDoctors";
import type { AdminDashboardData } from "@/components/moduels/admin/AdminDashboard/adminDashboard.types";
import RefreshButton from "@/components/shared/RefreshButton";
import { getUserInfo } from "@/services/auth/getUserInfo";
import { getDashboardMetaData } from "@/services/meta/metaManagement";

const AdminDashboardPage = async () => {
    const [result, userInfo] = await Promise.all([
        getDashboardMetaData(),
        getUserInfo(),
    ]);

    const data: AdminDashboardData | undefined = result?.success ? result.data : undefined;

    const adminName: string | undefined =
        userInfo?.admin?.name || userInfo?.name || undefined;

    if (!data) {
        return (
            <div className="mx-auto flex max-w-md flex-col items-center rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
                <div className="mb-4 flex size-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                    <AlertTriangle className="size-5" />
                </div>
                <h1 className="text-base font-semibold text-slate-900">
                    Couldn&apos;t load dashboard data
                </h1>
                <p className="mt-1.5 text-sm text-slate-500">
                    {result?.message || "Something went wrong while fetching the dashboard metadata."}
                </p>
                <div className="mt-5">
                    <RefreshButton variant="outline" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-w-0 space-y-6">
            <DashboardHeader adminName={adminName} />

            <StatCards data={data} />

            <AppointmentAnalytics data={data} />

            <RevenueAnalytics data={data} />

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                <div className="min-w-0 xl:col-span-2">
                    <RecentAppointments appointments={data.recentAppointments} />
                </div>
                <div className="min-w-0 space-y-4">
                    <NextAppointmentCard appointment={data.nextAppointment} />
                </div>
            </div>

            <TopDoctors doctors={data.topDoctors} />
        </div>
    );
};

export default AdminDashboardPage;