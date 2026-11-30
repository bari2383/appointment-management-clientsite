
import { Column } from "@/components/shared/ManagementTable";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  CalendarDays,
  Check,
  Clock3,
  CreditCard,
  FileCheck2,
  FileClock,
  Mail,
  UserRound,
} from "lucide-react";
import { AppointmentStatus, IAppointment } from "../../../../../types/appintment.interface";
import AppointmentCountdown from "../../patient/patientAppointment/AppointmentCountdown";
import JoinCallButton from "../../patient/patientAppointment/JoinCallButton";

interface StatusConfig {
  label: string;
  className: string;
  dotClassName: string;
}

const statusConfig: Record<string, StatusConfig> = {
  SCHEDULE: {
    label: "Schedule",
    className: "border-blue-200 bg-blue-50 text-blue-700",
    dotClassName: "bg-blue-500",
  },
  INPROGRESS: {
    label: "In Progress",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    dotClassName: "bg-amber-500",
  },
  COMPLETED: {
    label: "Completed",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dotClassName: "bg-emerald-500",
  },
  CANCELED: {
    label: "Canceled",
    className: "border-rose-200 bg-rose-50 text-rose-700",
    dotClassName: "bg-rose-500",
  },
};

const normalizeStatus = (value: unknown): string =>
  String(value ?? "")
    .trim()
    .replace(/[\s_-]/g, "")
    .toUpperCase()
    .replace(/^CANCELLED$/, "CANCELED");

export const doctorAppointmentColumns: Column<IAppointment>[] = [
  {
    header: "Patient",
    accessor: (appointment) => (
      <div className="flex min-w-0 items-center gap-3 py-1">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-600">
          <UserRound className="size-4.5" strokeWidth={1.8} />
        </div>
        <div className="min-w-0 space-y-1">
          <p className="truncate text-[13px] font-semibold tracking-tight text-slate-900">
            {appointment.patient?.name || "N/A"}
          </p>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Mail className="size-3 shrink-0 text-slate-400" />
            <span className="max-w-48 truncate">
              {appointment.patient?.email || ""}
            </span>
          </div>
        </div>
      </div>
    ),
  },
  {
    header: "Date & Time",
    accessor: (appointment) => {
      if (!appointment.schedule?.startDateTime) return "N/A";

      return (
        <div className="space-y-2.5 py-1">
          <div className="flex items-start gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <CalendarDays className="size-4" strokeWidth={1.8} />
            </div>
            <div className="min-w-0">
              <p className="whitespace-nowrap text-[13px] font-semibold text-slate-900">
                {format(
                  new Date(appointment.schedule.startDateTime),
                  "MMM d, yyyy"
                )}
              </p>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <Clock3 className="size-3 shrink-0 text-slate-400" />
                <span className="whitespace-nowrap font-medium tabular-nums">
                  {format(new Date(appointment.schedule.startDateTime), "h:mm a")} -{" "}
                  {format(new Date(appointment.schedule.endDateTime), "h:mm a")}
                </span>
              </div>
            </div>
          </div>
          {appointment.status === AppointmentStatus.SCHEDULE &&
            appointment.schedule.startDateTime && (
              <div className="pl-0.5">
                <AppointmentCountdown
                  appointmentDateTime={appointment.schedule.startDateTime}
                  className="text-xs shadow-none"
                />
              </div>
            )}
        </div>
      );
    },
    sortKey: "schedule.startDateTime",
  },
  {
    header: "Status",
    accessor: (appointment) => {
      const status = normalizeStatus(appointment.status);
      const config = statusConfig[status] ?? {
        label: String(appointment.status ?? "Unknown"),
        className: "border-slate-200 bg-slate-50 text-slate-600",
        dotClassName: "bg-slate-400",
      };

      return (
        <Badge
          variant="outline"
          className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-semibold shadow-none transition-colors ${config.className}`}
        >
          <span className={`size-1.5 shrink-0 rounded-full ${config.dotClassName}`} />
          {config.label}
        </Badge>
      );
    },
  },
  {
    header: "Payment",
    accessor: (appointment) => {
      const isPaid = normalizeStatus(appointment.paymentStatus) === "PAID";

      return (
        <Badge
          variant="outline"
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-semibold shadow-none ${isPaid
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
            }`}
        >
          {isPaid ? (
            <Check className="size-3" strokeWidth={2.5} />
          ) : (
            <CreditCard className="size-3" strokeWidth={2} />
          )}
          {isPaid ? "Paid" : "Unpaid"}
        </Badge>
      );
    },
  },
  {
    header: "Video Call",
    accessor: (appointment) => {
      const schedule = appointment.schedule;

      if (!schedule?.startDateTime || !schedule?.endDateTime) {
        return <span className="text-slate-400">—</span>;
      }

      const status = normalizeStatus(appointment.status);
      const paymentStatus = normalizeStatus(appointment.paymentStatus);
      const isActive = status === "SCHEDULE" || status === "INPROGRESS";
      const isPaid = paymentStatus === "PAID";

      return (
        <JoinCallButton
          appointmentId={appointment.id}
          startDateTime={schedule.startDateTime}
          endDateTime={schedule.endDateTime}
          disabled={!isActive || !isPaid}
          className="h-9 whitespace-nowrap rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-slate-800 hover:shadow-md disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none"
        />
      );
    },
  },
  {
    header: "Prescription",
    accessor: (appointment) => {
      if (appointment.prescription) {
        return (
          <Badge
            variant="outline"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 shadow-none"
          >
            <FileCheck2 className="size-3.5" strokeWidth={1.8} />
            Provided
          </Badge>
        );
      }

      if (normalizeStatus(appointment.status) === "COMPLETED") {
        return (
          <Badge
            variant="outline"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-amber-700 shadow-none"
          >
            <FileClock className="size-3.5" strokeWidth={1.8} />
            Pending
          </Badge>
        );
      }

      return <span className="text-slate-400">—</span>;
    },
  },
];
