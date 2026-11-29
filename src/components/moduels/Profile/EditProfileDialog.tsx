"use client";

import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";

import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import {
    UserRoundPen,
    UserRound,
    Camera,
    Mail,
    Phone,
    MapPin,
    Stethoscope,
    GraduationCap,
    BriefcaseBusiness,
    Hospital,
    Wallet,
    ShieldCheck,
    UsersRound,
    Save,
    Loader2,
    ImagePlus,
    X,
    LockKeyhole,
    ContactRound,
    HeartPulse,
    AlertCircle,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import {
    useEffect,
    useRef,
    useState,
} from "react";

import type {
    FormEvent,
    ChangeEvent,
} from "react";

import { useRouter } from "next/navigation";
import { toast } from "sonner";


import type {
    IMyProfile,
    ProfileRole,
} from "../../../../types/profile.interface";
import { updateMyProfile } from "@/services/auth/auth.service";

interface EditProfileDialogProps {
    isOpen: boolean;
    onClose: () => void;
    user: IMyProfile;
}

interface ProfileFormData {
    name: string;
    contactNumber: string;
    address: string;
    registrationNumber: string;
    experience: string;
    gender: string;
    appointmentFee: string;
    qualification: string;
    currentWorkingPlace: string;
    designation: string;
}

/* ================= ROLE THEMES ================= */

const roleThemes = {
    ADMIN: {
        label: "Administrator",
        icon: ShieldCheck,
        gradient: "from-violet-600 via-purple-600 to-indigo-600",
        lightGradient: "from-violet-50 via-purple-50/60 to-indigo-50",
        light: "bg-violet-50",
        text: "text-violet-600",
        border: "border-violet-200",
        ring: "ring-violet-100",
        shadow: "shadow-violet-500/25",
        focus: "focus-visible:border-violet-500 focus-visible:ring-violet-500/15",
        hover: "hover:bg-violet-100 hover:text-violet-700",
    },

    DOCTOR: {
        label: "Medical Professional",
        icon: Stethoscope,
        gradient: "from-blue-600 via-indigo-600 to-cyan-500",
        lightGradient: "from-blue-50 via-indigo-50/60 to-cyan-50",
        light: "bg-blue-50",
        text: "text-blue-600",
        border: "border-blue-200",
        ring: "ring-blue-100",
        shadow: "shadow-blue-500/25",
        focus: "focus-visible:border-blue-500 focus-visible:ring-blue-500/15",
        hover: "hover:bg-blue-100 hover:text-blue-700",
    },

    PATIENT: {
        label: "Patient Account",
        icon: HeartPulse,
        gradient: "from-emerald-600 via-teal-500 to-cyan-500",
        lightGradient: "from-emerald-50 via-teal-50/60 to-cyan-50",
        light: "bg-emerald-50",
        text: "text-emerald-600",
        border: "border-emerald-200",
        ring: "ring-emerald-100",
        shadow: "shadow-emerald-500/25",
        focus: "focus-visible:border-emerald-500 focus-visible:ring-emerald-500/15",
        hover: "hover:bg-emerald-100 hover:text-emerald-700",
    },
};

type RoleTheme = (typeof roleThemes)[ProfileRole];

/* ================= INITIAL FORM DATA ================= */

const getInitialFormData = (
    user: IMyProfile
): ProfileFormData => {

    const profile =
        user.role === "DOCTOR"
            ? user.doctor
            : user.role === "ADMIN"
                ? user.admin
                : user.patient;

    const doctor =
        user.role === "DOCTOR"
            ? user.doctor
            : null;

    return {
        name: profile?.name || "",
        contactNumber: profile?.contactNumber || "",
        address: profile?.address || "",

        registrationNumber:
            doctor?.registrationNumber || "",

        experience:
            doctor?.experience != null
                ? String(doctor.experience)
                : "",

        gender: doctor?.gender || "",

        appointmentFee:
            doctor?.appointmentFee != null
                ? String(doctor.appointmentFee)
                : "",

        qualification:
            doctor?.qualification || "",

        currentWorkingPlace:
            doctor?.currentWorkingPlace || "",

        designation:
            doctor?.designation || "",
    };
};

/* ================= REUSABLE FORM FIELD ================= */

interface FormFieldProps {
    icon: LucideIcon;
    label: string;
    name: string;
    value: string;
    placeholder?: string;
    type?: string;
    required?: boolean;
    disabled?: boolean;
    min?: number;
    step?: string;
    maxLength?: number;
    theme: RoleTheme;
    onChange?: (value: string) => void;
}

const FormField = ({
    icon: Icon,
    label,
    name,
    value,
    placeholder,
    type = "text",
    required = false,
    disabled = false,
    min,
    step,
    maxLength,
    theme,
    onChange,
}: FormFieldProps) => {
    return (
        <div className="min-w-0 space-y-2">

            <Label
                htmlFor={`edit-profile-${name}`}
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-700"
            >
                {label}

                {required && (
                    <span className="text-rose-500">*</span>
                )}
            </Label>

            <div className="group relative">

                <Icon
                    className={`pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:${theme.text}`}
                />

                <Input
                    id={`edit-profile-${name}`}
                    name={name}
                    type={type}
                    value={value}
                    placeholder={placeholder}
                    required={required}
                    disabled={disabled}
                    min={min}
                    step={step}
                    maxLength={maxLength}
                    onChange={(event) =>
                        onChange?.(event.target.value)
                    }
                    className={`h-12 w-full rounded-xl border-slate-200 bg-slate-50/70 pl-10 pr-3 text-sm text-slate-800 shadow-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus-visible:bg-white focus-visible:ring-4 ${theme.focus} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 disabled:opacity-100`}
                />

                {disabled && (
                    <LockKeyhole className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                )}

            </div>

        </div>
    );
};

/* ================= SECTION TITLE ================= */

interface FormSectionProps {
    icon: LucideIcon;
    title: string;
    description: string;
    theme: RoleTheme;
}

const FormSection = ({
    icon: Icon,
    title,
    description,
    theme,
}: FormSectionProps) => {
    return (
        <div className="flex items-start gap-3">

            <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl border ${theme.border} ${theme.light} ${theme.text}`}
            >
                <Icon className="size-5" />
            </div>

            <div className="space-y-1">

                <h3 className="text-base font-bold tracking-tight text-slate-900">
                    {title}
                </h3>

                <p className="text-xs leading-relaxed text-slate-500">
                    {description}
                </p>

            </div>

        </div>
    );
};

/* ================= MAIN EDIT PROFILE DIALOG ================= */

export default function EditProfileDialog({
    isOpen,
    onClose,
    user,
}: EditProfileDialogProps) {

    const router = useRouter();

    const fileInputRef = useRef<HTMLInputElement>(null);
    const submittingRef = useRef(false);

    const role = user.role;

    const theme = roleThemes[role];

    const isDoctor = role === "DOCTOR";

    const profile =
        role === "DOCTOR"
            ? user.doctor
            : role === "ADMIN"
                ? user.admin
                : user.patient;

    const [formData, setFormData] =
        useState<ProfileFormData>(
            () => getInitialFormData(user)
        );

    const [selectedFile, setSelectedFile] =
        useState<File | null>(null);

    const [previewUrl, setPreviewUrl] =
        useState<string | null>(null);

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    /* ================= RESET FORM ================= */

    useEffect(() => {
        if (isOpen) {
            setFormData(getInitialFormData(user));
            setSelectedFile(null);
            setError(null);
        }
    }, [isOpen, user]);

    /* ================= IMAGE PREVIEW ================= */

    useEffect(() => {

        if (!selectedFile) {
            setPreviewUrl(null);
            return;
        }

        const objectUrl =
            URL.createObjectURL(selectedFile);

        setPreviewUrl(objectUrl);

        return () => {
            URL.revokeObjectURL(objectUrl);
        };

    }, [selectedFile]);

    if (!theme || !profile) {
        return null;
    }

    const RoleIcon = theme.icon;

    const initials = formData.name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    /* ================= HANDLE FIELD CHANGE ================= */

    const updateField = (
        key: keyof ProfileFormData,
        value: string
    ) => {

        setFormData((previous) => ({
            ...previous,
            [key]: value,
        }));

        setError(null);
    };

    /* ================= IMAGE CHANGE ================= */

    const handleFileChange = (
        event: ChangeEvent<HTMLInputElement>
    ) => {

        const file = event.target.files?.[0];

        // Allow the same file to be selected again
        event.target.value = "";

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.error(
                "Please select a JPG, PNG or WebP image."
            );
            return;
        }

        const maxSize = 2 * 1024 * 1024;

        if (file.size > maxSize) {
            toast.error(
                "Image size must be less than or equal to 2 MB."
            );
            return;
        }

        setSelectedFile(file);
        setError(null);
    };

    const handleRemoveSelectedFile = () => {

        setSelectedFile(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    /* ================= CHECK FORM CHANGES ================= */

    const initialData = getInitialFormData(user);

    const hasChanges =
        selectedFile !== null ||
        Object.keys(formData).some((key) => {

            const field =
                key as keyof ProfileFormData;

            return (
                formData[field].trim() !==
                initialData[field].trim()
            );
        });

    /* ================= VALIDATION ================= */

    const validateForm = () => {

        if (formData.name.trim().length < 2) {
            return "Full name must contain at least 2 characters.";
        }

        if (
            formData.contactNumber.trim() &&
            !/^\+?[\d\s().-]{7,20}$/.test(
                formData.contactNumber.trim()
            )
        ) {
            return "Please enter a valid contact number.";
        }

        if (isDoctor) {

            const experience =
                Number(formData.experience);

            const appointmentFee =
                Number(formData.appointmentFee);

            if (
                formData.experience.trim() === "" ||
                !Number.isInteger(experience) ||
                experience < 0
            ) {
                return "Please enter a valid number of years of experience.";
            }

            if (
                formData.appointmentFee.trim() === "" ||
                !Number.isFinite(appointmentFee) ||
                appointmentFee < 0
            ) {
                return "Please enter a valid appointment fee.";
            }

            if (
                !["MALE", "FEMALE"].includes(
                    formData.gender
                )
            ) {
                return "Please select a valid gender.";
            }

            if (!formData.registrationNumber.trim()) {
                return "Registration number is required.";
            }

            if (!formData.qualification.trim()) {
                return "Qualification is required.";
            }

            if (!formData.designation.trim()) {
                return "Designation is required.";
            }

            if (!formData.currentWorkingPlace.trim()) {
                return "Current workplace is required.";
            }
        }

        return null;
    };

    /* ================= HANDLE SUBMIT ================= */

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        if (submittingRef.current) return;

        if (!hasChanges) {
            toast.info("No changes to save.");
            return;
        }

        if (user.status !== "ACTIVE") {
            setError(
                "Your account must be active to update your profile."
            );
            return;
        }

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        submittingRef.current = true;
        setIsSubmitting(true);
        setError(null);

        try {

            const payload = new FormData();

            const commonFields: (keyof ProfileFormData)[] = [
                "name",
                "contactNumber",
                "address",
            ];

            const doctorFields: (keyof ProfileFormData)[] = [
                "registrationNumber",
                "experience",
                "gender",
                "appointmentFee",
                "qualification",
                "currentWorkingPlace",
                "designation",
            ];

            const allowedFields = isDoctor
                ? [...commonFields, ...doctorFields]
                : commonFields;

            // Send only changed and permitted fields
            allowedFields.forEach((field) => {

                const newValue = formData[field].trim();

                const oldValue = initialData[field].trim();

                if (newValue !== oldValue) {
                    payload.append(field, newValue);
                }
            });

            // Append optional profile photo
            if (selectedFile) {
                payload.append("file", selectedFile);
            }

            const result = await updateMyProfile(payload);

            if (!result?.success) {

                const message =
                    result?.message ||
                    "Unable to update your profile.";

                setError(message);

                toast.error(message);

                return;
            }

            toast.success(
                result.message ||
                "Profile updated successfully!"
            );

            onClose();

            router.refresh();

        } catch (error) {

            console.error(
                "Profile update failed:",
                error
            );

            setError(
                "Something went wrong. Please try again."
            );

            toast.error("Profile update failed.");

        } finally {

            submittingRef.current = false;
            setIsSubmitting(false);
        }
    };

    /* ================= CLOSE DIALOG ================= */

    const handleClose = () => {
        if (submittingRef.current) return;

        setError(null);
        setSelectedFile(null);

        onClose();
    };

    return (
        <Dialog
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) handleClose();
            }}
        >

            <DialogContent
                showCloseButton={false}
                onEscapeKeyDown={(event) => {
                    if (isSubmitting) {
                        event.preventDefault();
                    }
                }}
                onInteractOutside={(event) => {
                    if (isSubmitting) {
                        event.preventDefault();
                    }
                }}
                className="flex max-h-[90dvh] w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-0 shadow-2xl sm:max-w-2xl lg:max-w-3xl"
            >

                {/* ================= GRADIENT HEADER ================= */}

                <div
                    className={`relative isolate shrink-0 overflow-hidden border-b ${theme.border} bg-linear-to-br ${theme.lightGradient} px-5 py-6 sm:px-7`}
                >

                    {/* Top Accent */}

                    <div
                        className={`absolute inset-x-0 top-0 h-1 bg-linear-to-r ${theme.gradient}`}
                    />

                    {/* Background Decoration */}

                    <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-linear-to-br ${theme.gradient} opacity-10 blur-3xl`}
                    />

                    <RoleIcon
                        aria-hidden="true"
                        className={`pointer-events-none absolute -bottom-10 right-8 size-40 rotate-12 ${theme.text} opacity-[0.05]`}
                    />

                    <div className="relative flex items-start gap-3.5">

                        <div
                            className={`flex size-13 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br ${theme.gradient} text-white shadow-lg ${theme.shadow} ring-4 ring-white/80`}
                        >

                            <UserRoundPen className="size-6" />

                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">

                            <DialogTitle className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
                                Edit Your Profile
                            </DialogTitle>

                            <DialogDescription className="max-w-md text-xs leading-relaxed text-slate-500 sm:text-sm">

                                Update your personal
                                {isDoctor
                                    ? " and professional"
                                    : ""}{" "}
                                information to keep your profile up to date.

                            </DialogDescription>

                            <div
                                className={`inline-flex items-center gap-1.5 rounded-full border ${theme.border} bg-white/80 px-2.5 py-1 text-[11px] font-semibold ${theme.text}`}
                            >

                                <RoleIcon className="size-3" />

                                {theme.label}

                            </div>

                        </div>

                        {/* Close Button */}

                        <button
                            type="button"
                            aria-label="Close dialog"
                            disabled={isSubmitting}
                            onClick={handleClose}
                            className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-slate-500 shadow-sm transition-colors hover:bg-rose-50 hover:text-rose-500 disabled:opacity-50"
                        >

                            <X className="size-4" />

                        </button>

                    </div>

                </div>

                {/* ================= EDIT FORM ================= */}

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >

                    {/* Scrollable Form Content */}

                    <div className="min-h-0 flex-1 space-y-7 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7">

                        {/* ================= PROFILE PHOTO ================= */}

                        <div
                            className={`relative overflow-hidden rounded-2xl border ${theme.border} bg-linear-to-br ${theme.lightGradient} p-4 sm:p-5`}
                        >

                            <div className="flex flex-col items-center gap-5 sm:flex-row">

                                {/* Avatar Preview */}

                                <div className="relative shrink-0">

                                    <Avatar
                                        className={`size-24 rounded-[1.5rem]! border-4 border-white ${theme.light} shadow-lg ring-1 ${theme.ring} sm:size-28`}
                                    >

                                        {(previewUrl ||
                                            profile.profilePhoto) && (

                                                <AvatarImage
                                                    src={
                                                        previewUrl ||
                                                        profile.profilePhoto ||
                                                        undefined
                                                    }
                                                    alt={formData.name}
                                                    className="object-cover object-top"
                                                />

                                            )}

                                        <AvatarFallback
                                            className={`rounded-none! bg-linear-to-br ${theme.gradient} text-3xl font-bold text-white`}
                                        >

                                            {initials || (
                                                <UserRound className="size-10" />
                                            )}

                                        </AvatarFallback>

                                    </Avatar>

                                    <button
                                        type="button"
                                        aria-label="Choose profile photo"
                                        disabled={isSubmitting}
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        className={`absolute -bottom-1 -right-1 flex size-9 items-center justify-center rounded-xl border-[3px] border-white bg-linear-to-br ${theme.gradient} text-white shadow-md transition-transform hover:scale-105 disabled:opacity-50`}
                                    >

                                        <Camera className="size-4" />

                                    </button>

                                </div>

                                {/* Upload Information */}

                                <div className="min-w-0 flex-1 space-y-3 text-center sm:text-left">

                                    <div className="space-y-1">

                                        <h3 className="text-base font-bold text-slate-900">
                                            Profile Photo
                                        </h3>

                                        <p className="text-xs leading-relaxed text-slate-500">
                                            Choose a clear profile picture.
                                            JPG, PNG or WebP. Maximum 2 MB.
                                        </p>

                                    </div>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        disabled={isSubmitting}
                                        onChange={handleFileChange}
                                    />

                                    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">

                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={isSubmitting}
                                            onClick={() =>
                                                fileInputRef.current?.click()
                                            }
                                            className={`h-9 rounded-lg ${theme.border} bg-white ${theme.text} shadow-sm ${theme.hover}`}
                                        >

                                            <ImagePlus className="size-4" />

                                            Change Photo

                                        </Button>

                                        {selectedFile && (

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                disabled={isSubmitting}
                                                onClick={
                                                    handleRemoveSelectedFile
                                                }
                                                className="h-9 rounded-lg text-rose-500 hover:bg-rose-50 hover:text-rose-600"
                                            >

                                                <X className="size-4" />

                                                Undo

                                            </Button>

                                        )}

                                    </div>

                                    {selectedFile && (
                                        <p className={`wrap-break-word text-xs font-medium ${theme.text}`}>

                                            Selected: {selectedFile.name}

                                        </p>
                                    )}

                                </div>

                            </div>

                        </div>

                        {/* ================= PERSONAL INFORMATION ================= */}

                        <section className="space-y-5">

                            <FormSection
                                icon={ContactRound}
                                title="Personal Information"
                                description="Manage your basic profile and contact information."
                                theme={theme}
                            />

                            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">

                                <FormField
                                    icon={UserRound}
                                    label="Full Name"
                                    name="name"
                                    value={formData.name}
                                    placeholder="Enter full name"
                                    required
                                    maxLength={100}
                                    disabled={isSubmitting}
                                    theme={theme}
                                    onChange={(value) =>
                                        updateField("name", value)
                                    }
                                />

                                <div className="space-y-1.5">

                                    <FormField
                                        icon={Mail}
                                        label="Email Address"
                                        name="email"
                                        type="email"
                                        value={user.email}
                                        disabled
                                        theme={theme}
                                    />

                                    <p className="flex items-center gap-1 text-[11px] text-slate-400">

                                        <LockKeyhole className="size-3" />

                                        Email cannot be changed here.

                                    </p>

                                </div>

                                <FormField
                                    icon={Phone}
                                    label="Contact Number"
                                    name="contactNumber"
                                    type="tel"
                                    value={formData.contactNumber}
                                    placeholder="Enter contact number"
                                    maxLength={20}
                                    disabled={isSubmitting}
                                    theme={theme}
                                    onChange={(value) =>
                                        updateField(
                                            "contactNumber",
                                            value
                                        )
                                    }
                                />

                                <FormField
                                    icon={MapPin}
                                    label="Address"
                                    name="address"
                                    value={formData.address}
                                    placeholder="Enter your address"
                                    disabled={isSubmitting}
                                    theme={theme}
                                    onChange={(value) =>
                                        updateField(
                                            "address",
                                            value
                                        )
                                    }
                                />

                            </div>

                        </section>

                        {/* ================= DOCTOR INFORMATION ================= */}

                        {isDoctor && (

                            <>

                                <div className="h-px bg-linear-to-r from-transparent via-slate-200 to-transparent" />

                                <section className="space-y-5">

                                    <FormSection
                                        icon={Stethoscope}
                                        title="Professional Information"
                                        description="Update your medical credentials and consultation details."
                                        theme={theme}
                                    />

                                    <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">

                                        {/* Designation */}

                                        <FormField
                                            icon={Stethoscope}
                                            label="Designation"
                                            name="designation"
                                            value={formData.designation}
                                            placeholder="e.g. Assistant Professor"
                                            required
                                            disabled={isSubmitting}
                                            theme={theme}
                                            onChange={(value) =>
                                                updateField(
                                                    "designation",
                                                    value
                                                )
                                            }
                                        />

                                        {/* Qualification */}

                                        <FormField
                                            icon={GraduationCap}
                                            label="Qualification"
                                            name="qualification"
                                            value={formData.qualification}
                                            placeholder="e.g. MBBS, FCPS"
                                            required
                                            disabled={isSubmitting}
                                            theme={theme}
                                            onChange={(value) =>
                                                updateField(
                                                    "qualification",
                                                    value
                                                )
                                            }
                                        />

                                        {/* Registration Number */}

                                        <FormField
                                            icon={ShieldCheck}
                                            label="Registration Number"
                                            name="registrationNumber"
                                            value={formData.registrationNumber}
                                            placeholder="Enter registration number"
                                            required
                                            disabled={isSubmitting}
                                            theme={theme}
                                            onChange={(value) =>
                                                updateField(
                                                    "registrationNumber",
                                                    value
                                                )
                                            }
                                        />

                                        {/* Gender */}

                                        <div className="space-y-2">

                                            <Label
                                                htmlFor="edit-profile-gender"
                                                className="flex items-center gap-1.5 text-sm font-semibold text-slate-700"
                                            >

                                                Gender

                                                <span className="text-rose-500">*</span>

                                            </Label>

                                            <div className="relative">

                                                <UsersRound className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-slate-400" />

                                                <Select
                                                    value={formData.gender}
                                                    disabled={isSubmitting}
                                                    onValueChange={(value) =>
                                                        updateField(
                                                            "gender",
                                                            value
                                                        )
                                                    }
                                                >

                                                    <SelectTrigger
                                                        id="edit-profile-gender"
                                                        className="h-12! w-full rounded-xl border-slate-200 bg-slate-50/70 pl-10 text-sm shadow-none focus:ring-4 focus:ring-blue-500/10"
                                                    >

                                                        <SelectValue placeholder="Select gender" />

                                                    </SelectTrigger>

                                                    <SelectContent className="rounded-xl border-blue-100 p-1.5 shadow-xl">

                                                        <SelectItem
                                                            value="MALE"
                                                            className="rounded-lg py-3 focus:bg-blue-50"
                                                        >
                                                            Male
                                                        </SelectItem>

                                                        <SelectItem
                                                            value="FEMALE"
                                                            className="rounded-lg py-3 focus:bg-blue-50"
                                                        >
                                                            Female
                                                        </SelectItem>

                                                    </SelectContent>

                                                </Select>

                                            </div>

                                        </div>

                                        {/* Experience */}

                                        <FormField
                                            icon={BriefcaseBusiness}
                                            label="Experience (Years)"
                                            name="experience"
                                            type="number"
                                            min={0}
                                            step="1"
                                            value={formData.experience}
                                            placeholder="Enter experience"
                                            required
                                            disabled={isSubmitting}
                                            theme={theme}
                                            onChange={(value) =>
                                                updateField(
                                                    "experience",
                                                    value
                                                )
                                            }
                                        />

                                        {/* Appointment Fee */}

                                        <FormField
                                            icon={Wallet}
                                            label="Appointment Fee"
                                            name="appointmentFee"
                                            type="number"
                                            min={0}
                                            step="0.01"
                                            value={formData.appointmentFee}
                                            placeholder="Enter appointment fee"
                                            required
                                            disabled={isSubmitting}
                                            theme={theme}
                                            onChange={(value) =>
                                                updateField(
                                                    "appointmentFee",
                                                    value
                                                )
                                            }
                                        />

                                        {/* Current Workplace */}

                                        <div className="sm:col-span-2">

                                            <FormField
                                                icon={Hospital}
                                                label="Current Workplace"
                                                name="currentWorkingPlace"
                                                value={formData.currentWorkingPlace}
                                                placeholder="Enter hospital or medical institution"
                                                required
                                                disabled={isSubmitting}
                                                theme={theme}
                                                onChange={(value) =>
                                                    updateField(
                                                        "currentWorkingPlace",
                                                        value
                                                    )
                                                }
                                            />

                                        </div>

                                    </div>

                                </section>

                            </>

                        )}

                        {/* ================= SECURITY NOTE ================= */}

                        <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">

                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">

                                <ShieldCheck className="size-5" />

                            </div>

                            <div className="space-y-1">

                                <h4 className="text-xs font-bold text-blue-800">

                                    Your Profile Information

                                </h4>

                                <p className="text-xs leading-relaxed text-blue-700/80">

                                    Your account role, email address and
                                    account status cannot be modified
                                    from this form.

                                </p>

                            </div>

                        </div>

                        {/* ================= ERROR MESSAGE ================= */}

                        {error && (

                            <div
                                role="alert"
                                className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4"
                            >

                                <AlertCircle className="mt-0.5 size-5 shrink-0 text-rose-500" />

                                <div className="space-y-1">

                                    <p className="text-sm font-semibold text-rose-700">

                                        Unable to save changes

                                    </p>

                                    <p className="text-xs leading-relaxed text-rose-600">

                                        {error}

                                    </p>

                                </div>

                            </div>

                        )}

                    </div>

                    {/* ================= STICKY FOOTER ================= */}

                    <div className="shrink-0 border-t border-slate-200 bg-white px-5 py-4 shadow-[0_-10px_30px_-20px_rgba(15,23,42,0.2)] sm:px-7">

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                            {/* Unsaved Changes Indicator */}

                            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">

                                <span
                                    className={`size-2 rounded-full ${hasChanges
                                            ? "bg-amber-500"
                                            : "bg-emerald-500"
                                        }`}
                                />

                                {hasChanges
                                    ? "You have unsaved changes"
                                    : "No unsaved changes"}

                            </div>

                            <div className="flex items-center gap-3">

                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={isSubmitting}
                                    onClick={handleClose}
                                    className="h-11 flex-1 rounded-xl border-slate-200 px-5 font-semibold text-slate-600 hover:bg-slate-100 sm:flex-none"
                                >

                                    Cancel

                                </Button>

                                <Button
                                    type="submit"
                                    disabled={
                                        isSubmitting ||
                                        !hasChanges ||
                                        user.status !== "ACTIVE"
                                    }
                                    className={`group h-11 flex-1 gap-2 rounded-xl bg-linear-to-r ${theme.gradient} px-6 font-semibold text-white shadow-lg ${theme.shadow} transition-all duration-300 hover:brightness-110 active:scale-[0.98] disabled:opacity-50 sm:flex-none`}
                                >

                                    {isSubmitting ? (

                                        <>

                                            <Loader2 className="size-4 animate-spin" />

                                            Saving Changes...

                                        </>

                                    ) : (

                                        <>

                                            <Save className="size-4" />

                                            Save Changes

                                        </>

                                    )}

                                </Button>

                            </div>

                        </div>

                    </div>

                </form>

            </DialogContent>

        </Dialog>
    );
}