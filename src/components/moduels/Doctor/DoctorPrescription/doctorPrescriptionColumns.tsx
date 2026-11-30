
"use client";

import { Column } from "@/components/shared/ManagementTable";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  Clock3,
  Mail,
  UserRound,
} from "lucide-react";
import { IPrescription } from "../../../../../types/prescription.interface";

export const doctorPrescriptionColumns: Column<IPrescription>[] = [
  {
    header: "Patient",
    accessor: (prescription: IPrescription) => (
      <div className="flex min-w-0 items-center gap-3 py-1.5">
        <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-teal-100 bg-linear-to-br from-teal-50 to-cyan-50 shadow-sm">
          <UserRound className="size-5 text-teal-700" strokeWidth={1.8} />
          <span className="absolute inset-x-2 bottom-0 h-px bg-teal-300/60" />
        </div>
        <div className="min-w-0 space-y-1">
          <p className="truncate text-[13px] font-bold tracking-tight text-slate-900">
            {prescription.patient?.name || "N/A"}
          </p>
          <div className="flex min-w-0 items-center gap-1.5">
            <Mail className="size-3 shrink-0 text-slate-400" strokeWidth={1.8} />
            <span className="max-w-48 truncate text-[11px] font-medium text-slate-500">
              {prescription.patient?.email || "N/A"}
            </span>
          </div>
        </div>
      </div>
    ),
  },
  {
    header: "Appointment Date",
    accessor: (prescription: IPrescription) =>
      prescription.appointment?.schedule?.startDateTime ? (
        <div className="inline-flex items-center gap-2.5 py-1">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
            <CalendarDays className="size-4" strokeWidth={1.8} />
          </div>
          <div className="space-y-0.5">
            <p className="whitespace-nowrap text-[13px] font-semibold text-slate-800">
              {format(
                new Date(prescription.appointment.schedule.startDateTime),
                "MMM d, yyyy"
              )}
            </p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Consultation
            </p>
          </div>
        </div>
      ) : (
        <span className="text-xs text-slate-400">N/A</span>
      ),
  },
  {
    header: "Follow-up Date",
    accessor: (prescription: IPrescription) =>
      prescription.followUpDate ? (
        <Badge
          variant="outline"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-teal-200 bg-teal-50/80 px-3 py-2 text-xs font-semibold text-teal-800 shadow-none transition-colors duration-200 hover:border-teal-300 hover:bg-teal-100/70"
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-white text-teal-700 shadow-sm">
            <CalendarCheck2 className="size-3.5" strokeWidth={1.9} />
          </span>
          <span className="tabular-nums">
            {format(new Date(prescription.followUpDate), "PPP")}
          </span>
        </Badge>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-400">
          <CalendarClock className="size-3.5" strokeWidth={1.8} />
          Not Scheduled
        </span>
      ),
  },
  {
    header: "Created At",
    accessor: (prescription: IPrescription) => (
      <div className="inline-flex items-center gap-2.5 py-1">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm">
          <Clock3 className="size-4" strokeWidth={1.8} />
        </div>
        <div className="space-y-0.5">
          <p className="whitespace-nowrap text-[13px] font-semibold tabular-nums text-slate-800">
            {format(new Date(prescription.createdAt), "MMM d, yyyy")}
          </p>
          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Date Created
          </p>
        </div>
      </div>
    ),
    sortKey: "createdAt",
  },
];
