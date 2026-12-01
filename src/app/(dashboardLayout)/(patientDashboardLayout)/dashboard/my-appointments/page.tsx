import {
    getMyAppointments,
    getBookingStatus
} from "@/services/Appointment/appointmentManagement";
import { IAppointment } from "../../../../../../types/appintment.interface";
import { IBookingStatus } from "../../../../../../types/booking.interface";
import AppointmentsList from "@/components/moduels/patient/patientAppointment/AppointmentsList";
import BookingStatusCard from "@/components/moduels/patient/patientAppointment/BookingStatusCard";

export default async function MyAppointmentsPage() {
    const [response, bookingResponse] = await Promise.all([
        getMyAppointments(),
        getBookingStatus().catch(() => null)
    ]);

    const appointments: IAppointment[] = response?.data || [];

    const bookingStatus: IBookingStatus | null =
        bookingResponse?.success
            ? bookingResponse.data
            : null;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">
                    My Appointments
                </h1>
                <p className="mt-2 text-muted-foreground">
                    View and manage your scheduled appointments
                </p>
            </div>

            <BookingStatusCard status={bookingStatus} />

            <AppointmentsList appointments={appointments} />
        </div>
    );
}