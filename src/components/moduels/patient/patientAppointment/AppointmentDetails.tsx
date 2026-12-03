"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { CalendarX } from "lucide-react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Phone,
  Star,
  Stethoscope,
  User
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import AppointmentCountdown from "./AppointmentCountdown";
import ReviewDialog from "./ReviewDialog";
import {
  AppointmentStatus,
  IAppointment,
  PaymentStatus
} from "../../../../../types/appintment.interface";
import { initiatePayment } from "@/services/Payment/paymentManagement";
import { cancelAppointment } from "@/services/Appointment/appointmentManagement";

interface AppointmentDetailProps {
  appointment: IAppointment;
}

const getStatusBadge = (status: AppointmentStatus) => {
  const statusConfig: Record<
    AppointmentStatus,
    {
      variant: "default" | "secondary" | "destructive";
      label: string;
      className?: string;
    }
  > = {
    [AppointmentStatus.SCHEDULE]: {
      variant: "default",
      label: "Scheduled",
      className: "bg-blue-500 hover:bg-blue-600"
    },
    [AppointmentStatus.INPROGRESS]: {
      variant: "secondary",
      label: "In Progress"
    },
    [AppointmentStatus.COMPLETED]: {
      variant: "default",
      label: "Completed",
      className: "bg-green-500 hover:bg-green-600"
    },
    [AppointmentStatus.CANCELED]: {
      variant: "destructive",
      label: "Canceled"
    }
  };

  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className={config.className}>
      {config.label}
    </Badge>
  );
};

