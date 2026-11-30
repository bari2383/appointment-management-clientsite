
"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Activity,
  ArrowDown,
  CalendarClock,
  Check,
  CircleCheck,
  CircleX,
  Clock3,
  Info,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { changeAppointmentStatus } from "@/services/Appointment/appointmentManagement";
import { AppointmentStatus, IAppointment } from "../../../../../types/appintment.interface";

interface ChangeStatusDialogProps {
  appointment: IAppointment;
  isOpen: boolean;
  onClose: () => void;
}

export default function ChangeAppointmentStatusDialog({
  appointment,
  isOpen,
  onClose,
}: ChangeStatusDialogProps) {
  const [newStatus, setNewStatus] = useState<AppointmentStatus>(
    appointment.status
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const statusOptions = [
    { value: AppointmentStatus.SCHEDULE, label: "SCHEDULE" },
    { value: AppointmentStatus.INPROGRESS, label: "INPROGRESS" },
    { value: AppointmentStatus.COMPLETED, label: "COMPLETED" },
    { value: AppointmentStatus.CANCELED, label: "CANCELED" },
  ];

  const getStatusStyle = (status: AppointmentStatus) => {
    switch (status) {
      case AppointmentStatus.SCHEDULE:
        return {
          card: "border-sky-100 bg-sky-50/60",
          icon: "bg-sky-100 text-sky-700",
          text: "text-sky-700",
          badge: "border-sky-200 bg-sky-50 text-sky-700",
          Icon: Clock3,
        };
      case AppointmentStatus.INPROGRESS:
        return {
          card: "border-amber-100 bg-amber-50/60",
          icon: "bg-amber-100 text-amber-700",
          text: "text-amber-700",
          badge: "border-amber-200 bg-amber-50 text-amber-700",
          Icon: Activity,
        };
      case AppointmentStatus.COMPLETED:
        return {
          card: "border-emerald-100 bg-emerald-50/60",
          icon: "bg-emerald-100 text-emerald-700",
          text: "text-emerald-700",
          badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
          Icon: CircleCheck,
        };
      case AppointmentStatus.CANCELED:
        return {
          card: "border-rose-100 bg-rose-50/60",
          icon: "bg-rose-100 text-rose-700",
          text: "text-rose-700",
          badge: "border-rose-200 bg-rose-50 text-rose-700",
          Icon: CircleX,
        };
      default:
        return {
          card: "border-slate-200 bg-slate-50",
          icon: "bg-slate-100 text-slate-600",
          text: "text-slate-600",
          badge: "border-slate-200 bg-slate-50 text-slate-600",
          Icon: Info,
        };
    }
  };

  const currentStatusStyle = getStatusStyle(appointment.status);
  const newStatusStyle = getStatusStyle(newStatus);
  const CurrentStatusIcon = currentStatusStyle.Icon;
  const NewStatusIcon = newStatusStyle.Icon;

  const handleSubmit = async () => {
    if (newStatus === appointment.status) {
      toast.info("No changes made");
      onClose();
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await changeAppointmentStatus(appointment.id, newStatus);

      if (result.success) {
        toast.success("Appointment status updated successfully");

        if (
          newStatus === AppointmentStatus.COMPLETED &&
          !appointment.prescription
        ) {
          setTimeout(() => {
            toast.info(
              "Don't forget to provide a prescription for this patient",
              { duration: 5000 }
            );
          }, 1000);
        }

        onClose();
      } else {
        toast.error(result.message || "Failed to update status");
      }
    } catch (error) {
      toast.error("An error occurred while updating status");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && handleClose()}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-[24px] border border-slate-200 bg-white p-0 shadow-[0_32px_100px_-30px_rgba(15,23,42,0.4)] sm:max-w-[500px] [&>button]:right-5 [&>button]:top-5 [&>button]:text-white [&>button]:opacity-70 [&>button]:hover:opacity-100">

        <DialogHeader className="relative isolate overflow-hidden bg-[#101C30] px-6 pb-7 pt-7 text-left sm:px-7">
          <div className="pointer-events-none absolute -right-14 -top-24 size-56 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-5 -top-14 size-40 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-16 size-40 rounded-full bg-teal-500/10 blur-3xl" />

          <div className="relative flex items-start gap-4 pr-5">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white shadow-lg shadow-black/10">
              <CalendarClock className="size-6" strokeWidth={1.7} />
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/20 bg-teal-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-teal-300">
                <span className="size-1.5 rounded-full bg-teal-400" />
                Appointment Management
              </span>

              <DialogTitle className="text-[19px] font-bold leading-tight tracking-tight text-white sm:text-xl">
                Change Appointment Status
              </DialogTitle>

              <DialogDescription className="text-xs leading-relaxed text-slate-300">
                Update the status for{" "}
                <span className="font-semibold text-white">
                  {appointment.patient?.name}
                </span>
                &apos;s appointment.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5 bg-[#FAFBFC] px-5 py-6 sm:px-7">

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_3px_14px_-9px_rgba(15,23,42,0.16)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <Label className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                Current Status
              </Label>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <span className="size-1.5 rounded-full bg-slate-400" />
                Active Record
              </span>
            </div>

            <div className="flex items-center gap-3.5 p-4">
              <div className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${currentStatusStyle.icon}`}>
                <CurrentStatusIcon className="size-5" strokeWidth={1.8} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="mb-1 text-xs font-medium text-slate-400">
                  Existing appointment status
                </p>
                <p className="text-sm font-bold tracking-tight text-slate-900">
                  {statusOptions.find(
                    (option) => option.value === appointment.status
                  )?.label}
                </p>
              </div>

              <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold ${currentStatusStyle.badge}`}>
                Current
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-200" />
            <div className="flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm">
              <ArrowDown className="size-4" strokeWidth={1.8} />
            </div>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-200" />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="status"
                className="text-[13px] font-bold text-slate-800"
              >
                New Appointment Status
                <span className="ml-1 text-rose-500">*</span>
              </Label>
              <span className="text-[11px] font-medium text-slate-400">
                Required
              </span>
            </div>

            <Select
              value={newStatus}
              onValueChange={(value) =>
                setNewStatus(value as AppointmentStatus)
              }
              disabled={isSubmitting}
            >
              <SelectTrigger
                id="status"
                className="h-12! w-full rounded-xl border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-800 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.12)] transition-all hover:border-teal-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              >
                <SelectValue placeholder="Select appointment status" />
              </SelectTrigger>

              <SelectContent className="rounded-xl border-slate-200 bg-white p-1.5 shadow-xl">
                {statusOptions.map((option) => {
                  const style = getStatusStyle(option.value);
                  const StatusIcon = style.Icon;

                  return (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      className="my-0.5 cursor-pointer rounded-lg py-3 pl-3 text-[13px] font-medium text-slate-700 focus:bg-slate-100 focus:text-slate-900"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`flex size-7 items-center justify-center rounded-lg ${style.icon}`}>
                          <StatusIcon className="size-3.5" />
                        </div>
                        <span>{option.label}</span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            <p className="text-[11px] leading-relaxed text-slate-500">
              Select the new status for this appointment.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_3px_14px_-9px_rgba(15,23,42,0.16)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                Status Preview
              </p>
              <span className="text-[10px] font-medium text-slate-400">
                After updating
              </span>
            </div>

            <div className="p-3">
              <div className={`flex items-center gap-3 rounded-xl border p-3.5 transition-colors duration-300 ${newStatusStyle.card}`}>
                <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${newStatusStyle.icon}`}>
                  <NewStatusIcon className="size-5" strokeWidth={1.8} />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <p className={`text-[13px] font-bold ${newStatusStyle.text}`}>
                    Mark as{" "}
                    {statusOptions.find(
                      (option) => option.value === newStatus
                    )?.label}
                  </p>
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    The new status will be reflected in the appointment records.
                  </p>
                </div>

                <div className="flex size-7 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/80 shadow-sm">
                  <Check className={`size-3.5 ${newStatusStyle.text}`} strokeWidth={2.5} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-100/60 px-3.5 py-3">
            <Info className="mt-0.5 size-4 shrink-0 text-slate-500" />
            <p className="text-[11px] leading-relaxed text-slate-500">
              Make sure you have selected the correct status before confirming the change.
            </p>
          </div>
        </div>

        <DialogFooter className="flex flex-col-reverse gap-2.5 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl border-slate-200 bg-white px-5 text-[13px] font-semibold text-slate-600 shadow-none transition-colors hover:bg-slate-50 hover:text-slate-900 sm:w-auto"
          >
            Cancel
          </Button>

          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="h-11 w-full min-w-40 rounded-xl border-0 bg-[#0F766E] px-5 text-[13px] font-semibold text-white shadow-[0_5px_16px_-6px_rgba(15,118,110,0.45)] transition-all duration-200 hover:bg-[#115E59] hover:shadow-[0_8px_20px_-8px_rgba(15,118,110,0.5)] active:scale-[0.98] disabled:opacity-60 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Check className="size-4" strokeWidth={2.2} />
                Confirm Change
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
