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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    UserRound,
    UserRoundPen,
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
    AlertCircle,
    Plus,
    RotateCcw,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { IMyProfile } from "../../../../types/profile.interface";
import { updateDoctor } from "@/services/auth/auth.service";

interface Specialty {
    id: string;
    title: string;
}

interface EditDoctorProfileDialogProps {
    isOpen: boolean;
    onClose: () => void;
    user: IMyProfile;
    specialties?: Specialty[];
}

interface DoctorFormData {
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

const getInitialFormData = (
    user: IMyProfile
): DoctorFormData => {
    const doctor = user.doctor;

    return {
        name: doctor?.name ?? "",
        contactNumber: doctor?.contactNumber ?? "",
        address: doctor?.address ?? "",
        registrationNumber: doctor?.registrationNumber ?? "",
        experience: doctor?.experience != null
            ? String(doctor.experience)
            : "",
        gender: doctor?.gender ?? "",
        appointmentFee: doctor?.appointmentFee != null
            ? String(doctor.appointmentFee)
            : "",
        qualification: doctor?.qualification ?? "",
        currentWorkingPlace: doctor?.currentWorkingPlace ?? "",
        designation: doctor?.designation ?? "",
    };
};

const getCurrentSpecialties = (
    user: IMyProfile
): Specialty[] => {
    if (
        user.role !== "DOCTOR" ||
        !Array.isArray(user.doctor?.doctorSpecialties)
    ) {
        return [];
    }

    return user.doctor.doctorSpecialties.map(
        ({ specialities }) => ({
            id: specialities.id,
            title: specialities.title,
        })
    );
};

const getInitialSpecialtyIds = (
    user: IMyProfile
): string[] => {
    return [
        ...new Set(
            getCurrentSpecialties(user).map(item => item.id)
        ),
    ];
};

/* Reusable Form Field */

interface FormFieldProps {
    icon: LucideIcon;
    label: string;
    name: string;
    value: string;
    placeholder?: string;
    type?: string;
    required?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    min?: number;
    step?: string;
    maxLength?: number;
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
    readOnly = false,
    min,
    step,
    maxLength,
    onChange,
}: FormFieldProps) => {
    return (
        <div className="min-w-0 space-y-2">
            <Label
                htmlFor={`doctor-edit-${name}`}
                className="flex items-center gap-1.5 text-sm font-semibold text-slate-700"
            >
                {label}
                {required && (
                    <span className="text-rose-500">*</span>
                )}
            </Label>

            <div className="group relative">
                <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-600" />

                <Input
                    id={`doctor-edit-${name}`}
                    name={name}
                    type={type}
                    value={value}
                    placeholder={placeholder}
                    required={required}
                    disabled={disabled}
                    readOnly={readOnly}
                    min={min}
                    step={step}
                    maxLength={maxLength}
                    onChange={event =>
                        onChange?.(event.target.value)
                    }
                    className="h-12 w-full rounded-xl border-slate-200 bg-slate-50/70 pl-10 pr-9 text-sm text-slate-800 shadow-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus-visible:border-blue-500 focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 read-only:bg-slate-100"
                />

                {readOnly && (
                    <LockKeyhole className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                )}
            </div>
        </div>
    );
};

/* Section Header */

const FormSection = ({
    icon: Icon,
    title,
    description,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
}) => {
    return (
        <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
                <Icon className="size-5" />
            </div>

            <div className="min-w-0 space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                    {title}
                </h3>

                <p className="text-xs leading-relaxed text-slate-500">
                    {description}
                </p>
            </div>
        </div>
    );
};

/* Main Doctor Profile Dialog */

