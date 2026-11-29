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

import { AlertCircle, ArrowDown, CalendarClock, Check, CircleCheck, CircleX, Clock, Info, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppointmentStatus, IAppointment } from "../../../../../types/appintment.interface";
import { changeAppointmentStatus } from "@/services/Appointment/appointmentManagement";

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
    { value: AppointmentStatus.SCHEDULED, label: "SCHEDULED" },
    { value: AppointmentStatus.INPROGRESS, label: "INPROGRESS" },
    { value: AppointmentStatus.COMPLETED, label: "COMPLETED" },
    { value: AppointmentStatus.CANCELED, label: "CANCELED" },
  ];

  const getStatusStyle = (status: AppointmentStatus) => {
    switch (status) {
      case AppointmentStatus.SCHEDULED:
        return {
          card: "border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/30",
          icon: "bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400",
          text: "text-blue-700 dark:text-blue-400",
          badge: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400",
          Icon: Clock,
        };

      case AppointmentStatus.COMPLETED:
        return {
          card: "border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30",
          icon: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400",
          text: "text-emerald-700 dark:text-emerald-400",
          badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400",
          Icon: CircleCheck,
        };

      case AppointmentStatus.CANCELED:
        return {
          card: "border-rose-200 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/30",
          icon: "bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-400",
          text: "text-rose-700 dark:text-rose-400",
          badge: "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-400",
          Icon: CircleX,
        };

      default:
        return {
          card: "border-border bg-muted/30",
          icon: "bg-muted text-muted-foreground",
          text: "text-muted-foreground",
          badge: "bg-muted text-muted-foreground",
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

        // Show prescription reminder if completed
        if (
          newStatus === AppointmentStatus.COMPLETED &&
          !appointment.prescription
        ) {
          setTimeout(() => {
            toast.info(
              "Don't forget to provide a prescription for this patient",
              {
                duration: 5000,
              }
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
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl border-border/60 p-0 shadow-2xl">

        {/* Header */}
        <DialogHeader className="relative overflow-hidden border-b border-blue-100 bg-linear-to-br from-blue-50 via-indigo-50 to-violet-100 px-6 pb-6 pt-6 dark:border-indigo-900/50 dark:from-blue-950/60 dark:via-indigo-950/60 dark:to-violet-950/60">

          {/* Decorative Background */}
          <div className="pointer-events-none absolute -right-10 -top-16 size-44 rounded-full bg-violet-300/20 blur-2xl" />

          <div className="pointer-events-none absolute -bottom-16 -left-10 size-36 rounded-full bg-blue-300/30 blur-2xl" />

          <div className="relative flex items-start gap-4 pr-3">

            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/25">
              <CalendarClock className="size-6" />
            </div>

            <div className="space-y-1.5 text-left">

              <DialogTitle className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Change Appointment Status
              </DialogTitle>

              <DialogDescription className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Update the status for{" "}
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {appointment.patient?.name}
                </span>
                &apos;s appointment.
              </DialogDescription>

            </div>
          </div>
        </DialogHeader>

        {/* Dialog Body */}
        <div className="space-y-5 px-6 py-6">

          {/* Current Status Card */}
          <div
            className={`rounded-xl border p-4 transition-colors ${currentStatusStyle.card}`}
          >
            <div className="flex items-center gap-3">

              <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${currentStatusStyle.icon}`}
              >
                <CurrentStatusIcon className="size-5" />
              </div>

              <div className="flex-1 space-y-1">

                <Label className="text-xs font-medium text-muted-foreground">
                  Current Status
                </Label>

                <p className={`text-sm font-bold ${currentStatusStyle.text}`}>
                  {
                    statusOptions.find(
                      (opt) => opt.value === appointment.status
                    )?.label
                  }
                </p>

              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${currentStatusStyle.badge}`}
              >
                <span className="size-1.5 rounded-full bg-current" />
                Current
              </span>

            </div>
          </div>

          {/* Transition Indicator */}
          <div className="relative flex items-center justify-center">

            <div className="absolute inset-x-0 h-px bg-linear-to-r from-transparent via-indigo-300 to-transparent dark:via-indigo-800" />

            <div className="relative flex size-9 items-center justify-center rounded-full border border-indigo-200 bg-indigo-50 shadow-sm dark:border-indigo-800 dark:bg-indigo-950">

              <ArrowDown className="size-4 text-indigo-500 dark:text-indigo-400" />

            </div>
          </div>

          {/* New Status Field */}
          <div className="space-y-2.5">

            <Label
              htmlFor="status"
              className="text-sm font-semibold"
            >
              New Status
              <span className="text-rose-500">*</span>
            </Label>

            <Select
              value={newStatus}
              onValueChange={(value) =>
                setNewStatus(value as AppointmentStatus)
              }
              disabled={isSubmitting}
            >
              <SelectTrigger
                id="status"
                className="h-12! w-full rounded-xl border-border bg-background px-4 shadow-sm transition-all hover:border-indigo-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              >
                <SelectValue placeholder="Select appointment status" />
              </SelectTrigger>

              <SelectContent className="rounded-xl p-1.5">

                {statusOptions.map((option) => {
                  const style = getStatusStyle(
                    option.value as AppointmentStatus
                  );

                  const StatusIcon = style.Icon;

                  return (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                      className="cursor-pointer rounded-lg py-3 focus:bg-muted"
                    >
                      <div className="flex items-center gap-2.5">

                        <StatusIcon
                          className={`size-4 ${style.text}`}
                        />

                        <span>{option.label}</span>

                      </div>
                    </SelectItem>
                  );
                })}

              </SelectContent>
            </Select>

            <p className="text-xs text-muted-foreground">
              Select the new status for this appointment.
            </p>
          </div>

          {/* Selected Status Preview */}
          <div
            className={`rounded-xl border p-3.5 transition-all duration-300 ${newStatusStyle.card}`}
          >
            <div className="flex items-center gap-3">

              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${newStatusStyle.icon}`}
              >
                <NewStatusIcon className="size-5" />
              </div>

              <div className="space-y-1">

                <p className={`text-xs font-bold ${newStatusStyle.text}`}>
                  Mark as{" "}
                  {
                    statusOptions.find(
                      (option) => option.value === newStatus
                    )?.label
                  }
                </p>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  The new status will be reflected in the
                  appointment records.
                </p>

              </div>
            </div>
          </div>

        </div>

        {/* Dialog Footer */}
        <DialogFooter className="gap-2.5 border-t bg-slate-50/80 px-6 py-4 dark:bg-slate-900/40">

          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
            className="h-11 rounded-xl border-border bg-background px-5 font-medium transition-all hover:bg-muted"
          >
            Cancel
          </Button>

          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="h-11 min-w-40 rounded-xl border-0 bg-linear-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 hover:shadow-indigo-500/30 active:scale-[0.97]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Check className="size-4" />
                Confirm Change
              </>
            )}
          </Button>

        </DialogFooter>

      </DialogContent>
    </Dialog>
  );
}