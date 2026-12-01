export interface IBookingStatus {
    isBlocked: boolean;
    failedAttempts: number;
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