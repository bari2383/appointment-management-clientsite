import {
    Avatar,
    AvatarFallback,
    AvatarImage
} from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import {
    UserRound,
    Mail,
    Phone,
    MapPin,
    ShieldCheck,
    Shield,
    Stethoscope,
    HeartPulse,
    CalendarDays,
    Clock3,
    BriefcaseBusiness,
    GraduationCap,
    Hospital,
    Star,
    Wallet,
    Fingerprint,
    BadgeCheck,
    Activity,
    KeyRound,
    ContactRound,
    UsersRound,
    LockKeyhole,
    CircleAlert,
    Sparkles
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type {
    IMyProfile,
    ProfileRole
} from "../../../../types/profile.interface";
import EditProfileButton from "./EditProfileButton";

interface Specialty {
    id: string;
    title: string;
}

interface MyProfileContentProps {
    user: IMyProfile;
    specialties?: Specialty[];
}

/* ================= ROLE THEMES ================= */

const roleThemes = {
    ADMIN: {
        label: "Administrator",
        icon: ShieldCheck,
        description: "Administrative account and system information.",
        gradient: "from-violet-700 via-purple-600 to-indigo-600",
        light: "bg-violet-50 dark:bg-violet-500/10",
        text: "text-violet-600 dark:text-violet-400",
        border: "border-violet-200 dark:border-violet-500/20",
        ring: "ring-violet-100 dark:ring-violet-500/10",
        shadow: "shadow-violet-500/25"
    },

    DOCTOR: {
        label: "Medical Professional",
        icon: Stethoscope,
        description: "Professional profile and medical credentials.",
        gradient: "from-blue-700 via-blue-600 to-cyan-500",
        light: "bg-blue-50 dark:bg-blue-500/10",
        text: "text-blue-600 dark:text-blue-400",
        border: "border-blue-200 dark:border-blue-500/20",
        ring: "ring-blue-100 dark:ring-blue-500/10",
        shadow: "shadow-blue-500/25"
    },

    PATIENT: {
        label: "Patient Account",
        icon: HeartPulse,
        description: "Your personal profile and healthcare account.",
        gradient: "from-emerald-700 via-emerald-500 to-teal-500",
        light: "bg-emerald-50 dark:bg-emerald-500/10",
        text: "text-emerald-600 dark:text-emerald-400",
        border: "border-emerald-200 dark:border-emerald-500/20",
        ring: "ring-emerald-100 dark:ring-emerald-500/10",
        shadow: "shadow-emerald-500/25"
    }
};

type RoleTheme = (typeof roleThemes)[ProfileRole];

const cardClass =
    "gap-0 overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white py-0 shadow-[0_18px_50px_-30px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-slate-900";

/* ================= HELPER FUNCTIONS ================= */

const formatText = (value?: string | null) => {
    if (!value) return "Not provided";

    return value
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, char => char.toUpperCase());
};

const formatDate = (value?: string) => {
    if (!value) return "Not provided";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not provided";
    }

    return new Intl.DateTimeFormat("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC"
    }).format(date);
};

const getInitials = (name: string) => {
    return name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map(word => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
};

const displayValue = (value?: string | number | null) => {
    return value === null ||
        value === undefined ||
        value === ""
        ? "Not provided"
        : value;
};

/* ================= ACCOUNT STATUS ================= */

const StatusBadge = ({ status }: { status: string }) => {
    const isActive = status === "ACTIVE";
    const isInactive = status === "INACTIVE";

    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                isActive
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400"
                    : isInactive
                        ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400"
                        : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400"
            }`}
        >
            <span
                className={`size-2 rounded-full ${
                    isActive
                        ? "bg-emerald-500"
                        : isInactive
                            ? "bg-rose-500"
                            : "bg-amber-500"
                }`}
            />

            {formatText(status)}
        </span>
    );
};

/* ================= SECTION HEADER ================= */

interface SectionHeaderProps {
    icon: LucideIcon;
    title: string;
    description: string;
    theme: RoleTheme;
}

const SectionHeader = ({
    icon: Icon,
    title,
    description,
    theme
}: SectionHeaderProps) => {
    return (
        <div className="flex items-start gap-3.5">
            <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br ${theme.gradient} text-white shadow-lg ${theme.shadow} ring-4 ${theme.ring}`}
            >
                <Icon className="size-5" />
            </div>

            <div className="min-w-0 space-y-1">
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    {title}
                </h2>

                <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {description}
                </p>
            </div>
        </div>
    );
};

