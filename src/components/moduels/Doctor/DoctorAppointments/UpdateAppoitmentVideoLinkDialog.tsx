"use client";

import { useState, useTransition } from "react";
import { Link2, Loader2, Video, Check } from "lucide-react";
import { toast } from "sonner";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { IAppointment } from "../../../../../types/appintment.interface";
import { updateAppointmentVideoLink } from "@/services/Appointment/appointmentManagement";

interface UpdateAppointmentVideoLinkDialogProps {
    appointment: IAppointment;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function UpdateAppointmentVideoLinkDialog({
    appointment,
    isOpen,
    onClose,
    onSuccess,
}: UpdateAppointmentVideoLinkDialogProps) {

    const [videoLink, setVideoLink] = useState(appointment.videoCallingId || "");

    const [isPending, startTransition] = useTransition();

    const hasExistingLink = Boolean(appointment.videoCallingId);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const trimmedLink = videoLink.trim();

        if (!trimmedLink) {
            toast.error("Please enter a meeting link");
            return;
        }

        try {
            const url = new URL(trimmedLink);

            if (url.protocol !== "https:") {
                toast.error("Please enter a valid HTTPS meeting link");
                return;
            }
        } catch {
            toast.error("Please enter a valid meeting URL");
            return;
        }

        startTransition(async () => {
            try {
                const result = await updateAppointmentVideoLink(appointment.id, trimmedLink);

                if (result.success) {
                    toast.success(result.message || "Meeting link saved successfully");

                    onSuccess();
                } else {
                    toast.error(result.message || "Failed to save meeting link");
                }
            } catch {
                toast.error("Something went wrong. Please try again.");
            }
        });
    };

    return (
        <Dialog
            open={isOpen}
            onOpenChange={(open) => {
                if (!open && !isPending) onClose();
            }}
        >
            <DialogContent className="sm:max-w-md">

                <DialogHeader>
                    <div className="flex items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                            <Video className="size-5 text-primary" />
                        </div>

                        <div className="space-y-1 text-left">
                            <DialogTitle>
                                {hasExistingLink
                                    ? "Update Meeting Link"
                                    : "Set Meeting Link"}
                            </DialogTitle>

                            <DialogDescription>
                                Provide a meeting link for this appointment.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >
                    <div className="space-y-2">

                        <Label htmlFor="videoLink">
                            Meeting Link
                            <span className="text-destructive">*</span>
                        </Label>

                        <div className="relative">
                            <Link2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                            <Input
                                id="videoLink"
                                name="videoLink"
                                type="url"
                                placeholder="https://meet.google.com/xxx-xxxx-xxx"
                                value={videoLink}
                                onChange={(e) =>
                                    setVideoLink(e.target.value)
                                }
                                className="h-11 pl-10"
                                disabled={isPending}
                                required
                            />
                        </div>

                        <p className="text-xs text-muted-foreground">
                            Enter a valid Google Meet or Zoom meeting URL.
                        </p>

                    </div>

                    <DialogFooter className="border-t pt-4">

                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={isPending}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={
                                isPending ||
                                !videoLink.trim() ||
                                videoLink.trim() === appointment.videoCallingId
                            }
                        >
                            {isPending ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Check className="size-4" />

                                    {hasExistingLink
                                        ? "Update Meeting Link"
                                        : "Save Meeting Link"}
                                </>
                            )}
                        </Button>

                    </DialogFooter>
                </form>

            </DialogContent>
        </Dialog>
    );
}