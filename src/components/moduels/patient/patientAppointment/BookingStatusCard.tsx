"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ShieldCheck,
    ShieldAlert,
    Clock,
    Info,
    AlertCircle,
    LockKeyhole,
    CalendarCheck
} from "lucide-react";
import { IBookingStatus } from "../../../../../types/booking.interface";

interface BookingStatusCardProps {
    status: IBookingStatus | null;
}

const MAX_ATTEMPTS = 4;

const formatCountdown = (milliseconds: number) => {
    const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [hours, minutes, seconds]
        .map((value) => String(value).padStart(2, "0"))
        .join(":");
};

const BookingStatusCard = ({ status }: BookingStatusCardProps) => {
    const router = useRouter();
    const [now, setNow] = useState<number | null>(null);

    const isBlocked = status?.isBlocked ?? false;
    const isFinalBlocked = status?.isFinalBlocked ?? false;
    const isPending = status?.hasUnpaidAppointment ?? false;
    const canBook = status?.canBook ?? false;

    const failedAttempts = status?.failedAttempts ?? 0;
    const unpaidCount = status?.unpaidCount ?? 0;
    const availableSlots = status?.availableBookingSlots ?? 0;

    // Calculate total incomplete booking attempts
    const usedAttempts = isFinalBlocked
        ? MAX_ATTEMPTS
        : Math.min(MAX_ATTEMPTS, Math.max(0, failedAttempts + unpaidCount));

    const isLimitReached = usedAttempts >= MAX_ATTEMPTS;
    const isFinalWarning = usedAttempts === MAX_ATTEMPTS - 1;

    // Determine active countdown deadline
    const deadline = isBlocked
        ? status?.blockedUntil
        : isPending
            ? status?.paymentDeadline
            : null;

    const deadlineTime = deadline
        ? new Date(deadline).getTime()
        : null;

    const remainingTime =
        deadlineTime !== null &&
        Number.isFinite(deadlineTime) &&
        now !== null
            ? Math.max(0, deadlineTime - now)
            : null;

    const isExpired = remainingTime === 0;

    // Live countdown
    useEffect(() => {
        if (!deadline) return;

        setNow(Date.now());

        const timer = window.setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => window.clearInterval(timer);
    }, [deadline]);

    // Refresh after countdown ends
    useEffect(() => {
        if (deadline && isExpired) {
            router.refresh();
        }
    }, [deadline, isExpired, router]);

    // Synchronize booking status
    useEffect(() => {
        if (!isBlocked && !isPending && failedAttempts === 0) return;

        const timer = window.setInterval(() => {
            router.refresh();
        }, 15000);

        return () => window.clearInterval(timer);
    }, [isBlocked, isPending, failedAttempts, router]);

    // Error state
    if (!status) {
        return (
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-3">
                    <AlertCircle className="size-5 shrink-0 text-slate-500" />
                    <p className="text-sm text-slate-600">
                        Unable to load your booking status.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => router.refresh()}
                    className="text-sm font-medium text-blue-600 hover:underline"
                >
                    Retry
                </button>
            </div>
        );
    }

    // Status icon
    const StatusIcon = isBlocked
        ? ShieldAlert
        : !canBook
            ? AlertCircle
            : isPending
                ? Clock
                : ShieldCheck;

    // Status label
    const statusLabel = isBlocked
        ? "Restricted"
        : !canBook
            ? "Limit Reached"
            : isPending
                ? "Payment Pending"
                : "Eligible to Book";

    // Status badge color
    const statusClass = isBlocked || !canBook
        ? "border-red-200 bg-red-50 text-red-700"
        : isPending
            ? "border-amber-200 bg-amber-50 text-amber-700"
            : "border-emerald-200 bg-emerald-50 text-emerald-700";

    // Progress bar color
    const progressClass = isLimitReached
        ? "bg-red-500"
        : isFinalWarning
            ? "bg-amber-500"
            : "bg-blue-500";

    const progressTextClass = isLimitReached
        ? "text-red-600"
        : isFinalWarning
            ? "text-amber-600"
            : "text-slate-700";

    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* Header */}
            <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4 sm:p-5">

                {/* Header Information */}
                <div className="flex min-w-0 basis-full items-center gap-3 lg:flex-2 lg:basis-0">
                    <div
                        className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${
                            isBlocked || !canBook
                                ? "bg-red-50 text-red-600"
                                : isPending
                                    ? "bg-amber-50 text-amber-600"
                                    : "bg-blue-50 text-blue-600"
                        }`}
                    >
                        <StatusIcon className="size-6" strokeWidth={1.8} />
                    </div>

                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                Booking Overview
                            </h2>

                            <span
                                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium ${statusClass}`}
                            >
                                <span className="size-1.5 rounded-full bg-current" />
                                {statusLabel}
                            </span>
                        </div>

                        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                            Monitor your appointment booking eligibility
                        </p>
                    </div>
                </div>

                {/* Available Bookings */}
                <div className="min-w-0 flex-1 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                    <p className="text-xs font-medium text-slate-500">
                        Available Bookings
                    </p>

                    <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                        {canBook ? availableSlots : 0}
                    </p>
                </div>

                {/* Payment Time Limit */}
                <div className="min-w-0 flex-1 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                    <p className="text-xs font-medium text-slate-500">
                        Payment Time Limit
                    </p>

                    <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                        {status.paymentTimeoutMinutes}
                        <span className="ml-1 text-sm font-medium text-slate-400">
                            min
                        </span>
                    </p>
                </div>
            </div>

            <div className="space-y-5 p-4 sm:p-5">

                {/* Attempt Progress */}
                <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3 text-xs font-medium">
                        <span className="text-slate-500">
                            Incomplete Booking Limit
                        </span>

                        <span
                            className={`font-semibold tabular-nums ${progressTextClass}`}
                        >
                            {usedAttempts} of {MAX_ATTEMPTS} used
                        </span>
                    </div>

                    <div
                        className="flex gap-1.5"
                        role="progressbar"
                        aria-label="Incomplete booking limit"
                        aria-valuemin={0}
                        aria-valuemax={MAX_ATTEMPTS}
                        aria-valuenow={usedAttempts}
                    >
                        {Array.from(
                            { length: MAX_ATTEMPTS },
                            (_, index) => (
                                <div
                                    key={index}
                                    className={`h-2 flex-1 rounded-full transition-colors duration-500 ${
                                        index < usedAttempts
                                            ? progressClass
                                            : "bg-slate-100"
                                    }`}
                                />
                            )
                        )}
                    </div>
                </div>

                {/* Booking Restriction */}
                {isBlocked ? (
                    <div className="flex flex-col justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3">
                            <LockKeyhole className="mt-0.5 size-5 shrink-0 text-red-600" />

                            <div>
                                <h3 className="text-sm font-semibold text-red-800">
                                    Booking Temporarily Restricted
                                </h3>

                                <p className="mt-1 max-w-xl text-xs leading-relaxed text-red-700">
                                    {isFinalBlocked
                                        ? "You have reached the maximum number of incomplete bookings. Your booking access has been restricted for 24 hours."
                                        : status.restrictionReason === "BOOKING_COOLDOWN"
                                            ? "Please wait until the countdown ends before booking another appointment."
                                            : "Your booking access is temporarily restricted due to an incomplete payment. Please try again after the countdown ends."}
                                </p>

                                {isPending && (
                                    <p className="mt-2 text-xs font-medium text-red-700">
                                        You can still complete your existing payments
                                        before their deadlines.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Restriction Countdown */}
                        <div className="shrink-0 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-center">
                            <p className="text-[10px] font-medium uppercase tracking-wider text-red-500">
                                Access resumes in
                            </p>

                            <p className="mt-1 text-xl font-bold tabular-nums text-red-600">
                                {remainingTime === null
                                    ? "--:--:--"
                                    : formatCountdown(remainingTime)}
                            </p>
                        </div>
                    </div>

                ) : isPending ? (

                    /* Pending Payment Warning */
                    <div className="flex flex-col justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600" />

                            <div>
                                <h3 className="text-sm font-semibold text-amber-800">
                                    {isExpired
                                        ? "Payment Deadline Ended"
                                        : "Pending Appointment Payment"}
                                </h3>

                                <p className="mt-1 max-w-xl text-xs leading-relaxed text-amber-700">
                                    {isExpired
                                        ? "Your payment deadline has ended. We are updating your appointment status."
                                        : `You have ${unpaidCount} unpaid ${
                                            unpaidCount === 1
                                                ? "appointment"
                                                : "appointments"
                                        }. Please complete your pending payments before they expire.`}
                                </p>

                                {/* Booking Availability */}
                                <div
                                    className={`mt-2.5 flex items-center gap-1.5 text-xs font-semibold ${
                                        canBook
                                            ? "text-emerald-700"
                                            : "text-red-600"
                                    }`}
                                >
                                    {canBook ? (
                                        <>
                                            <CalendarCheck className="size-3.5 shrink-0" />

                                            <span>
                                                You can still book {availableSlots} more{" "}
                                                {availableSlots === 1
                                                    ? "appointment"
                                                    : "appointments"}.
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <LockKeyhole className="size-3.5 shrink-0" />

                                            <span>
                                                You have reached the maximum booking
                                                limit. Please complete your pending
                                                payments.
                                            </span>
                                        </>
                                    )}
                                </div>

                                {isFinalWarning && (
                                    <p className="mt-2 text-xs font-medium text-red-600">
                                        Warning: Another incomplete booking will
                                        trigger a 24-hour booking restriction.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Payment Countdown */}
                        <div className="shrink-0 rounded-lg border border-amber-200 bg-white px-4 py-2.5 text-center">
                            <p className="text-[10px] font-medium uppercase tracking-wider text-amber-600">
                                Next payment expires in
                            </p>

                            <p className="mt-1 text-xl font-bold tabular-nums text-amber-600">
                                {remainingTime === null
                                    ? "--:--:--"
                                    : formatCountdown(remainingTime)}
                            </p>
                        </div>
                    </div>

                ) : (

                    /* General Booking Policy */
                    <div
                        className={`flex items-start gap-3 rounded-xl border p-4 ${
                            isFinalWarning || !canBook
                                ? "border-amber-200 bg-amber-50 text-amber-700"
                                : "border-blue-100 bg-blue-50/60 text-blue-700"
                        }`}
                    >
                        <Info className="mt-0.5 size-5 shrink-0" />

                        <div>
                            <h3 className="text-sm font-semibold">
                                {!canBook
                                    ? "Booking Limit Reached"
                                    : isFinalWarning
                                        ? "Final Booking Warning"
                                        : "Booking Policy"}
                            </h3>

                            <p className="mt-1 text-xs leading-relaxed">
                                {!canBook
                                    ? "You are currently unable to create another appointment. Please try again when your booking access becomes available."
                                    : isFinalWarning
                                        ? "One more incomplete booking will restrict your booking access for 24 hours."
                                        : "Incomplete bookings may result in temporary booking restrictions. Four incomplete bookings within 24 hours will trigger a 24-hour restriction. Please complete your payments on time."}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
};

export default BookingStatusCard;