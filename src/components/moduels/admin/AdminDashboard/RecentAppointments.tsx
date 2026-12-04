import { CalendarX2 } from "lucide-react";

import type { DashboardAppointment } from "./adminDashboard.types";
import {
    formatDashboardDate,
    formatDashboardTime,
    getAppointmentStatusStyle,
    getPaymentStatusStyle,
} from "./adminDashboard.utils";
import { EmptyState, ProfileAvatar, SectionCard, StatusPill } from "./DashboardPrimitives";

const PersonCell = ({
    name,
    photo,
    subtitle,
}: {
    name?: string | null;
    photo?: string | null;
    subtitle?: string | null;
}) => (
    <div className="flex min-w-0 items-center gap-3">
        <ProfileAvatar name={name} photo={photo} className="size-9" />
        <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900">{name || "Unknown"}</p>
            {subtitle ? <p className="truncate text-xs text-slate-500">{subtitle}</p> : null}
        </div>
    </div>
);

const RecentAppointments = ({
    appointments,
}: {
    appointments?: DashboardAppointment[] | null;
}) => {
    const rows = appointments ?? [];

    return (
        <SectionCard
            title="Recent Appointments"
            description="Latest bookings across the platform"
            // action={{ label: "View all", href: "/admin/dashboard/appointments-management" }}
            contentClassName="p-0"
        >
            {rows.length === 0 ? (
                <div className="p-5">
                    <EmptyState
                        icon={CalendarX2}
                        title="No appointments yet"
                        description="New bookings will appear here as soon as patients book."
                    />
                </div>
            ) : (
                <>
                    {/* Desktop / tablet table */}
                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-170 text-left">
                            <thead>
                                <tr className="border-y border-slate-100 bg-slate-50/70 text-[11px] font-medium uppercase tracking-wide text-slate-500">
                                    <th className="px-5 py-2.5">Patient</th>
                                    <th className="px-3 py-2.5">Doctor</th>
                                    <th className="px-3 py-2.5">Date</th>
                                    <th className="px-3 py-2.5">Time</th>
                                    <th className="px-3 py-2.5">Status</th>
                                    <th className="px-5 py-2.5">Payment</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {rows.map((item) => (
                                    <tr key={item.id} className="transition-colors hover:bg-slate-50/60">
                                        <td className="px-5 py-3">
                                            <PersonCell
                                                name={item.patient?.name}
                                                photo={item.patient?.profilePhoto}
                                            />
                                        </td>
                                        <td className="px-3 py-3">
                                            <PersonCell
                                                name={item.doctor?.name}
                                                photo={item.doctor?.profilePhoto}
                                                subtitle={item.doctor?.designation}
                                            />
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-3 text-sm text-slate-700">
                                            {formatDashboardDate(item.schedule?.startDateTime)}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-3 text-sm text-slate-700">
                                            {formatDashboardTime(item.schedule?.startDateTime)}
                                        </td>
                                        <td className="px-3 py-3">
                                            <StatusPill style={getAppointmentStatusStyle(item.status)} />
                                        </td>
                                        <td className="px-5 py-3">
                                            <StatusPill style={getPaymentStatusStyle(item.paymentStatus)} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile cards */}
                    <ul className="divide-y divide-slate-100 md:hidden">
                        {rows.map((item) => (
                            <li key={item.id} className="space-y-3 px-5 py-4">
                                <div className="flex items-start justify-between gap-3">
                                    <PersonCell
                                        name={item.patient?.name}
                                        photo={item.patient?.profilePhoto}
                                        subtitle="Patient"
                                    />
                                    <StatusPill style={getAppointmentStatusStyle(item.status)} />
                                </div>
                                <PersonCell
                                    name={item.doctor?.name}
                                    photo={item.doctor?.profilePhoto}
                                    subtitle={item.doctor?.designation}
                                />
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                                    <span>
                                        {formatDashboardDate(item.schedule?.startDateTime)} ·{" "}
                                        {formatDashboardTime(item.schedule?.startDateTime)}
                                    </span>
                                    <StatusPill style={getPaymentStatusStyle(item.paymentStatus)} />
                                </div>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </SectionCard>
    );
};

export default RecentAppointments;