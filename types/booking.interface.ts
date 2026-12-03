export interface IBookingStatus {
    isBlocked: boolean;
    failedAttempts: number;
    isFinalBlocked: boolean;
    restrictionReason: "BOOKING_COOLDOWN" | "PAYMENT_PENALTY" | null;
    remainingAttempts: number;
    blockedUntil: string | null;
    hasUnpaidAppointment: boolean;
    pendingAppointmentId: string | null;
    paymentDeadline: string | null;
    paymentTimeoutMinutes: number;
    unpaidCount: number;
    availableBookingSlots: number;
    canBook: boolean;
}