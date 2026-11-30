
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { downloadPrescriptionPdf } from "@/lib/downloadPrescriptionPdf";
import { format, isValid } from "date-fns";
import {
    ArrowUpRight,
    CalendarCheck2,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Download,
    FileText,
    Loader2,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    Stethoscope,
    UserRound,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { IPrescription } from "../../../../../types/prescription.interface";

interface DoctorInfo {
    name?: string | null;
    designation?: string | null;
    registrationNumber?: string | null;
}

type PatientPrescription = IPrescription & {
    doctor?: DoctorInfo | null;
    appointment?: (NonNullable<IPrescription["appointment"]> & {
        doctor?: DoctorInfo | null;
    }) | null;
};

interface PatientPrescriptionCardsProps {
    prescriptions: PatientPrescription[];
}

const getDoctor = (prescription: PatientPrescription) =>
    prescription.appointment?.doctor ?? prescription.doctor;

const formatDate = (
    value: string | Date | null | undefined,
    pattern = "MMM d, yyyy"
) => {
    if (!value) return "N/A";
    const date = new Date(value);
    return isValid(date) ? format(date, pattern) : "N/A";
};

const normalizeStatus = (value: unknown) =>
    String(value ?? "").trim().replace(/[\s_-]/g, "").toUpperCase();

function PrescriptionCard({
    prescription,
    onView,
}: {
    prescription: PatientPrescription;
    onView: () => void;
}) {
    const doctor = getDoctor(prescription);
    const appointmentDate = prescription.appointment?.schedule?.startDateTime;
    const status = normalizeStatus(prescription.appointment?.status);

    console.log("date",prescription.appointment);

    return (
        <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_8px_30px_-18px_rgba(15,23,42,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-[0_20px_45px_-20px_rgba(15,118,110,0.2)] motion-reduce:transform-none">
            <div className="h-1 bg-[#0F766E]" />

            <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-100 bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-700">
                        <FileText className="size-3.5" />
                        Prescription
                    </span>
                    <span className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                        <CheckCircle2 className="size-3.5 text-emerald-600" />
                        Issued
                    </span>
                </div>

                <div className="mt-5 flex items-center gap-3.5">
                    <div className="flex size-13 shrink-0 items-center justify-center rounded-2xl border border-teal-100 bg-teal-50 text-teal-700">
                        <Stethoscope className="size-6" strokeWidth={1.6} />
                    </div>
                    <div className="min-w-0">
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                            Prescribed By
                        </p>
                        <h3 className="truncate text-[16px] font-bold tracking-tight text-slate-900">
                            {doctor?.name || "Doctor information unavailable"}
                        </h3>
                        <p className="mt-1 truncate text-xs text-slate-500">
                            {doctor?.designation || "Medical Professional"}
                        </p>
                    </div>
                </div>

                <div className="my-5 h-px bg-slate-100" />

                <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="mb-2 flex items-center gap-1.5 text-slate-400">
                            <CalendarDays className="size-3.5" />
                            <span className="text-[10px] font-medium">Appointment</span>
                        </div>
                        <p className="text-xs font-semibold text-slate-800">
                            {formatDate(appointmentDate)}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                        <div className="mb-2 flex items-center gap-1.5 text-slate-400">
                            <Clock3 className="size-3.5" />
                            <span className="text-[10px] font-medium">Issued On</span>
                        </div>
                        <p className="text-xs font-semibold text-slate-800">
                            {formatDate(prescription.createdAt)}
                        </p>
                    </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500">
                        Appointment Status
                    </span>
                    <Badge
                        variant="outline"
                        className="rounded-full border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700"
                    >
                        {status || "N/A"}
                    </Badge>
                </div>

                <div className="mt-4 rounded-xl border border-slate-100 bg-[#FAFBFC] p-3.5">
                    <p className="mb-2 text-[11px] font-bold text-slate-700">
                        Prescription Instructions
                    </p>
                    <p className="line-clamp-3 whitespace-pre-line wrap-break-word text-xs leading-6 text-slate-500">
                        {prescription.instructions}
                    </p>
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-xl border border-teal-100 bg-teal-50/60 px-3.5 py-3">
                    <CalendarCheck2 className="size-4 shrink-0 text-teal-700" />
                    <div className="min-w-0">
                        <p className="text-[10px] font-medium text-slate-500">
                            Follow-up Date
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-teal-800">
                            {prescription.followUpDate
                                ? formatDate(prescription.followUpDate, "PPP")
                                : "Not Scheduled"}
                        </p>
                    </div>
                </div>
            </div>

            <div className="border-t border-slate-100 bg-slate-50/60 p-4">
                <Button
                    type="button"
                    onClick={onView}
                    className="h-11 w-full rounded-xl bg-[#0F172A] text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-[#1E293B]"
                >
                    View Details
                    <ArrowUpRight className="ml-1 size-4" />
                </Button>
            </div>
        </article>
    );
}

export default function PatientPrescriptionCards({
    prescriptions,
}: PatientPrescriptionCardsProps) {

    const [viewingPrescription, setViewingPrescription] = useState<PatientPrescription | null>(null);
    const [isDownloading, setIsDownloading] = useState(false);


    const prescription = viewingPrescription;
    const doctor = prescription ? getDoctor(prescription) : null;
    const schedule = prescription?.appointment?.schedule;

    const handleClose = () => setViewingPrescription(null);

    const handleDownload = async () => {
        if (!prescription || isDownloading) return;

        if (!doctor?.name?.trim()) {
            toast.error("Doctor information is unavailable");
            return;
        }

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
                appointmentDate: formatDate(schedule?.startDateTime, "PPP"),
                appointmentTime: schedule?.startDateTime && schedule?.endDateTime
                    ? `${formatDate(schedule.startDateTime, "p")} - ${formatDate(schedule.endDateTime, "p")}`
                    : "N/A",
                instructions: prescription.instructions,
                followUpDate: prescription.followUpDate
                    ? formatDate(prescription.followUpDate, "PPP")
                    : undefined,
                prescribedAt: formatDate(prescription.createdAt, "PPP p"),
            });

            toast.success("Prescription PDF generated successfully");
        } catch (error) {
            console.error("Prescription download failed:", error);
            toast.error("Failed to generate prescription PDF");
        } finally {
            setIsDownloading(false);
        }
    };

    if (!prescriptions.length) {
        return (
            <div className="flex min-h-80 flex-col items-center justify-center rounded-[24px] border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center">
                <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                    <FileText className="size-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                    No Prescriptions Yet
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
                    Your prescriptions will appear here once they have been issued by your doctor.
                </p>
            </div>
        );
    }

    return (
        <>
            <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
                {prescriptions.map((item) => (
                    <PrescriptionCard
                        key={item.id}
                        prescription={item}
                        onView={() => setViewingPrescription(item)}
                    />
                ))}
            </div>

            <Dialog
                open={!!prescription}
                onOpenChange={(open) => !open && handleClose()}
            >
                {prescription && (
                    <DialogContent className="max-h-[92dvh] w-[calc(100vw-1.5rem)] max-w-262.5 gap-0 overflow-y-auto rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-0 shadow-[0_30px_90px_-25px_rgba(15,23,42,0.3)] sm:max-w-262.5">
                        <DialogHeader className="relative overflow-hidden bg-[#0F172A] px-5 py-7 text-left sm:px-8">
                            <div className="pointer-events-none absolute -right-12 -top-20 size-48 rounded-full border border-white/10" />
                            <div className="relative flex items-center gap-4 pr-8">
                                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white">
                                    <FileText className="size-6" />
                                </div>
                                <div className="min-w-0">
                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-teal-300">
                                        Medical Record
                                    </p>
                                    <DialogTitle className="text-xl font-bold text-white sm:text-2xl">
                                        Prescription Details
                                    </DialogTitle>
                                    <DialogDescription className="mt-1 text-xs text-slate-300 sm:text-sm">
                                        View your consultation details and download your prescription.
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="space-y-5 p-4 sm:p-6 lg:p-8">
                            <section className="flex flex-col gap-4 rounded-2xl border border-teal-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex min-w-0 items-center gap-4">
                                    <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                                        <Stethoscope className="size-7" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                            Prescribed By
                                        </p>
                                        <h3 className="mt-1 wrap-break-word text-lg font-bold text-slate-900">
                                            {doctor?.name || "Doctor information unavailable"}
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            {doctor?.designation || "Medical Professional"}
                                        </p>
                                        {doctor?.registrationNumber && (
                                            <p className="mt-1 text-xs text-slate-500">
                                                Registration: {doctor.registrationNumber}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <Badge
                                    variant="outline"
                                    className="w-fit rounded-full border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                                >
                                    <CheckCircle2 className="mr-1.5 size-3.5" />
                                    Prescription Issued
                                </Badge>
                            </section>

                            <div className="grid gap-5 lg:grid-cols-2">
                                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                    <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
                                        <UserRound className="size-5 text-teal-700" />
                                        <h3 className="text-sm font-bold text-slate-900">
                                            Patient Information
                                        </h3>
                                    </div>
                                    <div className="grid gap-3 p-4 sm:grid-cols-2">
                                        <div className="rounded-xl bg-slate-50 p-3.5">
                                            <p className="mb-1 text-[11px] text-slate-500">Full Name</p>
                                            <p className="wrap-break-word text-sm font-semibold text-slate-900">
                                                {prescription.patient?.name || "N/A"}
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-slate-50 p-3.5">
                                            <p className="mb-1 flex items-center gap-1 text-[11px] text-slate-500">
                                                <Mail className="size-3" /> Email
                                            </p>
                                            <p className="break-all text-sm font-semibold text-slate-900">
                                                {prescription.patient?.email || "N/A"}
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-slate-50 p-3.5">
                                            <p className="mb-1 flex items-center gap-1 text-[11px] text-slate-500">
                                                <Phone className="size-3" /> Contact Number
                                            </p>
                                            <p className="wrap-break-word text-sm font-semibold text-slate-900">
                                                {prescription.patient?.contactNumber || "Not provided"}
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-slate-50 p-3.5">
                                            <p className="mb-1 flex items-center gap-1 text-[11px] text-slate-500">
                                                <MapPin className="size-3" /> Address
                                            </p>
                                            <p className="wrap-break-word text-sm font-semibold text-slate-900">
                                                {prescription.patient?.address || "Not provided"}
                                            </p>
                                        </div>
                                    </div>
                                </section>

                                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                    <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
                                        <CalendarDays className="size-5 text-teal-700" />
                                        <h3 className="text-sm font-bold text-slate-900">
                                            Consultation Information
                                        </h3>
                                    </div>
                                    <div className="grid gap-3 p-4 sm:grid-cols-2">
                                        <div className="rounded-xl bg-slate-50 p-3.5">
                                            <p className="mb-1 text-[11px] text-slate-500">
                                                Appointment Date
                                            </p>
                                            <p className="text-sm font-semibold text-slate-900">
                                                {formatDate(schedule?.startDateTime, "PPP")}
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-slate-50 p-3.5">
                                            <p className="mb-1 text-[11px] text-slate-500">
                                                Consultation Time
                                            </p>
                                            <p className="text-sm font-semibold text-slate-900">
                                                {schedule?.startDateTime && schedule?.endDateTime
                                                    ? `${formatDate(schedule.startDateTime, "p")} - ${formatDate(schedule.endDateTime, "p")}`
                                                    : "N/A"}
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-slate-50 p-3.5">
                                            <p className="mb-1 text-[11px] text-slate-500">
                                                Prescribed On
                                            </p>
                                            <p className="text-sm font-semibold text-slate-900">
                                                {formatDate(prescription.createdAt, "PPP p")}
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-slate-50 p-3.5">
                                            <p className="mb-1 text-[11px] text-slate-500">
                                                Appointment Status
                                            </p>
                                            <p className="text-sm font-semibold text-slate-900">
                                                {prescription.appointment?.status || "N/A"}
                                            </p>
                                        </div>
                                    </div>
                                </section>
                            </div>

                            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
                                    <FileText className="size-5 text-teal-700" />
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Prescription Instructions
                                    </h3>
                                </div>
                                <div className="space-y-4 p-5">
                                    <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-5">
                                        <div className="absolute inset-y-3 left-0 w-1 rounded-full bg-teal-600" />
                                        <p className="whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-700">
                                            {prescription.instructions}
                                        </p>
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {prescription.followUpDate && (
                                            <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-4">
                                                <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                                                    <CalendarCheck2 className="size-4 text-teal-700" />
                                                    Follow-up Date
                                                </div>
                                                <p className="text-sm font-semibold text-teal-800">
                                                    {formatDate(prescription.followUpDate, "PPP")}
                                                </p>
                                            </div>
                                        )}
                                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                                                <Clock3 className="size-4" />
                                                Prescription Created
                                            </div>
                                            <p className="text-sm font-semibold text-slate-900">
                                                {formatDate(prescription.createdAt, "PPP p")}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                                        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-slate-500" />
                                        <p className="text-xs leading-relaxed text-slate-500">
                                            This prescription is read-only and cannot be edited or deleted.
                                        </p>
                                    </div>
                                </div>
                            </section>
                        </div>

                        <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:px-8">
                            <p className="text-xs text-slate-400">
                                System-generated prescription copy
                            </p>
                            <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
                                <Button
                                    variant="outline"
                                    onClick={handleClose}
                                    className="h-10 rounded-xl border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700"
                                >
                                    Close
                                </Button>
                                <Button
                                    onClick={handleDownload}
                                    disabled={isDownloading || !doctor?.name}
                                    className="h-10 rounded-xl bg-[#0F766E] px-5 text-sm font-semibold text-white shadow-sm hover:bg-[#115E59]"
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
                )}
            </Dialog>
        </>
    );
}