export default function EditDoctorProfileDialog({
    isOpen,
    onClose,
    user,
    specialties,
}: EditDoctorProfileDialogProps) {
    const router = useRouter();

    const fileInputRef = useRef<HTMLInputElement>(null);
    const submittingRef = useRef(false);

    const doctor = user.doctor;

    const [formData, setFormData] = useState<DoctorFormData>(
        () => getInitialFormData(user)
    );

    const [selectedSpecialtyIds, setSelectedSpecialtyIds] =
        useState<string[]>(() => getInitialSpecialtyIds(user));

    const [selectedFile, setSelectedFile] =
        useState<File | null>(null);

    const [previewUrl, setPreviewUrl] =
        useState<string | null>(null);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /* Specialty Data */

    const specialtyList: Specialty[] = Array.isArray(specialties)
        ? specialties
        : [];

    const currentSpecialties = getCurrentSpecialties(user);

    const initialSpecialtyIds = getInitialSpecialtyIds(user);

    const canEditSpecialties =
        user.role === "DOCTOR" &&
        Array.isArray(doctor?.doctorSpecialties) &&
        Array.isArray(specialties);

    const specialtyMap = new Map<string, Specialty>(
        [...currentSpecialties, ...specialtyList].map(
            item => [item.id, item]
        )
    );

    const availableSpecialties = specialtyList.filter(
        item => !selectedSpecialtyIds.includes(item.id)
    );

    const addedSpecialties = selectedSpecialtyIds.filter(
        id => !initialSpecialtyIds.includes(id)
    );

    const removedSpecialties = initialSpecialtyIds.filter(
        id => !selectedSpecialtyIds.includes(id)
    );

    const hasSpecialtyChanges =
        canEditSpecialties &&
        (
            addedSpecialties.length > 0 ||
            removedSpecialties.length > 0
        );

    /* Reset Form */

    useEffect(() => {
        if (!isOpen) return;

        setFormData(getInitialFormData(user));
        setSelectedSpecialtyIds(getInitialSpecialtyIds(user));
        setSelectedFile(null);
        setError(null);
    }, [isOpen, user]);

    /* Image Preview */

    useEffect(() => {
        if (!selectedFile) {
            setPreviewUrl(null);
            return;
        }

        const objectUrl = URL.createObjectURL(selectedFile);

        setPreviewUrl(objectUrl);

        return () => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [selectedFile]);

    /* Doctor Role Guard */

    if (user.role !== "DOCTOR" || !doctor) {
        return null;
    }

    const initials = formData.name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map(word => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    /* Update Form Field */

    const updateField = (
        key: keyof DoctorFormData,
        value: string
    ) => {
        setFormData(previous => ({
            ...previous,
            [key]: value,
        }));

        setError(null);
    };

    /* Add Specialty */

    const addSpecialty = (specialtyId: string) => {
        if (
            !specialtyId ||
            isSubmitting ||
            !canEditSpecialties ||
            !specialtyList.some(item => item.id === specialtyId)
        ) {
            return;
        }

        setSelectedSpecialtyIds(previous =>
            previous.includes(specialtyId)
                ? previous
                : [...previous, specialtyId]
        );

        setError(null);
    };

    /* Remove Specialty */

    const removeSpecialty = (specialtyId: string) => {
        if (isSubmitting || !canEditSpecialties) return;

        setSelectedSpecialtyIds(previous =>
            previous.filter(id => id !== specialtyId)
        );

        setError(null);
    };

    /* Reset Specialties */

    const resetSpecialties = () => {
        setSelectedSpecialtyIds(getInitialSpecialtyIds(user));
        setError(null);
    };

    /* Profile Photo */

    const handleFileChange = (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        event.target.value = "";

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.error("Please select a JPG, PNG or WebP image.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error("Image size must not exceed 2 MB.");
            return;
        }

        setSelectedFile(file);
        setError(null);
    };

    /* Detect Changes */

    const initialData = getInitialFormData(user);

    const changedFields = (
        Object.keys(formData) as (keyof DoctorFormData)[]
    ).filter(
        key =>
            formData[key].trim() !==
            initialData[key].trim()
    );

    const hasChanges =
        changedFields.length > 0 ||
        hasSpecialtyChanges ||
        selectedFile !== null;

    /* Validation */

    const validateForm = () => {
        if (formData.name.trim().length < 2) {
            return "Please enter a valid full name.";
        }

        if (
            formData.contactNumber.trim() &&
            !/^\+?[\d\s().-]{7,20}$/.test(
                formData.contactNumber.trim()
            )
        ) {
            return "Please enter a valid contact number.";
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

        if (!["MALE", "FEMALE"].includes(formData.gender)) {
            return "Please select a valid gender.";
        }

        const experience = Number(formData.experience);

        if (
            !formData.experience.trim() ||
            !Number.isInteger(experience) ||
            experience < 0
        ) {
            return "Please enter a valid number of years of experience.";
        }

        const appointmentFee = Number(formData.appointmentFee);

        if (
            !formData.appointmentFee.trim() ||
            !Number.isFinite(appointmentFee) ||
            appointmentFee < 0
        ) {
            return "Please enter a valid appointment fee.";
        }

        if (
            hasSpecialtyChanges &&
            selectedSpecialtyIds.length === 0
        ) {
            return "Please select at least one medical specialty.";
        }

        return null;
    };

    /* Submit Doctor Profile */

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (submittingRef.current) return;

        if (user.status !== "ACTIVE") {
            setError("Your account must be active to update your profile.");
            return;
        }

        if (!hasChanges) {
            toast.info("No changes to save.");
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

            // Send only changed profile fields
            changedFields.forEach(key => {
                payload.append(key, formData[key].trim());
            });

            // Send newly added and removed specialty IDs
            if (hasSpecialtyChanges) {
                addedSpecialties.forEach(id => {
                    payload.append("specialties", id);
                });

                removedSpecialties.forEach(id => {
                    payload.append("removeSpecialties", id);
                });
            }

            // Send optional profile photo
            if (selectedFile) {
                payload.append("file", selectedFile);
            }

            const result = await updateDoctor(doctor.id, payload);

            if (!result?.success) {
                const message =
                    result?.message ||
                    "Unable to update your doctor profile.";

                setError(message);
                toast.error(message);
                return;
            }

            toast.success(
                result.message ||
                "Doctor profile updated successfully!"
            );

            onClose();
            router.refresh();

        } catch (error: unknown) {
            console.error("Doctor profile update failed:", error);

            setError(
                "Something went wrong. Please try again."
            );

            toast.error("Doctor profile update failed.");

        } finally {
            submittingRef.current = false;
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        if (submittingRef.current) return;

        setSelectedFile(null);
        setError(null);
        onClose();
    };

    return (
        <Dialog
            open={isOpen}
            onOpenChange={open => {
                if (!open) handleClose();
            }}
        >
            <DialogContent
                showCloseButton={false}
                onEscapeKeyDown={event => {
                    if (isSubmitting) event.preventDefault();
                }}
                onInteractOutside={event => {
                    if (isSubmitting) event.preventDefault();
                }}
                className="flex max-h-[92dvh] w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-0 shadow-2xl sm:max-w-2xl lg:max-w-3xl"
            >
                {/* Header */}

                <div className="relative isolate shrink-0 overflow-hidden border-b border-blue-100 bg-linear-to-br from-blue-50 via-indigo-50/60 to-cyan-50 px-5 py-6 sm:px-7">
                    <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-blue-600 via-indigo-600 to-cyan-500" />

                    <Stethoscope
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-10 right-8 size-40 rotate-12 text-blue-600 opacity-[0.05]"
                    />

                    <div className="relative flex items-start gap-3.5">
                        <div className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 ring-4 ring-white/80">
                            <UserRoundPen className="size-6" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                            <DialogTitle className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
                                Edit Doctor Profile
                            </DialogTitle>

                            <DialogDescription className="max-w-md text-xs leading-relaxed text-slate-500 sm:text-sm">
                                Manage your personal information,
                                medical credentials and specialties.
                            </DialogDescription>

                            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white/80 px-3 py-1 text-[11px] font-semibold text-blue-600">
                                <Stethoscope className="size-3" />
                                Medical Professional
                            </div>
                        </div>

                        <button
                            type="button"
                            aria-label="Close dialog"
                            disabled={isSubmitting}
                            onClick={handleClose}
                            className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white bg-white/70 text-slate-500 shadow-sm transition-colors hover:bg-rose-50 hover:text-rose-500 disabled:opacity-50"
                        >
                            <X className="size-4" />
                        </button>
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="min-h-0 flex-1 space-y-7 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7">

                        {/* Profile Photo */}

                        <div className="rounded-2xl border border-blue-100 bg-linear-to-br from-blue-50 via-white to-cyan-50 p-5">
                            <div className="flex flex-col items-center gap-5 sm:flex-row">
                                <div className="relative shrink-0">
                                    <Avatar className="size-24 rounded-[1.5rem]! border-4 border-white bg-blue-50 shadow-lg ring-1 ring-blue-100 sm:size-28">
                                        <AvatarImage
                                            src={
                                                previewUrl ||
                                                doctor.profilePhoto ||
                                                undefined
                                            }
                                            alt={formData.name}
                                            className="object-cover object-top"
                                        />

                                        <AvatarFallback className="rounded-none! bg-linear-to-br from-blue-600 to-indigo-600 text-3xl font-bold text-white">
                                            {initials || (
                                                <UserRound className="size-10" />
                                            )}
                                        </AvatarFallback>
                                    </Avatar>

                                    <button
                                        type="button"
                                        aria-label="Change profile photo"
                                        disabled={isSubmitting}
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        className="absolute -bottom-1 -right-1 flex size-9 items-center justify-center rounded-xl border-[3px] border-white bg-blue-600 text-white shadow-md transition-transform hover:scale-105 disabled:opacity-50"
                                    >
                                        <Camera className="size-4" />
                                    </button>
                                </div>

                                <div className="min-w-0 flex-1 space-y-3 text-center sm:text-left">
                                    <div className="space-y-1">
                                        <h3 className="font-bold text-slate-900">
                                            Professional Photo
                                        </h3>

                                        <p className="text-xs leading-relaxed text-slate-500">
                                            JPG, PNG or WebP.
                                            Maximum file size 2 MB.
                                        </p>
                                    </div>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        disabled={isSubmitting}
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />

                                    <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={isSubmitting}
                                            onClick={() =>
                                                fileInputRef.current?.click()
                                            }
                                            className="rounded-lg border-blue-200 bg-white text-blue-600 hover:bg-blue-50"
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
                                                onClick={() =>
                                                    setSelectedFile(null)
                                                }
                                                className="text-rose-500 hover:bg-rose-50"
                                            >
                                                <X className="size-4" />
                                                Undo
                                            </Button>
                                        )}
                                    </div>

                                    {selectedFile && (
                                        <p className="wrap-break-word text-xs text-blue-600">
                                            Selected: {selectedFile.name}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Personal Information */}

                        <section className="space-y-5">
                            <FormSection
                                icon={ContactRound}
                                title="Personal Information"
                                description="Update your basic and contact information."
                            />

                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField
                                    icon={UserRound}
                                    label="Full Name"
                                    name="name"
                                    value={formData.name}
                                    required
                                    maxLength={100}
                                    disabled={isSubmitting}
                                    onChange={value =>
                                        updateField("name", value)
                                    }
                                />

                                <FormField
                                    icon={Mail}
                                    label="Email Address"
                                    name="email"
                                    value={user.email}
                                    type="email"
                                    readOnly
                                />

                                <FormField
                                    icon={Phone}
                                    label="Contact Number"
                                    name="contactNumber"
                                    value={formData.contactNumber}
                                    type="tel"
                                    maxLength={20}
                                    disabled={isSubmitting}
                                    onChange={value =>
                                        updateField("contactNumber", value)
                                    }
                                />

                                <FormField
                                    icon={MapPin}
                                    label="Address"
                                    name="address"
                                    value={formData.address}
                                    disabled={isSubmitting}
                                    onChange={value =>
                                        updateField("address", value)
                                    }
                                />

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="doctor-edit-gender"
                                        className="text-sm font-semibold text-slate-700"
                                    >
                                        Gender
                                        <span className="ml-1 text-rose-500">
                                            *
                                        </span>
                                    </Label>

                                    <div className="relative">
                                        <UsersRound className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-slate-400" />

                                        <Select
                                            value={formData.gender}
                                            disabled={isSubmitting}
                                            onValueChange={value =>
                                                updateField("gender", value)
                                            }
                                        >
                                            <SelectTrigger
                                                id="doctor-edit-gender"
                                                className="h-12! w-full rounded-xl border-slate-200 bg-slate-50/70 pl-10"
                                            >
                                                <SelectValue placeholder="Select gender" />
                                            </SelectTrigger>

                                            <SelectContent>
                                                <SelectItem value="MALE">
                                                    Male
                                                </SelectItem>

                                                <SelectItem value="FEMALE">
                                                    Female
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <div className="h-px bg-slate-100" />

                        {/* Professional Information */}

                        <section className="space-y-5">
                            <FormSection
                                icon={GraduationCap}
                                title="Professional Information"
                                description="Manage your medical qualifications and credentials."
                            />

                            <div className="grid gap-5 sm:grid-cols-2">
                                <FormField
                                    icon={Stethoscope}
                                    label="Designation"
                                    name="designation"
                                    value={formData.designation}
                                    placeholder="e.g. Senior Consultant"
                                    required
                                    disabled={isSubmitting}
                                    onChange={value =>
                                        updateField("designation", value)
                                    }
                                />

                                <FormField
                                    icon={GraduationCap}
                                    label="Qualification"
                                    name="qualification"
                                    value={formData.qualification}
                                    placeholder="e.g. MBBS, FCPS"
                                    required
                                    disabled={isSubmitting}
                                    onChange={value =>
                                        updateField("qualification", value)
                                    }
                                />

                                <FormField
                                    icon={ShieldCheck}
                                    label="Registration Number"
                                    name="registrationNumber"
                                    value={formData.registrationNumber}
                                    required
                                    disabled={isSubmitting}
                                    onChange={value =>
                                        updateField("registrationNumber", value)
                                    }
                                />

                                <FormField
                                    icon={BriefcaseBusiness}
                                    label="Experience (Years)"
                                    name="experience"
                                    value={formData.experience}
                                    type="number"
                                    min={0}
                                    step="1"
                                    required
                                    disabled={isSubmitting}
                                    onChange={value =>
                                        updateField("experience", value)
                                    }
                                />

                                <FormField
                                    icon={Hospital}
                                    label="Current Workplace"
                                    name="currentWorkingPlace"
                                    value={formData.currentWorkingPlace}
                                    required
                                    disabled={isSubmitting}
                                    onChange={value =>
                                        updateField("currentWorkingPlace", value)
                                    }
                                />

                                <FormField
                                    icon={Wallet}
                                    label="Appointment Fee"
                                    name="appointmentFee"
                                    value={formData.appointmentFee}
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    required
                                    disabled={isSubmitting}
                                    onChange={value =>
                                        updateField("appointmentFee", value)
                                    }
                                />
                            </div>
                        </section>

                        <div className="h-px bg-slate-100" />

                        {/* Medical Specialties */}

                        <section className="space-y-5">
                            <FormSection
                                icon={Stethoscope}
                                title="Medical Specialties"
                                description="Manage your areas of medical expertise."
                            />

                            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5">
                                <div className="flex items-center justify-between gap-3">
                                    <Label
                                        htmlFor="doctor-edit-specialties"
                                        className="text-sm font-semibold text-slate-700"
                                    >
                                        Select Specialties
                                        <span className="ml-1 text-rose-500">
                                            *
                                        </span>
                                    </Label>

                                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                                        {selectedSpecialtyIds.length} selected
                                    </span>
                                </div>

                                <Select
                                    value=""
                                    onValueChange={addSpecialty}
                                    disabled={
                                        isSubmitting ||
                                        !canEditSpecialties ||
                                        availableSpecialties.length === 0
                                    }
                                >
                                    <SelectTrigger
                                        id="doctor-edit-specialties"
                                        className="h-12! w-full rounded-xl border-slate-200 bg-white shadow-none"
                                    >
                                        <div className="flex items-center gap-2">
                                            <Plus className="size-4 text-blue-600" />

                                            <SelectValue
                                                placeholder={
                                                    !canEditSpecialties
                                                        ? "Specialty data unavailable"
                                                        : availableSpecialties.length === 0
                                                            ? "All specialties selected"
                                                            : "Add a medical specialty"
                                                }
                                            />
                                        </div>
                                    </SelectTrigger>

                                    <SelectContent className="max-h-64 rounded-xl border-slate-200 p-1 shadow-xl">
                                        {availableSpecialties.map(item => (
                                            <SelectItem
                                                key={item.id}
                                                value={item.id}
                                                className="rounded-lg py-3 focus:bg-blue-50"
                                            >
                                                {item.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                {/* Selected Specialty Cards */}

                                {selectedSpecialtyIds.length > 0 ? (
                                    <div className="grid gap-2 sm:grid-cols-2">
                                        {selectedSpecialtyIds.map(id => {
                                            const specialty =
                                                specialtyMap.get(id);

                                            const isNew =
                                                addedSpecialties.includes(id);

                                            return (
                                                <div
                                                    key={id}
                                                    className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 ${
                                                        isNew
                                                            ? "border-emerald-200 bg-emerald-50"
                                                            : "border-blue-200 bg-blue-50"
                                                    }`}
                                                >
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                                                        <Stethoscope className="size-4" />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <p className="wrap-break-word text-sm font-semibold text-slate-800">
                                                            {specialty?.title || id}
                                                        </p>

                                                        <p className="mt-0.5 text-[11px] text-slate-500">
                                                            {isNew
                                                                ? "Newly added"
                                                                : "Current specialty"}
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        aria-label={`Remove ${specialty?.title || id}`}
                                                        disabled={
                                                            isSubmitting ||
                                                            !canEditSpecialties
                                                        }
                                                        onClick={() =>
                                                            removeSpecialty(id)
                                                        }
                                                        className="flex size-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-600 disabled:opacity-50"
                                                    >
                                                        <X className="size-4" />
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-center">
                                        <Stethoscope className="mx-auto mb-2 size-7 text-slate-300" />

                                        <p className="text-sm text-slate-500">
                                            No specialties selected
                                        </p>
                                    </div>
                                )}

                                {!canEditSpecialties && (
                                    <p className="text-xs leading-relaxed text-amber-600">
                                        Specialty editing is unavailable until
                                        both specialty lists are loaded.
                                    </p>
                                )}

                                {canEditSpecialties &&
                                    selectedSpecialtyIds.length === 0 && (
                                        <p className="text-xs text-rose-600">
                                            Please select at least one specialty.
                                        </p>
                                    )}

                                {/* Change Summary */}

                                {hasSpecialtyChanges && (
                                    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-blue-100 bg-white px-3 py-3">
                                        {addedSpecialties.length > 0 && (
                                            <span className="text-xs font-semibold text-emerald-600">
                                                +{addedSpecialties.length} added
                                            </span>
                                        )}

                                        {removedSpecialties.length > 0 && (
                                            <span className="text-xs font-semibold text-rose-600">
                                                -{removedSpecialties.length} removed
                                            </span>
                                        )}

                                        <button
                                            type="button"
                                            disabled={isSubmitting}
                                            onClick={resetSpecialties}
                                            className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline disabled:opacity-50"
                                        >
                                            <RotateCcw className="size-3" />
                                            Reset
                                        </button>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Security Notice */}

                        <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                                <ShieldCheck className="size-5" />
                            </div>

                            <div className="space-y-1">
                                <h4 className="text-sm font-semibold text-blue-900">
                                    Professional Information
                                </h4>

                                <p className="text-xs leading-relaxed text-blue-700/80">
                                    Your email, account role and account status
                                    cannot be changed from this form.
                                    Medical specialties must reflect your
                                    verified qualifications.
                                </p>
                            </div>
                        </div>

                        {/* Error Message */}

                        {error && (
                            <div
                                role="alert"
                                className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4"
                            >
                                <AlertCircle className="size-5 shrink-0 text-rose-500" />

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

                    {/* Sticky Footer */}

                    <div className="shrink-0 border-t border-slate-200 bg-white px-5 py-4 shadow-[0_-10px_30px_-20px_rgba(15,23,42,0.2)] sm:px-7">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                <span
                                    className={`size-2 rounded-full ${
                                        hasChanges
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
                                    className="h-11 flex-1 rounded-xl border-slate-200 px-5 font-semibold text-slate-600 sm:flex-none"
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type="submit"
                                    disabled={
                                        isSubmitting ||
                                        !hasChanges ||
                                        user.status !== "ACTIVE" ||
                                        (
                                            hasSpecialtyChanges &&
                                            selectedSpecialtyIds.length === 0
                                        )
                                    }
                                    className="h-11 flex-1 gap-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-6 font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50 sm:flex-none"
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