/* ================= INFORMATION ITEM ================= */

interface InfoItemProps {
    icon: LucideIcon;
    label: string;
    value?: string | number | null;
    theme: RoleTheme;
}

const InfoItem = ({
    icon: Icon,
    label,
    value,
    theme
}: InfoItemProps) => {
    const hasValue =
        value !== undefined &&
        value !== null &&
        value !== "";

    return (
        <div className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/70 bg-slate-50/60 p-4 transition-all duration-300 hover:border-slate-300 hover:bg-white hover:shadow-sm dark:border-slate-700/70 dark:bg-slate-800/40 dark:hover:border-slate-600 dark:hover:bg-slate-800">
            <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl border ${theme.border} ${theme.light} ${theme.text} transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none`}
            >
                <Icon className="size-5" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {label}
                </p>

                <p
                    className={`wrap-break-word text-sm font-semibold leading-relaxed ${
                        hasValue
                            ? "text-slate-800 dark:text-slate-100"
                            : "font-normal italic text-slate-400 dark:text-slate-500"
                    }`}
                >
                    {displayValue(value)}
                </p>
            </div>
        </div>
    );
};

/* ================= STAT CARD ================= */

interface StatCardProps {
    icon: LucideIcon;
    label: string;
    value: string | number;
    color: string;
    background: string;
    border: string;
}

const StatCard = ({
    icon: Icon,
    label,
    value,
    color,
    background,
    border
}: StatCardProps) => {
    return (
        <div
            className={`group relative isolate overflow-hidden rounded-2xl border ${border} ${background} p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md motion-reduce:transform-none`}
        >
            <Icon
                aria-hidden="true"
                className={`pointer-events-none absolute -bottom-5 -right-5 size-32 rotate-12 opacity-[0.07] ${color}`}
            />

            <div className="relative space-y-4">
                <div
                    className={`flex size-11 items-center justify-center rounded-xl bg-white shadow-sm ${color} dark:bg-slate-900`}
                >
                    <Icon className="size-5" />
                </div>

                <div className="space-y-1.5">
                    <p className="wrap-break-word text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {value}
                    </p>

                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {label}
                    </p>
                </div>
            </div>
        </div>
    );
};

/* ================= MAIN COMPONENT ================= */

export default function MyProfileContent({
    user,
    specialties
}: MyProfileContentProps) {

    const role = user.role;
    const theme = roleThemes[role];

    const isDoctor = role === "DOCTOR";
    const isPatient = role === "PATIENT";
    const isAdmin = role === "ADMIN";

    const profile =
        isDoctor
            ? user.doctor
            : isPatient
                ? user.patient
                : isAdmin
                    ? user.admin
                    : null;

    if (!theme || !profile) {
        return (
            <Card className={cardClass}>
                <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
                    <div className="flex size-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                        <CircleAlert className="size-8" />
                    </div>

                    <h2 className="text-xl font-bold">
                        Profile Information Unavailable
                    </h2>

                    <p className="text-sm text-slate-500">
                        Your profile details could not be found.
                    </p>
                </CardContent>
            </Card>
        );
    }

    const RoleIcon = theme.icon;

    const name =
        profile.name ||
        user.name ||
        "Unknown User";

    const initials = getInitials(name);

    const status =
        user.status?.toUpperCase() || "UNKNOWN";

    const isActive = status === "ACTIVE";

    const doctor = isDoctor ? user.doctor : null;

    // Doctor's currently assigned specialties
    const doctorSpecialties = doctor?.doctorSpecialties ?? [];

    const rating = Number(doctor?.averageRating) || 0;

    const profileFields = [
        profile.name,
        profile.email,
        profile.contactNumber,
        profile.address,
        profile.profilePhoto
    ];

    const completedFields = profileFields.filter(
        value =>
            typeof value === "string" &&
            value.trim().length > 0
    ).length;

    const profileCompletion = Math.round(
        (completedFields / profileFields.length) * 100
    );

    return (
        <div className="space-y-6 lg:space-y-8">

            {/* ================= PAGE TITLE ================= */}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1.5">
                    <div
                        className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] ${theme.text}`}
                    >
                        <Fingerprint className="size-4" />
                        Personal Workspace
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
                        My Profile
                    </h1>

                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        View your personal information and account details.
                    </p>
                </div>

                <div
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${theme.light} ${theme.text} ${theme.border}`}
                >
                    <RoleIcon className="size-4" />
                    {formatText(role)}
                </div>
            </div>

            {/* ================= PROFILE HERO ================= */}

            <Card
                className={`${cardClass} animate-in fade-in slide-in-from-bottom-3 duration-500 motion-reduce:animate-none`}
            >
                <div
                    className={`relative isolate h-48 overflow-hidden bg-linear-to-br ${theme.gradient} sm:h-56`}
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-size-[32px_32px]"
                    />

                    <div
                        aria-hidden="true"
                        className="absolute -right-20 -top-36 size-96 rounded-full bg-white/10"
                    />

                    <div
                        aria-hidden="true"
                        className="absolute -bottom-48 right-32 size-96 rounded-full bg-white/10 blur-sm"
                    />

                    <RoleIcon
                        aria-hidden="true"
                        className="absolute -bottom-14 right-5 size-56 rotate-12 text-white/10 sm:right-10 sm:size-72"
                    />

                    <div className="relative flex items-start justify-between gap-3 p-5 sm:p-8">
                        <div className="space-y-2">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70 sm:text-xs">
                                Welcome to your profile
                            </p>

                            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                Profile Overview
                            </h2>

                            <p className="hidden text-sm leading-relaxed text-white/80 sm:block">
                                {theme.description}
                            </p>
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                            <span
                                className={`size-2 rounded-full ${
                                    isActive
                                        ? "bg-emerald-300"
                                        : "bg-amber-300"
                                }`}
                            />

                            {formatText(status)}
                        </span>
                    </div>
                </div>

                <CardContent className="relative px-5 pb-6 pt-0 sm:px-8 sm:pb-8">

                    {/* Profile Identity */}

                    <div className="flex flex-col gap-5 md:flex-row md:items-end">
                        <div className="-mt-16 flex shrink-0 justify-center md:justify-start">
                            <div className="relative">
                                <Avatar
                                    className={`size-32 rounded-[1.75rem]! border-[6px] border-white ${theme.light} shadow-xl ring-1 ${theme.ring} dark:border-slate-900 sm:size-36`}
                                >
                                    {profile.profilePhoto && (
                                        <AvatarImage
                                            src={profile.profilePhoto}
                                            alt={name}
                                            className="object-cover object-top"
                                        />
                                    )}

                                    <AvatarFallback
                                        className={`rounded-none! bg-linear-to-br ${theme.gradient} text-4xl font-bold text-white`}
                                    >
                                        {initials || (
                                            <UserRound className="size-12" />
                                        )}
                                    </AvatarFallback>
                                </Avatar>

                                {isActive && (
                                    <div className="absolute -bottom-1 -right-1 flex size-9 items-center justify-center rounded-full border-[3px] border-white bg-emerald-500 text-white shadow-lg dark:border-slate-900">
                                        <Activity className="size-4" />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="min-w-0 flex-1 space-y-3 text-center md:pb-1 md:text-left">
                            <h2 className="wrap-break-word text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                                {name}
                            </h2>

                            <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${theme.light} ${theme.text} ${theme.border}`}
                                >
                                    <RoleIcon className="size-3.5" />
                                    {theme.label}
                                </span>

                                {doctor?.designation && (
                                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                        {doctor.designation}
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center justify-center gap-2 text-sm text-slate-500 md:justify-start dark:text-slate-400">
                                <Mail className="size-4 shrink-0" />

                                <span className="wrap-break-word">
                                    {user.email}
                                </span>
                            </div>
                        </div>

                        {/* Edit Profile Button */}

                        <div className="flex shrink-0 justify-center md:justify-end md:pb-2">
                            <EditProfileButton
                                user={user}
                                specialties={specialties}
                            />
                        </div>
                    </div>

                    <div className="my-7 h-px bg-linear-to-r from-transparent via-slate-200 to-transparent dark:via-slate-700" />

                    {/* Role Based Stats */}

                    <div className="grid gap-3 sm:grid-cols-3">
                        {doctor ? (
                            <>
                                <StatCard
                                    icon={BriefcaseBusiness}
                                    label="Professional Experience"
                                    value={`${doctor.experience ?? 0} Years`}
                                    color="text-blue-600 dark:text-blue-400"
                                    background="bg-blue-50/70 dark:bg-blue-500/10"
                                    border="border-blue-100 dark:border-blue-500/20"
                                />

                                <StatCard
                                    icon={Star}
                                    label="Average Patient Rating"
                                    value={
                                        rating > 0
                                            ? `${rating.toFixed(1)} / 5`
                                            : "N/A"
                                    }
                                    color="text-amber-600 dark:text-amber-400"
                                    background="bg-amber-50/70 dark:bg-amber-500/10"
                                    border="border-amber-100 dark:border-amber-500/20"
                                />

                                <StatCard
                                    icon={Wallet}
                                    label="Consultation Fee"
                                    value={displayValue(doctor.appointmentFee)}
                                    color="text-emerald-600 dark:text-emerald-400"
                                    background="bg-emerald-50/70 dark:bg-emerald-500/10"
                                    border="border-emerald-100 dark:border-emerald-500/20"
                                />
                            </>
                        ) : (
                            <>
                                <StatCard
                                    icon={RoleIcon}
                                    label="Account Type"
                                    value={formatText(role)}
                                    color={theme.text}
                                    background={theme.light}
                                    border={theme.border}
                                />

                                <StatCard
                                    icon={ShieldCheck}
                                    label="Account Status"
                                    value={formatText(status)}
                                    color={
                                        isActive
                                            ? "text-emerald-600 dark:text-emerald-400"
                                            : "text-rose-600 dark:text-rose-400"
                                    }
                                    background={
                                        isActive
                                            ? "bg-emerald-50/70 dark:bg-emerald-500/10"
                                            : "bg-rose-50/70 dark:bg-rose-500/10"
                                    }
                                    border={
                                        isActive
                                            ? "border-emerald-100 dark:border-emerald-500/20"
                                            : "border-rose-100 dark:border-rose-500/20"
                                    }
                                />

                                <StatCard
                                    icon={KeyRound}
                                    label="Authentication Type"
                                    value={formatText(user.authtype)}
                                    color="text-indigo-600 dark:text-indigo-400"
                                    background="bg-indigo-50/70 dark:bg-indigo-500/10"
                                    border="border-indigo-100 dark:border-indigo-500/20"
                                />
                            </>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* ================= PROFILE COMPLETION ================= */}

            <Card className={cardClass}>
                <CardContent className="p-5 sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <div
                            className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${theme.light} ${theme.text} ring-1 ${theme.ring}`}
                        >
                            <Sparkles className="size-6" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-3">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                        Profile Completion
                                    </h3>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Complete your basic profile information.
                                    </p>
                                </div>

                                <span
                                    className={`text-2xl font-bold tabular-nums ${theme.text}`}
                                >
                                    {profileCompletion}%
                                </span>
                            </div>

                            <div
                                role="progressbar"
                                aria-label="Basic profile completion"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={profileCompletion}
                                className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                            >
                                <div
                                    className={`h-full rounded-full bg-linear-to-r ${theme.gradient}`}
                                    style={{
                                        width: `${profileCompletion}%`
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* ================= PROFILE DETAILS ================= */}

            <div className="grid items-start gap-6 lg:grid-cols-2">

                {/* Personal Information */}

                <Card className={cardClass}>
                    <CardContent className="space-y-6 p-5 sm:p-7">
                        <SectionHeader
                            icon={ContactRound}
                            title="Personal Information"
                            description="Your personal and contact details."
                            theme={theme}
                        />

                        <div className="h-px bg-linear-to-r from-transparent via-slate-200 to-transparent dark:via-slate-700" />

                        <div className="space-y-3">
                            <InfoItem
                                icon={UserRound}
                                label="Full Name"
                                value={name}
                                theme={theme}
                            />

                            <InfoItem
                                icon={Mail}
                                label="Email Address"
                                value={profile.email || user.email}
                                theme={theme}
                            />

                            <InfoItem
                                icon={Phone}
                                label="Contact Number"
                                value={profile.contactNumber}
                                theme={theme}
                            />

                            <InfoItem
                                icon={MapPin}
                                label="Address"
                                value={profile.address}
                                theme={theme}
                            />

                            {doctor && (
                                <InfoItem
                                    icon={UsersRound}
                                    label="Gender"
                                    value={formatText(doctor.gender)}
                                    theme={theme}
                                />
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Professional / Account Information */}

                <Card className={cardClass}>
                    <CardContent className="space-y-6 p-5 sm:p-7">
                        <SectionHeader
                            icon={doctor ? Stethoscope : RoleIcon}
                            title={
                                doctor
                                    ? "Professional Information"
                                    : "Account Information"
                            }
                            description={
                                doctor
                                    ? "Your professional medical credentials."
                                    : "Your account and membership details."
                            }
                            theme={theme}
                        />

                        <div className="h-px bg-linear-to-r from-transparent via-slate-200 to-transparent dark:via-slate-700" />

                        <div className="space-y-3">
                            {doctor ? (
                                <>
                                    <InfoItem
                                        icon={Stethoscope}
                                        label="Designation"
                                        value={doctor.designation}
                                        theme={theme}
                                    />

                                    <InfoItem
                                        icon={GraduationCap}
                                        label="Qualification"
                                        value={doctor.qualification}
                                        theme={theme}
                                    />

                                    <InfoItem
                                        icon={Hospital}
                                        label="Current Workplace"
                                        value={doctor.currentWorkingPlace}
                                        theme={theme}
                                    />

                                    <InfoItem
                                        icon={BadgeCheck}
                                        label="Registration Number"
                                        value={doctor.registrationNumber}
                                        theme={theme}
                                    />

                                    <InfoItem
                                        icon={BriefcaseBusiness}
                                        label="Experience"
                                        value={`${doctor.experience ?? 0} Years`}
                                        theme={theme}
                                    />
                                </>
                            ) : (
                                <>
                                    <InfoItem
                                        icon={Shield}
                                        label="Account Role"
                                        value={formatText(role)}
                                        theme={theme}
                                    />

                                    <InfoItem
                                        icon={KeyRound}
                                        label="Authentication Type"
                                        value={formatText(user.authtype)}
                                        theme={theme}
                                    />

                                    <InfoItem
                                        icon={CalendarDays}
                                        label="Member Since"
                                        value={formatDate(user.createdAt)}
                                        theme={theme}
                                    />

                                    <InfoItem
                                        icon={Clock3}
                                        label="Account Last Updated"
                                        value={formatDate(user.updatedAt)}
                                        theme={theme}
                                    />
                                </>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* ================= DOCTOR SPECIALTIES ================= */}

            {doctor && (
                <Card className={cardClass}>
                    <CardContent className="space-y-6 p-5 sm:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <SectionHeader
                                icon={Stethoscope}
                                title="Medical Specialties"
                                description="Your areas of medical expertise."
                                theme={theme}
                            />

                            {Array.isArray(doctor.doctorSpecialties) && (
                                <span className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400">
                                    {doctorSpecialties.length}{" "}
                                    {doctorSpecialties.length === 1
                                        ? "Specialty"
                                        : "Specialties"}
                                </span>
                            )}
                        </div>

                        <div className="h-px bg-slate-100 dark:bg-slate-800" />

                        {doctorSpecialties.length > 0 ? (
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {doctorSpecialties.map(({ specialities }) => (
                                    <div
                                        key={specialities.id}
                                        className="group relative overflow-hidden rounded-2xl border border-blue-200/70 bg-linear-to-br from-blue-50 to-cyan-50 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none dark:border-blue-500/20 dark:from-blue-950/30 dark:to-cyan-950/30"
                                    >
                                        <Stethoscope
                                            aria-hidden="true"
                                            className="absolute -bottom-4 -right-3 size-20 rotate-12 text-blue-600/5"
                                        />

                                        <div className="relative flex items-center gap-3">
                                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm dark:bg-slate-900 dark:text-blue-400">
                                                <Stethoscope className="size-5" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="wrap-break-word text-sm font-bold text-blue-900 dark:text-blue-300">
                                                    {specialities.title}
                                                </p>

                                                <p className="mt-1 text-xs text-blue-600/70 dark:text-blue-400">
                                                    Medical Specialty
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/40">
                                {Array.isArray(doctor.doctorSpecialties)
                                    ? "No medical specialties available."
                                    : "Medical specialty information could not be loaded."}
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* ================= ACCOUNT & SECURITY ================= */}

            <Card className={cardClass}>
                <CardContent className="space-y-6 p-5 sm:p-7">
                    <SectionHeader
                        icon={LockKeyhole}
                        title="Account & Security"
                        description="Your account status and authentication information."
                        theme={theme}
                    />

                    <div className="h-px bg-slate-100 dark:bg-slate-800" />

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/70 bg-slate-50/60 p-4 dark:border-slate-700 dark:bg-slate-800/40">
                            <div
                                className={`flex size-11 shrink-0 items-center justify-center rounded-xl border ${theme.border} ${theme.light} ${theme.text}`}
                            >
                                <ShieldCheck className="size-5" />
                            </div>

                            <div className="space-y-2">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                    Account Status
                                </p>

                                <StatusBadge status={status} />
                            </div>
                        </div>

                        <InfoItem
                            icon={KeyRound}
                            label="Authentication"
                            value={formatText(user.authtype)}
                            theme={theme}
                        />

                        <InfoItem
                            icon={CalendarDays}
                            label="Account Created"
                            value={formatDate(user.createdAt)}
                            theme={theme}
                        />

                        <InfoItem
                            icon={Clock3}
                            label="Account Last Updated"
                            value={formatDate(user.updatedAt)}
                            theme={theme}
                        />

                        <InfoItem
                            icon={Shield}
                            label="Assigned Role"
                            value={formatText(user.role)}
                            theme={theme}
                        />
                    </div>

                    {status === "INACTIVE" && (
                        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-linear-to-r from-amber-50 to-orange-50 p-4 dark:border-amber-500/20 dark:from-amber-950/30 dark:to-orange-950/20">
                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                                <CircleAlert className="size-5" />
                            </div>

                            <div className="space-y-1">
                                <h4 className="text-sm font-bold text-amber-800 dark:text-amber-400">
                                    Your Account Is Inactive
                                </h4>

                                <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-400/80">
                                    Your account is currently marked as inactive.
                                    Some features may be restricted depending
                                    on the system permissions.
                                </p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}