const AppointmentDetails = ({ appointment }: AppointmentDetailProps) => {
  const router = useRouter();

  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const isCompleted = appointment.status === AppointmentStatus.COMPLETED;
  const isCanceled = appointment.status === AppointmentStatus.CANCELED;
  const isScheduled = appointment.status === AppointmentStatus.SCHEDULE;
  const isPaid = appointment.paymentStatus === PaymentStatus.PAID;
  const isUnpaid = appointment.paymentStatus === PaymentStatus.UNPAID;

  const canReview = isCompleted && isPaid && !appointment.review;

  const canCancel =
    isScheduled &&
    isUnpaid &&
    !appointment.prescription &&
    !appointment.review;

  const canPay = isScheduled && isUnpaid;

  // Handle appointment payment
  const handlePayNow = async () => {
    if (!canPay || isProcessingPayment || isCancelling) return;

    setIsProcessingPayment(true);

    try {
      const result = await initiatePayment(appointment.id);

      if (result.success && result.data?.paymentUrl) {
        toast.success("Redirecting to payment...");

        sessionStorage.setItem(
          "paymentReturnUrl",
          "/dashboard/my-appointments"
        );

        window.location.replace(result.data.paymentUrl);
        return;
      }

      toast.error(result.message || "Failed to initiate payment");
      setIsProcessingPayment(false);
    } catch (error) {
      console.error("Payment initialization failed:", error);
      toast.error("An error occurred while initiating payment");
      setIsProcessingPayment(false);
    }
  };

  // Handle appointment cancellation
  const handleCancelAppointment = async () => {
    if (!canCancel || isCancelling || isProcessingPayment) return;

    setIsCancelling(true);

    try {
      const result = await cancelAppointment(appointment.id);

      if (result.success) {
        toast.success(
          result.message || "Appointment cancelled successfully"
        );

        setShowCancelDialog(false);
        router.replace("/dashboard/my-appointments");
        return;
      }

      toast.error(
        result.message || "Failed to cancel appointment"
      );

      setIsCancelling(false);
    } catch (error) {
      console.error("Appointment cancellation failed:", error);
      toast.error("An error occurred while cancelling appointment");
      setIsCancelling(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Appointment Details
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Complete information about your appointment
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canCancel && (
            <AlertDialog
              open={showCancelDialog}
              onOpenChange={(open) => {
                if (!isCancelling) setShowCancelDialog(open);
              }}
            >
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={isCancelling || isProcessingPayment}
                  className="gap-2"
                >
                  <CalendarX className="size-4" />
                  Cancel Appointment
                </Button>
              </AlertDialogTrigger>

              <AlertDialogContent className="gap-5 rounded-2xl p-6 sm:max-w-115">
                <AlertDialogHeader className="space-y-3 text-left">
                  {/* Modal Icon */}
                  <div className="flex size-14 items-center justify-center rounded-2xl border border-red-100 bg-red-50">
                    <CalendarX
                      className="size-7 text-red-600"
                      strokeWidth={1.8}
                    />
                  </div>

                  <AlertDialogTitle className="text-xl font-semibold tracking-tight text-slate-900">
                    Cancel Appointment?
                  </AlertDialogTitle>

                  <AlertDialogDescription className="text-sm leading-relaxed text-slate-500">
                    Are you sure you want to cancel this appointment?
                    Your reserved time slot will be released and this
                    action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>

                {/* Modal Actions */}
                <AlertDialogFooter className="gap-2 sm:gap-2">
                  <AlertDialogCancel
                    disabled={isCancelling}
                    className="mt-0 h-10 rounded-lg"
                  >
                    Keep Appointment
                  </AlertDialogCancel>

                  <Button
                    variant="destructive"
                    onClick={handleCancelAppointment}
                    disabled={isCancelling}
                    className="h-10 gap-2 rounded-lg bg-red-600 hover:bg-red-700"
                  >
                    {isCancelling ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Cancelling...
                      </>
                    ) : (
                      <>
                        <CalendarX className="size-4" />
                        Confirm Cancellation
                      </>
                    )}
                  </Button>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          <Button
            variant="outline"
            onClick={() => router.back()}
            disabled={isCancelling}
          >
            Back
          </Button>
        </div>
      </div>

      {/* Review Notification */}
      {canReview && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600" />

              <div className="flex-1">
                <h3 className="font-semibold text-amber-900">
                  Review This Appointment
                </h3>

                <p className="mt-1 text-sm text-amber-700">
                  Your appointment has been completed.
                  Share your experience by leaving a review
                  for Dr. {appointment.doctor?.name}.
                </p>

                <Button
                  onClick={() => setShowReviewDialog(true)}
                  className="mt-3"
                  size="sm"
                >
                  Write a Review
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment Required Alert */}
      {canPay && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-600" />

              <div className="flex-1">
                <h3 className="font-semibold text-red-900">
                  Payment Required
                </h3>

                <p className="mt-1 text-sm text-red-700">
                  Please complete your payment before the
                  payment deadline to confirm your appointment.
                </p>

                <Button
                  onClick={handlePayNow}
                  disabled={isProcessingPayment || isCancelling}
                  className="mt-3 bg-red-600 hover:bg-red-700"
                  size="sm"
                >
                  {isProcessingPayment ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 size-4" />
                      Pay Now
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Review Not Available */}
      {!isCompleted && !isCanceled && !appointment.review && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-blue-600" />

              <div>
                <h3 className="font-semibold text-blue-900">
                  Review Not Available Yet
                </h3>

                <p className="mt-1 text-sm text-blue-700">
                  You can review this appointment after it
                  has been completed.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">

        {/* Doctor Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="size-5" />
              Doctor Information
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <div>
              <p className="text-2xl font-semibold">
                {appointment.doctor?.name || "N/A"}
              </p>

              <p className="text-muted-foreground">
                {appointment.doctor?.designation || "Doctor"}
              </p>
            </div>

            <Separator />

            {/* Doctor Specialties */}
            {appointment.doctor?.doctorSpecialties &&
              appointment.doctor.doctorSpecialties.length > 0 && (
                <>
                  <div>
                    <div className="mb-2 flex items-center gap-2">
                      <Stethoscope className="size-4 text-muted-foreground" />

                      <span className="text-sm font-medium">
                        Specialties
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {appointment.doctor.doctorSpecialties.map(
                        (specialty, index) => (
                          <Badge
                            key={index}
                            variant="secondary"
                          >
                            {specialty.specialities?.title || "N/A"}
                          </Badge>
                        )
                      )}
                    </div>
                  </div>

                  <Separator />
                </>
              )}

            {/* Professional Information */}
            <div className="space-y-2">
              {appointment.doctor?.qualification && (
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">
                    Qualification:
                  </span>

                  <span className="text-right font-medium">
                    {appointment.doctor.qualification}
                  </span>
                </div>
              )}

              {appointment.doctor?.experience !== undefined && (
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">
                    Experience:
                  </span>

                  <span className="font-medium">
                    {appointment.doctor.experience} years
                  </span>
                </div>
              )}

              {appointment.doctor?.currentWorkingPlace && (
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">
                    Working at:
                  </span>

                  <span className="text-right font-medium">
                    {appointment.doctor.currentWorkingPlace}
                  </span>
                </div>
              )}
            </div>

            <Separator />

            {/* Contact Information */}
            <div className="space-y-2">
              {appointment.doctor?.contactNumber && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="size-4 shrink-0 text-muted-foreground" />

                  <span>
                    {appointment.doctor.contactNumber}
                  </span>
                </div>
              )}

              {appointment.doctor?.address && (
                <div className="flex items-start gap-2 text-sm">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                  <span>
                    {appointment.doctor.address}
                  </span>
                </div>
              )}
            </div>

            {/* Consultation Fee */}
            {appointment.doctor?.appointmentFee !== undefined && (
              <>
                <Separator />

                <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-blue-900">
                      Consultation Fee
                    </span>

                    <span className="text-xl font-bold text-blue-600">
                      ৳{appointment.doctor.appointmentFee}
                    </span>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">

          {/* Appointment Status */}
          <Card>
            <CardHeader>
              <CardTitle>Appointment Status</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Current Status
                </span>

                {getStatusBadge(appointment.status)}
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Payment Status
                </span>

                <Badge
                  variant="outline"
                  className={
                    isPaid
                      ? "border-green-200 bg-green-50 text-green-700"
                      : "border-red-200 bg-red-50 text-red-700"
                  }
                >
                  {isPaid
                    ? "Paid"
                    : isUnpaid
                      ? "Unpaid"
                      : appointment.paymentStatus}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Appointment Schedule */}
          {appointment.schedule && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="size-5" />
                  Schedule
                </CardTitle>
              </CardHeader>

              <CardContent>
                <div className="space-y-3 rounded-lg border border-blue-200 bg-linear-to-br from-blue-50 to-indigo-50 p-4">

                  <div>
                    <p className="mb-1 text-sm text-muted-foreground">
                      Date
                    </p>

                    <p className="text-xl font-bold text-blue-900">
                      {format(
                        new Date(appointment.schedule.startDateTime),
                        "EEEE"
                      )}
                    </p>

                    <p className="text-blue-700">
                      {format(
                        new Date(appointment.schedule.startDateTime),
                        "MMMM d, yyyy"
                      )}
                    </p>
                  </div>

                  <Separator className="bg-blue-200" />

                  <div className="flex items-center gap-2">
                    <Clock className="size-5 text-blue-600" />

                    <div>
                      <p className="text-sm text-muted-foreground">
                        Time
                      </p>

                      <p className="font-semibold text-blue-900">
                        {format(
                          new Date(appointment.schedule.startDateTime),
                          "h:mm a"
                        )}
                        {" - "}
                        {format(
                          new Date(appointment.schedule.endDateTime),
                          "h:mm a"
                        )}
                      </p>
                    </div>
                  </div>

                  {isScheduled &&
                    appointment.schedule.startDateTime && (
                      <>
                        <Separator className="bg-blue-200" />

                        <div className="pt-2">
                          <AppointmentCountdown
                            appointmentDateTime={
                              appointment.schedule.startDateTime
                            }
                            className="text-blue-700"
                          />
                        </div>
                      </>
                    )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Prescription */}
          {appointment.prescription && (
            <Card className="border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <CheckCircle2 className="size-5" />
                  Prescription Available
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">
                <div className="space-y-2 rounded-lg bg-green-50 p-3">
                  <div>
                    <span className="text-sm font-medium text-green-900">
                      Instructions:
                    </span>

                    <p className="mt-1 whitespace-pre-wrap text-sm text-green-700">
                      {appointment.prescription.instructions}
                    </p>
                  </div>

                  {appointment.prescription.followUpDate && (
                    <div>
                      <span className="text-sm font-medium text-green-900">
                        Follow-up Date:
                      </span>

                      <p className="text-sm text-green-700">
                        {format(
                          new Date(appointment.prescription.followUpDate),
                          "MMMM d, yyyy"
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Existing Review */}
      {appointment.review && (
        <Card className="border-yellow-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-700">
              <Star className="size-5 fill-yellow-600" />
              Your Review
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="space-y-3 rounded-lg bg-yellow-50 p-4">

              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`size-5 ${star <= (appointment.review?.rating ?? 0)
                      ? "fill-yellow-500 text-yellow-500"
                      : "text-gray-300"
                      }`}
                  />
                ))}

                <span className="ml-2 text-sm font-medium text-yellow-900">
                  {appointment.review.rating}/5
                </span>
              </div>

              {appointment.review.comment && (
                <div>
                  <p className="mb-1 text-sm font-medium text-yellow-900">
                    Comment:
                  </p>

                  <p className="text-sm text-yellow-800">
                    {appointment.review.comment}
                  </p>
                </div>
              )}

              <p className="text-xs italic text-yellow-600">
                Reviews cannot be edited or deleted once submitted.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Review Dialog */}
      {canReview && (
        <ReviewDialog
          isOpen={showReviewDialog}
          onClose={() => setShowReviewDialog(false)}
          appointmentId={appointment.id}
          doctorName={appointment.doctor?.name || "the doctor"}
        />
      )}
    </div>
  );
};

export default AppointmentDetails;