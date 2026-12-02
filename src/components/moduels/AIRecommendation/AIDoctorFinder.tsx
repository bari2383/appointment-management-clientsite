"use client";

import { useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import {
    Sparkles,
    Search,
    X,
    Loader2,
    Star,
    ArrowUpRight,
    Stethoscope,
    ShieldCheck,
    AlertTriangle,
    UserRound,
    CalendarCheck,
    CircleAlert,
    BriefcaseBusiness
} from "lucide-react";
import { IAIRecommendation } from "../../../../types/aiRecommendation.interface";
import { suggestDoctors } from "@/services/doctor/AiManagement";

const examples = [
    { label: "Headache", value: "I have a mild headache." },
    { label: "Skin Rash", value: "I have itchy skin and red rashes." },
    { label: "Knee Pain", value: "I have knee pain when walking." },
    { label: "Stomach Pain", value: "I have mild stomach pain and acidity." }
];

const AIDoctorSearch = () => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const triggerRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const restoringFocus = useRef(false);
    const titleId = useId();
    const symptomsId = useId();

    const [symptoms, setSymptoms] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState<IAIRecommendation | null>(null);

    const openModal = () => {
        if (restoringFocus.current || dialogRef.current?.open) return;

        dialogRef.current?.showModal();
        textareaRef.current?.focus();
    };

    const closeModal = () => {
        restoringFocus.current = true;
        dialogRef.current?.close();
        triggerRef.current?.focus({ preventScroll: true });
        restoringFocus.current = false;
    };

    const handleChange = (value: string) => {
        setSymptoms(value);
        setError("");
        setResult(null);
    };

    const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (loading || symptoms.trim().length < 5) return;

        setLoading(true);
        setError("");
        setResult(null);

        try {
            const response = await suggestDoctors(symptoms.trim());

            if (!response.success) {
                setError(response.message);
                return;
            }

            setResult(response.data);
        } catch {
            setError("Unable to find doctors. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* AI Search Trigger */}
            <div className="mx-auto w-full space-y-4">

                <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Find the Right{" "}
                            <span className="text-blue-600">Doctor</span>
                        </h3>

                        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-600 sm:text-sm">
                            <Sparkles className="size-4" />
                            AI Powered
                        </span>
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base lg:text-lg">
                        Not sure which doctor to visit? Describe your symptoms
                        to find a relevant specialist.
                    </p>
                </div>

                {/* Search Input */}
                <div className="group relative">
                    <div className="pointer-events-none absolute inset-y-0 left-5 flex items-center">
                        <Sparkles className="size-6 text-blue-600" />
                    </div>

                    <input
                        ref={triggerRef}
                        type="text"
                        readOnly
                        aria-label="Open AI Doctor Finder"
                        aria-haspopup="dialog"
                        placeholder="Describe your symptoms..."
                        onFocus={openModal}
                        onClick={openModal}
                        onKeyDown={event => {
                            if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                openModal();
                            }
                        }}
                        className="h-14 w-full cursor-pointer rounded-2xl border border-blue-200 bg-white pl-14 pr-14 text-base text-slate-700 shadow-sm outline-none transition-all placeholder:text-slate-400 hover:border-blue-400 hover:shadow-md focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 sm:h-16 sm:text-lg"
                    />

                    <Search className="pointer-events-none absolute right-5 top-1/2 size-6 -translate-y-1/2 text-blue-500 transition-colors group-hover:text-blue-700" />
                </div>

                <p className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
                    <ShieldCheck className="size-4 shrink-0 text-blue-600" />
                    AI-assisted doctor search, not medical diagnosis.
                </p>
            </div>

            {/* AI Search Modal */}
            <dialog
                ref={dialogRef}
                aria-labelledby={titleId}
                onCancel={event => {
                    event.preventDefault();
                    closeModal();
                }}
                onClick={event => {
                    if (event.target === event.currentTarget) {
                        closeModal();
                    }
                }}
                className="fixed inset-0 m-auto w-[calc(100%-24px)] max-w-2xl overflow-hidden rounded-3xl border border-blue-100 bg-white p-0 shadow-2xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm"
            >
                <div className="flex max-h-[88dvh] flex-col">

                    {/* Fixed Modal Header */}
                    <header className="flex shrink-0 items-center gap-4 border-b border-blue-100 bg-linear-to-r from-blue-50 to-white p-4 sm:p-6">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-blue-100/70 text-blue-600 sm:size-14">
                            <Sparkles className="size-7" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <h2
                                id={titleId}
                                className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
                            >
                                AI Doctor Finder
                            </h2>

                            <p className="mt-1 text-sm text-slate-500 sm:text-base">
                                Intelligent healthcare search
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={closeModal}
                            aria-label="Close dialog"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-blue-100 hover:text-blue-600"
                        >
                            <X className="size-6" />
                        </button>
                    </header>

                    {/* Scrollable Modal Body */}
                    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain p-4 sm:p-6">

                        {/* Search Form */}
                        <form onSubmit={handleSearch} className="space-y-4">
                            <label
                                htmlFor={symptomsId}
                                className="block text-lg font-semibold text-slate-800 sm:text-xl"
                            >
                                Describe the Symptoms
                            </label>

                            <div className="overflow-hidden rounded-2xl border border-slate-200 transition-all focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                                <textarea
                                    ref={textareaRef}
                                    id={symptomsId}
                                    value={symptoms}
                                    onChange={event => handleChange(event.target.value)}
                                    placeholder="Example: I have itchy skin and red rashes..."
                                    maxLength={500}
                                    disabled={loading}
                                    required
                                    rows={3}
                                    className="w-full resize-none bg-white p-4 text-base leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-60"
                                />

                                <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-4 py-3 text-xs text-slate-500 sm:text-sm">
                                    <span>English, বাংলা or Banglish</span>
                                    <span className="tabular-nums">
                                        {symptoms.length}/500
                                    </span>
                                </div>
                            </div>

                            {/* Quick Examples */}
                            <div>
                                <p className="mb-2.5 text-sm font-medium text-slate-500">
                                    Try an example
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {examples.map(example => (
                                        <button
                                            key={example.label}
                                            type="button"
                                            disabled={loading}
                                            onClick={() => handleChange(example.value)}
                                            className="rounded-full border border-blue-100 bg-blue-50/50 px-3.5 py-2 text-xs font-medium text-blue-600 transition-colors hover:border-blue-300 hover:bg-blue-100 hover:text-blue-800 disabled:opacity-50 sm:text-sm"
                                        >
                                            {example.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Search Button */}
                            <button
                                type="submit"
                                disabled={loading || symptoms.trim().length < 5}
                                className="flex h-13 w-full items-center justify-center gap-2.5 rounded-xl bg-blue-600 text-base font-semibold text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="size-5 animate-spin" />
                                        Finding doctors...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="size-5" />
                                        Find My Doctor
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Loading Skeleton */}
                        {loading && (
                            <div role="status" className="space-y-3">
                                <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm font-medium text-blue-700">
                                    <Loader2 className="size-5 shrink-0 animate-spin" />
                                    Analyzing symptoms and finding matching doctors...
                                </div>

                                {[1, 2, 3].map(item => (
                                    <div
                                        key={item}
                                        aria-hidden="true"
                                        className="flex animate-pulse gap-4 rounded-2xl border border-blue-100 p-4"
                                    >
                                        <div className="size-16 shrink-0 rounded-xl bg-blue-100" />

                                        <div className="flex-1 space-y-3">
                                            <div className="h-4 w-2/3 rounded bg-slate-200" />
                                            <div className="h-3 w-1/2 rounded bg-slate-100" />
                                            <div className="h-3 w-1/3 rounded bg-slate-100" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Request Error */}
                        {error && (
                            <div
                                role="alert"
                                className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
                            >
                                <CircleAlert className="size-5 shrink-0" />
                                {error}
                            </div>
                        )}

                        {/* Emergency Warning */}
                        {result?.status === "URGENT" && (
                            <div
                                role="alert"
                                className="rounded-2xl border border-red-200 bg-red-50 p-5"
                            >
                                <div className="flex items-center gap-3 text-lg font-bold text-red-800">
                                    <AlertTriangle className="size-6 shrink-0" />
                                    Immediate Medical Attention
                                </div>

                                <p className="mt-3 text-sm leading-relaxed text-red-700">
                                    {result.message}
                                </p>

                                <p className="mt-2 text-sm font-medium text-red-800">
                                    Contact your local emergency service or visit
                                    the nearest emergency department.
                                </p>
                            </div>
                        )}

                        {/* Other Response Status */}
                        {result &&
                            result.status !== "SUCCESS" &&
                            result.status !== "URGENT" && (
                                <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
                                    <div className="flex items-start gap-2 text-sm text-amber-800">
                                        <CircleAlert className="size-5 shrink-0" />
                                        {result.message}
                                    </div>

                                    <Link
                                        href="/consultation"
                                        onClick={closeModal}
                                        className="mt-3 inline-block text-sm font-semibold text-amber-900 underline"
                                    >
                                        Browse Doctors Manually
                                    </Link>
                                </div>
                            )}

                        {/* Successful Recommendation */}
                        {result?.status === "SUCCESS" && (
                            <div aria-live="polite" className="space-y-5">

                                {/* Detected Symptoms */}
                                <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 sm:p-5">
                                    <h3 className="text-lg font-bold text-blue-900">
                                        Detected Symptoms
                                    </h3>

                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {result.detectedSymptoms.map(symptom => (
                                            <span
                                                key={symptom}
                                                className="rounded-lg border border-blue-100 bg-white px-3 py-1.5 text-sm font-medium capitalize text-blue-700"
                                            >
                                                {symptom.replace(/_/g, " ")}
                                            </span>
                                        ))}
                                    </div>

                                    {/* Suggested Specialties */}
                                    <div className="mt-4 flex items-start gap-3 border-t border-blue-100 pt-4">
                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                                            <Stethoscope className="size-5" />
                                        </div>

                                        <div>
                                            <h3 className="text-lg font-bold text-blue-900">
                                                Suggested Specialties
                                            </h3>

                                            <p className="mt-1 text-sm leading-relaxed text-blue-700 sm:text-base">
                                                {result.recommendedSpecialties.join(" · ")}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Results Heading */}
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <h3 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                                        Recommended Doctors
                                    </h3>

                                    <span className="shrink-0 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-600">
                                        {result.totalDoctors} results
                                    </span>
                                </div>

                                {/* Doctor Cards */}
                                <div className="space-y-3">
                                    {result.doctors.map(doctor => (
                                        <article
                                            key={doctor.id}
                                            className="rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-[0_8px_24px_rgba(37,99,235,0.08)] sm:p-5"
                                        >
                                            <div className="flex items-start gap-4">

                                                {/* Doctor Image */}
                                                <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-blue-100 bg-blue-50 sm:size-20">
                                                    {doctor.profilePhoto ? (
                                                        <img
                                                            src={doctor.profilePhoto}
                                                            alt={doctor.name}
                                                            referrerPolicy="no-referrer"
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        <UserRound className="size-8 text-blue-600" />
                                                    )}
                                                </div>

                                                {/* Doctor Information */}
                                                <div className="min-w-0 flex-1">
                                                    <h4 className="text-lg font-bold text-slate-900 sm:text-xl">
                                                        {doctor.name}
                                                    </h4>

                                                    <p className="mt-1 text-sm font-semibold text-blue-600 sm:text-base">
                                                        {doctor.designation}
                                                    </p>

                                                    <p className="mt-1 text-sm text-slate-500">
                                                        {doctor.qualification}
                                                    </p>

                                                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
                                                        <span className="flex items-center gap-1.5">
                                                            <Star className="size-4 fill-amber-400 text-amber-400" />

                                                            <span className="font-semibold text-slate-700">
                                                                {Number(doctor.averageRating).toFixed(1)}
                                                            </span>

                                                            ({doctor.totalReviews})
                                                        </span>

                                                        <span className="flex items-center gap-1.5">
                                                            <BriefcaseBusiness className="size-4 text-blue-500" />
                                                            {doctor.experience} years
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Specialty Tags */}
                                            <div className="mt-4 flex flex-wrap gap-2">
                                                {doctor.doctorSpecialties.map(({ specialities }) => (
                                                    <span
                                                        key={specialities.id}
                                                        className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 sm:text-sm"
                                                    >
                                                        {specialities.title}
                                                    </span>
                                                ))}
                                            </div>

                                            {/* Card Footer */}
                                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                                <div>
                                                    <p className="text-sm font-medium text-slate-500">
                                                        Consultation Fee
                                                    </p>

                                                    <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                                                        {Number(doctor.appointmentFee).toLocaleString()}
                                                    </p>

                                                    {doctor.isAvailable ? (
                                                        <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-blue-600 sm:text-sm">
                                                            <CalendarCheck className="size-4" />
                                                            Schedule available
                                                        </div>
                                                    ) : (
                                                        <p className="mt-1.5 text-xs text-slate-400">
                                                            No available schedule
                                                        </p>
                                                    )}
                                                </div>

                                                <Link
                                                    href={`/consultation/${doctor.id}`}
                                                    onClick={closeModal}
                                                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                                                >
                                                    View Doctor
                                                    <ArrowUpRight className="size-4" />
                                                </Link>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Fixed Modal Footer */}
                    <footer className="shrink-0 space-y-2 border-t border-blue-100 bg-blue-50/60 px-4 py-4 text-center">
                        <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-600 sm:text-sm">
                            <ShieldCheck className="size-4 shrink-0 text-blue-600" />
                            AI-assisted search, not medical diagnosis.
                        </div>

                        <p className="text-xs leading-relaxed text-slate-500">
                            Development demo only. Use fictional symptoms.
                            For severe or sudden symptoms, seek urgent medical care.
                        </p>
                    </footer>
                </div>
            </dialog>
        </>
    );
};

export default AIDoctorSearch;