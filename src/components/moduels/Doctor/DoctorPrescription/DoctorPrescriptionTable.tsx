"use client";

import ManagementTable from "@/components/shared/ManagementTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { format, isValid } from "date-fns";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { doctorPrescriptionColumns } from "./doctorPrescriptionColumns";
import { IPrescription } from "../../../../../types/prescription.interface";
import {
    CalendarCheck2,
    CalendarDays,
    ClipboardList,
    Clock3,
    CreditCard,
    FileText,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    UserRound,
} from "lucide-react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { downloadPrescriptionPdf } from "@/lib/downloadPrescriptionPdf";

interface DoctorPrescriptionsTableProps {
    prescriptions: IPrescription[];
}

export default function DoctorPrescriptionsTable({
    prescriptions = [],
}: DoctorPrescriptionsTableProps) {
    const router = useRouter();
    const [viewingPrescription, setViewingPrescription] =
        useState<IPrescription | null>(null);

    const handleView = (prescription: IPrescription) => {
        setViewingPrescription(prescription);
    };

    const handleClose = () => {
        setViewingPrescription(null);
        router.refresh();
    };



    type DoctorInfo = {
        name?: string | null;
        designation?: string | null;
        registrationNumber?: string | null;
    };

    type PrescriptionWithDoctor = IPrescription & {
        doctor?: DoctorInfo | null;
        appointment?: (NonNullable<IPrescription["appointment"]> & {
            doctor?: DoctorInfo | null;
        }) | null;
    };

    const formatPdfDate = (
        value: string | Date | null | undefined,
        pattern: string
    ) => {
        if (!value) return "N/A";
        const date = new Date(value);
        return isValid(date) ? format(date, pattern) : "N/A";
    };

    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownloadPrescription = async () => {
        if (!viewingPrescription || isDownloading) return;

        const prescription = viewingPrescription as PrescriptionWithDoctor;
        const doctor = prescription.appointment?.doctor ?? prescription.doctor;

        if (!doctor?.name) {
            toast.error("Doctor name not found. Please include doctor information in the API response.");
            return;
        }

        const schedule = prescription.appointment?.schedule;
        const start = schedule?.startDateTime;
        const end = schedule?.endDateTime;

        setIsDownloading(true);

        try {
            await downloadPrescriptionPdf({
                prescriptionId: prescription.id,
                doctorName: doctor.name,
                doctorDesignation: doctor.designation || undefined,
                doctorRegistration: doctor.registrationNumber || undefined,
                patientName: prescription.patient?.name || "N/A",
                patientEmail: prescription.patient?.email || undefined,
                patientPhone: prescription.patient?.contactNumber || undefined,
                patientAddress: prescription.patient?.address || undefined,
                appointmentDate: formatPdfDate(start, "PPP"),
                appointmentTime: start && end
                    ? `${formatPdfDate(start, "p")} - ${formatPdfDate(end, "p")}`
                    : "N/A",
                instructions: prescription.instructions,
                followUpDate: prescription.followUpDate
                    ? formatPdfDate(prescription.followUpDate, "PPP")
                    : undefined,
                prescribedAt: formatPdfDate(prescription.createdAt, "PPP p"),
            });

            toast.success("Prescription PDF download started");
        } catch (error) {
            console.error("Prescription PDF error:", error);
            toast.error("Failed to generate prescription PDF");
        } finally {
            setIsDownloading(false);
        }
    };


    return (
        <>
            <ManagementTable
                data={prescriptions}
                columns={doctorPrescriptionColumns}
                onView={handleView}
                getRowKey={(prescription) => prescription.id}
                emptyMessage="No prescriptions found"
            />

            {/* View Detail Dialog */}
            {viewingPrescription && (

                <Dialog open={!!viewingPrescription} onOpenChange={handleClose}>
                    <DialogContent className="max-h-[92dvh] w-[calc(100vw-1.5rem)] max-w-275 gap-0 overflow-y-auto rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-0 shadow-[0_30px_100px_-30px_rgba(15,23,42,0.35)] sm:max-w-275">
                        <DialogHeader className="relative overflow-hidden border-b border-slate-800 bg-[#0F172A] px-5 py-7 text-left sm:px-8 sm:py-8">
                            <div className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full border border-white/10" />
                            <div className="pointer-events-none absolute -right-5 -top-14 size-44 rounded-full border border-white/10" />
                            <div className="pointer-events-none absolute bottom-0 right-24 h-px w-40 bg-linear-to-r from-transparent via-teal-400/50 to-transparent" />

                            <div className="relative flex items-center gap-4 pr-8">
                                <div className="flex size-13 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white shadow-lg shadow-black/10">
                                    <FileText className="size-6" strokeWidth={1.7} />
                                </div>
                                <div className="min-w-0 space-y-1.5">
                                    <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/20 bg-teal-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-teal-300">
                                        <span className="size-1.5 rounded-full bg-teal-400" />
                                        Medical Record
                                    </div>
                                    <DialogTitle className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                                        Prescription Details
                                    </DialogTitle>
                                    <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
                                        Patient information, consultation records and prescription details.
                                    </p>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="space-y-5 p-4 sm:p-6 lg:p-8">
                            <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
                                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_5px_24px_-15px_rgba(15,23,42,0.15)]">
                                    <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-teal-100 bg-teal-50 text-teal-700">
                                            <UserRound className="size-5" strokeWidth={1.8} />
                                        </div>
                                        <div>
                                            <h3 className="text-[15px] font-bold tracking-tight text-slate-900">
                                                Patient Information
                                            </h3>
                                            <p className="mt-0.5 text-[11px] text-slate-500">
                                                Personal and contact details
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5">
                                        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                                            <div className="mb-2 flex items-center gap-2">
                                                <UserRound className="size-3.5 text-slate-400" />
                                                <p className="text-[11px] font-medium text-slate-500">Patient Name</p>
                                            </div>
                                            <p className="wrap-break-word text-[13px] font-semibold text-slate-900">
                                                {viewingPrescription.patient?.name || "N/A"}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                                            <div className="mb-2 flex items-center gap-2">
                                                <Mail className="size-3.5 text-slate-400" />
                                                <p className="text-[11px] font-medium text-slate-500">Email Address</p>
                                            </div>
                                            <p className="break-all text-[13px] font-semibold text-slate-900">
                                                {viewingPrescription.patient?.email || "N/A"}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                                            <div className="mb-2 flex items-center gap-2">
                                                <Phone className="size-3.5 text-slate-400" />
                                                <p className="text-[11px] font-medium text-slate-500">Contact Number</p>
                                            </div>
                                            <p className="wrap-break-word text-[13px] font-semibold text-slate-900">
                                                {viewingPrescription.patient?.contactNumber || "Not provided"}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                                            <div className="mb-2 flex items-center gap-2">
                                                <MapPin className="size-3.5 text-slate-400" />
                                                <p className="text-[11px] font-medium text-slate-500">Address</p>
                                            </div>
                                            <p className="wrap-break-word text-[13px] font-semibold leading-relaxed text-slate-900">
                                                {viewingPrescription.patient?.address || "Not provided"}
                                            </p>
                                        </div>
                                    </div>
                                </section>

                                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_5px_24px_-15px_rgba(15,23,42,0.15)]">
                                    <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-sky-100 bg-sky-50 text-sky-700">
                                            <CalendarDays className="size-5" strokeWidth={1.8} />
                                        </div>
                                        <div>
                                            <h3 className="text-[15px] font-bold tracking-tight text-slate-900">
                                                Appointment Information
                                            </h3>
                                            <p className="mt-0.5 text-[11px] text-slate-500">
                                                Consultation schedule and status
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5">
                                        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                                            <div className="mb-2 flex items-center gap-2">
                                                <CalendarDays className="size-3.5 text-slate-400" />
                                                <p className="text-[11px] font-medium text-slate-500">Appointment Date</p>
                                            </div>
                                            <p className="text-[13px] font-semibold text-slate-900">
                                                {viewingPrescription.appointment?.schedule?.startDateTime
                                                    ? format(
                                                        new Date(viewingPrescription.appointment.schedule.startDateTime),
                                                        "PPP"
                                                    )
                                                    : "N/A"}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                                            <div className="mb-2 flex items-center gap-2">
                                                <Clock3 className="size-3.5 text-slate-400" />
                                                <p className="text-[11px] font-medium text-slate-500">Consultation Time</p>
                                            </div>
                                            <p className="text-[13px] font-semibold tabular-nums text-slate-900">
                                                {viewingPrescription.appointment?.schedule?.startDateTime &&
                                                    viewingPrescription.appointment?.schedule?.endDateTime
                                                    ? `${format(
                                                        new Date(viewingPrescription.appointment.schedule.startDateTime),
                                                        "p"
                                                    )} - ${format(
                                                        new Date(viewingPrescription.appointment.schedule.endDateTime),
                                                        "p"
                                                    )}`
                                                    : "N/A"}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                                            <div className="mb-2 flex items-center gap-2">
                                                <ShieldCheck className="size-3.5 text-slate-400" />
                                                <p className="text-[11px] font-medium text-slate-500">Appointment Status</p>
                                            </div>
                                            <Badge
                                                variant="default"
                                                className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 shadow-none hover:bg-emerald-50"
                                            >
                                                <span className="mr-1.5 size-1.5 rounded-full bg-emerald-500" />
                                                {viewingPrescription.appointment?.status || "N/A"}
                                            </Badge>
                                        </div>

                                        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                                            <div className="mb-2 flex items-center gap-2">
                                                <CreditCard className="size-3.5 text-slate-400" />
                                                <p className="text-[11px] font-medium text-slate-500">Payment Status</p>
                                            </div>
                                            <Badge
                                                variant="default"
                                                className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-700 shadow-none hover:bg-teal-50"
                                            >
                                                <span className="mr-1.5 size-1.5 rounded-full bg-teal-500" />
                                                {viewingPrescription.appointment?.paymentStatus || "N/A"}
                                            </Badge>
                                        </div>
                                    </div>
                                </section>
                            </div>

                            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_5px_24px_-15px_rgba(15,23,42,0.15)]">
                                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-teal-100 bg-teal-50 text-teal-700">
                                        <ClipboardList className="size-5" strokeWidth={1.8} />
                                    </div>
                                    <div>
                                        <h3 className="text-[15px] font-bold tracking-tight text-slate-900">
                                            Prescription Details
                                        </h3>
                                        <p className="mt-0.5 text-[11px] text-slate-500">
                                            Medical instructions and follow-up information
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-5 p-4 sm:p-6">
                                    <div className="space-y-2.5">
                                        <div className="flex items-center gap-2">
                                            <FileText className="size-4 text-teal-700" />
                                            <p className="text-[13px] font-bold text-slate-800">
                                                Prescription Instructions
                                            </p>
                                        </div>

                                        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6">
                                            <div className="absolute inset-y-0 left-0 w-0.75 bg-[#0F766E]" />
                                            <p className="whitespace-pre-wrap wrap-break-word text-[13px] leading-7 text-slate-700 sm:text-sm">
                                                {viewingPrescription.instructions}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        {viewingPrescription.followUpDate && (
                                            <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-4">
                                                <div className="mb-3 flex items-center gap-2">
                                                    <CalendarCheck2 className="size-4 text-teal-700" />
                                                    <p className="text-xs font-semibold text-slate-600">
                                                        Follow-up Date
                                                    </p>
                                                </div>
                                                <Badge
                                                    variant="outline"
                                                    className="rounded-lg border border-teal-200 bg-white px-3 py-2 text-xs font-semibold text-teal-700 shadow-none"
                                                >
                                                    {format(new Date(viewingPrescription.followUpDate), "PPP")}
                                                </Badge>
                                            </div>
                                        )}

                                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                            <div className="mb-3 flex items-center gap-2">
                                                <Clock3 className="size-4 text-slate-500" />
                                                <p className="text-xs font-semibold text-slate-600">
                                                    Prescribed On
                                                </p>
                                            </div>
                                            <p className="text-[13px] font-semibold tabular-nums text-slate-900">
                                                {format(new Date(viewingPrescription.createdAt), "PPP p")}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5">
                                        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-slate-500" />
                                        <p className="text-xs leading-relaxed text-slate-500">
                                            Note: Prescriptions are read-only and cannot be edited or deleted
                                        </p>
                                    </div>
                                </div>
                            </section>
                        </div>


                        <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:px-8">
                            <p className="text-xs text-slate-400">
                                Prescription records are read-only
                            </p>
                            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
                                <Button
                                    variant="outline"
                                    onClick={handleClose}
                                    className="h-10 rounded-xl border-slate-200 bg-white px-6 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Close
                                </Button>
                                <Button
                                    type="button"
                                    onClick={handleDownloadPrescription}
                                    disabled={isDownloading}
                                    className="h-10 rounded-xl bg-[#0F766E] px-5 text-[13px] font-semibold text-white shadow-sm shadow-teal-900/10 transition-colors hover:bg-[#115E59] disabled:opacity-60"
                                >
                                    {isDownloading ? (
                                        <>
                                            <Loader2 className="mr-2 size-4 animate-spin" />
                                            Generating PDF...
                                        </>
                                    ) : (
                                        <>
                                            <Download className="mr-2 size-4" />
                                            Download Prescription
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>

                    </DialogContent>
                </Dialog>

            )}
        </>
    );
}