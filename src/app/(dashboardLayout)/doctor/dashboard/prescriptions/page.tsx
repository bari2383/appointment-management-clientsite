
import { getMyAppointments } from "@/services/Appointment/appointmentManagement";
import { Suspense } from "react";
import { IAppointment } from "../../../../../../types/appintment.interface";
import { IPrescription } from "../../../../../../types/prescription.interface";
import DoctorPrescriptionsTable from "@/components/moduels/Doctor/DoctorPrescription/DoctorPrescriptionTable";
import UnderConstructionPage from "@/components/shared/UnderConstruction";

async function PrescriptionsContent() {
    // Get all doctor's appointments
    const response = await getMyAppointments();
    const appointments: IAppointment[] = response?.data || [];

    console.log(appointments);

    // Extract prescriptions from appointments that have them
    const prescriptions: IPrescription[] = appointments
        .filter((appointment) => appointment.prescription) // Only appointments with prescriptions
        .map((appointment) => ({
            ...appointment.prescription!,
            patient: appointment.patient, // Add patient data from appointment
            appointment, // Include full appointment data for display
        }));

    return <DoctorPrescriptionsTable prescriptions={prescriptions} />;
}

export default async function DoctorPrescriptionsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Prescriptions</h1>
                <p className="text-muted-foreground mt-2">
                    View all prescriptions you have provided to patients
                </p>
                {/* <UnderConstructionPage/> */}
            </div>

            <Suspense fallback={<div>Loading prescriptions...</div>}>
                <PrescriptionsContent />
            </Suspense>
        </div>
    );
}