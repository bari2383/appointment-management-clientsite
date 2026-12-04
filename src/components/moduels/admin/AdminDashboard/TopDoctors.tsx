import { CalendarDays, Star, Stethoscope } from "lucide-react";

import type { DashboardTopDoctor } from "./adminDashboard.types";
import { formatNumber, formatTaka, safeNumber } from "./adminDashboard.utils";
import { EmptyState, ProfileAvatar, SectionCard } from "./DashboardPrimitives";

const TopDoctors = ({ doctors }: { doctors?: DashboardTopDoctor[] | null }) => {
    const list = doctors ?? [];

    return (
        <SectionCard
            title="Top Doctors"
            description="Ranked by appointment count"
            action={{ label: "View all", href: "/admin/dashboard/doctors-management" }}
        >
            {list.length === 0 ? (
                <EmptyState
                    icon={Stethoscope}
                    title="No doctors to show"
                    description="Doctors will be ranked here once appointments are booked."
                />
            ) : (
                <ul className="space-y-3">
                    {list.map((doctor, index) => {
                        const rating = safeNumber(doctor.averageRating);
                        const experience = safeNumber(doctor.experience);

                        return (
                            <li
                                key={doctor.id}
                                className="flex items-center gap-3 rounded-lg border border-slate-100 p-3 transition-colors hover:border-blue-100 hover:bg-blue-50/30"
                            >
                                <span className="w-4 shrink-0 text-center text-xs font-semibold text-slate-400">
                                    {index + 1}
                                </span>

                                <ProfileAvatar name={doctor.name} photo={doctor.profilePhoto} className="size-11" />

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-slate-900">
                                        {doctor.name || "Unknown doctor"}
                                    </p>
                                    <p className="truncate text-xs text-slate-500">
                                        {doctor.designation || "—"}
                                        {experience > 0 ? ` · ${formatNumber(experience)} yrs exp.` : ""}
                                    </p>
                                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                                        <span className="inline-flex items-center gap-1">
                                            <Star className="size-3 fill-amber-400 text-amber-400" />
                                            <span className="font-medium text-slate-700">
                                                {rating > 0 ? rating.toFixed(1) : "N/A"}
                                            </span>
                                            ({formatNumber(doctor._count?.reviews)})
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <CalendarDays className="size-3" />
                                            {formatNumber(doctor._count?.appointments)} appts
                                        </span>
                                    </div>
                                </div>

                                <div className="shrink-0 text-right">
                                    <p className="text-sm font-semibold text-slate-900">
                                        {formatTaka(doctor.appointmentFee)}
                                    </p>
                                    <p className="text-[11px] text-slate-500">per visit</p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </SectionCard>
    );
};

export default TopDoctors;