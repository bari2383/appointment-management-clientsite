import { CalendarClock, Clock3, Stethoscope } from "lucide-react";

import type { DashboardAppointment } from "./adminDashboard.types";
import {
    formatDashboardDate,
    formatTaka,
    formatTimeRange,
    getAppointmentStatusStyle,
    getPaymentStatusStyle,
} from "./adminDashboard.utils";
import { EmptyState, ProfileAvatar, SectionCard, StatusPill } from "./DashboardPrimitives";

const NextAppointmentCard = ({
    appointment,
}: {
    appointment?: DashboardAppointment | null;
}) => (
    <SectionCard title="Next Appointment" description="Closest upcoming booking">
        {!appointment ? (
            <EmptyState
                icon={CalendarClock}
                title="No upcoming appointments"
                description="The next scheduled appointment will show up here."
            />
        ) : (
            <div className="space-y-4">
                <div className="rounded-lg bg-blue-50/70 p-4 ring-1 ring-blue-100">
                    <div className="flex items-center gap-2 text-blue-700">
                        <Clock3 className="size-4" />
                        <span className="text-sm font-semibold">
                            {formatDashboardDate(appointment.schedule?.startDateTime)}
                        </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                        {formatTimeRange(
                            appointment.schedule?.startDateTime,
                            appointment.schedule?.endDateTime
                        )}
                    </p>
                </div>

                <div className="space-y-3">
                    <div className="flex items-center gap-3">
                        <ProfileAvatar
                            name={appointment.patient?.name}
                            photo={appointment.patient?.profilePhoto}
                            className="size-10"
                        />
                        <div className="min-w-0">
                            <p className="text-[11px] text-slate-500">Patient</p>
                            <p className="truncate text-sm font-medium text-slate-900">
                                {appointment.patient?.name || "Unknown"}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <ProfileAvatar
                            name={appointment.doctor?.name}
                            photo={appointment.doctor?.profilePhoto}
                            className="size-10"
                        />
                        <div className="min-w-0">
                            <p className="text-[11px] text-slate-500">Doctor</p>
                            <p className="truncate text-sm font-medium text-slate-900">
                                {appointment.doctor?.name || "Unknown"}
                            </p>
                            <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                                <Stethoscope className="size-3 shrink-0" />
                                {appointment.doctor?.designation || "—"}
                                {appointment.doctor?.appointmentFee != null
                                    ? ` · ${formatTaka(appointment.doctor.appointmentFee)}`
                                    : ""}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                    <StatusPill style={getAppointmentStatusStyle(appointment.status)} />
                    <StatusPill style={getPaymentStatusStyle(appointment.paymentStatus)} />
                </div>
            </div>
        )}
    </SectionCard>
);

export default NextAppointmentCard;