"use client";

import ManagementTable from "@/components/shared/ManagementTable";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { RefreshCw, Video, ChevronRight } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import ChangeAppointmentStatusDialog from "./ChangeAppointmentStatusDialog";
import { doctorAppointmentColumns } from "./doctorAppointmentColumns";
import DoctorAppointmentDetailDialog from "./DoctorAppointmentDetailDialog";
import UpdateAppointmentVideoLinkDialog from "./UpdateAppoitmentVideoLinkDialog";

import {
  AppointmentStatus,
  IAppointment,
} from "../../../../../types/appintment.interface";

interface DoctorAppointmentsTableProps {
  appointments: IAppointment[];
}

export default function DoctorAppointmentsTable({
  appointments = [],
}: DoctorAppointmentsTableProps) {
  const router = useRouter();

  // View appointment state
  const [viewingAppointment, setViewingAppointment] =
    useState<IAppointment | null>(null);

  // Edit options state
  const [editingAppointment, setEditingAppointment] =
    useState<IAppointment | null>(null);

  // Change status state
  const [changingStatusAppointment, setChangingStatusAppointment] =
    useState<IAppointment | null>(null);

  // Update video link state
  const [
    updatingVideoLinkAppointment,
    setUpdatingVideoLinkAppointment,
  ] = useState<IAppointment | null>(null);

  // View appointment
  const handleView = (appointment: IAppointment) => {
    setViewingAppointment(appointment);
  };

  // Open edit options
  const handleEditClick = (appointment: IAppointment) => {
    if (appointment.status === AppointmentStatus.CANCELED) {
      toast.error("Cannot edit canceled appointments", {
        description:
          "Canceled appointments are final and cannot be modified.",
      });
      return;
    }

    setEditingAppointment(appointment);
  };

  // Change appointment status
  const handleStatusChange = (appointment: IAppointment) => {
    if (
      appointment.status === AppointmentStatus.COMPLETED &&
      !!appointment.prescription
    ) {
      toast.error("Cannot change status once prescription is provided", {
        description:
          "Appointment status is locked after prescription is created to maintain medical record integrity.",
      });
      return;
    }

    setEditingAppointment(null);
    setChangingStatusAppointment(appointment);
  };

  // Set or update video meeting link
  const handleVideoLinkUpdate = (appointment: IAppointment) => {
    if (appointment.status === AppointmentStatus.COMPLETED) {
      toast.error("Cannot update meeting link", {
        description:
          "Meeting links cannot be modified for completed appointments.",
      });
      return;
    }

    setEditingAppointment(null);
    setUpdatingVideoLinkAppointment(appointment);
  };

  return (
    <>
      {/* Appointment Management Table */}
      <ManagementTable
        data={appointments}
        columns={doctorAppointmentColumns}
        onView={handleView}
        onEdit={handleEditClick}
        getRowKey={(appointment) => appointment.id}
        emptyMessage="No appointments found"
      />

      {/* Edit Appointment Options Dialog */}
      {editingAppointment && (
        <Dialog
          open={!!editingAppointment}
          onOpenChange={(open) => {
            if (!open) {
              setEditingAppointment(null);
            }
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Appointment</DialogTitle>

              <DialogDescription>
                Select what you would like to update.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-2">
              {/* Change Status Option */}
              <button
                type="button"
                onClick={() =>
                  handleStatusChange(editingAppointment)
                }
                className="group flex w-full items-center gap-4 rounded-xl border bg-background p-4 text-left transition-all duration-200 hover:border-primary/50 hover:bg-primary/5"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <RefreshCw className="size-5 text-primary" />
                </div>

                <div className="flex-1 space-y-1">
                  <p className="text-sm font-semibold">
                    Change Status
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Update the current appointment status.
                  </p>
                </div>

                <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </button>

              {/* Set or Update Meeting Link Option */}
              <button
                type="button"
                onClick={() =>
                  handleVideoLinkUpdate(editingAppointment)
                }
                className="group flex w-full items-center gap-4 rounded-xl border bg-background p-4 text-left transition-all duration-200 hover:border-primary/50 hover:bg-primary/5"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Video className="size-5 text-primary" />
                </div>

                <div className="flex-1 space-y-1">
                  <p className="text-sm font-semibold">
                    {editingAppointment.videoCallingId
                      ? "Update Meeting Link"
                      : "Set Meeting Link"}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Manage the video consultation link.
                  </p>
                </div>

                <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingAppointment(null)}
              >
                Cancel
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* View Appointment Detail Dialog */}
      {viewingAppointment && (
        <DoctorAppointmentDetailDialog
          appointment={viewingAppointment}
          open={!!viewingAppointment}
          onClose={() => {
            setViewingAppointment(null);
            router.refresh();
          }}
        />
      )}

      {/* Change Appointment Status Dialog */}
      {changingStatusAppointment && (
        <ChangeAppointmentStatusDialog
          appointment={changingStatusAppointment}
          isOpen={!!changingStatusAppointment}
          onClose={() => {
            setChangingStatusAppointment(null);
            router.refresh();
          }}
        />
      )}

      {/* Update Appointment Video Link Dialog */}
      {updatingVideoLinkAppointment && (
        <UpdateAppointmentVideoLinkDialog
          appointment={updatingVideoLinkAppointment}
          isOpen={!!updatingVideoLinkAppointment}
          onClose={() => {
            setUpdatingVideoLinkAppointment(null);
          }}
          onSuccess={() => {
            setUpdatingVideoLinkAppointment(null);
            router.refresh();
          }}
        />
      )}
    </>
  );
}