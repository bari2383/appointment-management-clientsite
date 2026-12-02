"use client";

import { useState } from "react";
import { UserRoundPen } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { IMyProfile } from "../../../../types/profile.interface";
import EditProfileDialog from "./EditProfileDialog";
import EditDoctorProfileDialog from "./EditDoctorProfileDialog";

interface Specialty {
    id: string;
    title: string;
}

interface EditProfileButtonProps {
    user: IMyProfile;
    specialties?: Specialty[];
}

const roleStyles = {
    ADMIN: "bg-violet-600 hover:bg-violet-700 shadow-violet-500/20",
    DOCTOR: "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20",
    PATIENT: "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20",
};

const EditProfileButton = ({
    user,
    specialties,
}: EditProfileButtonProps) => {
    const [isOpen, setIsOpen] = useState(false);

    const handleClose = () => setIsOpen(false);

    return (
        <>
            <Button
                type="button"
                onClick={() => setIsOpen(true)}
                className={`h-11 gap-2 rounded-xl px-5 font-semibold text-white shadow-lg transition-all active:scale-[0.98] ${roleStyles[user.role]}`}
            >
                <UserRoundPen className="size-4" />
                Edit Profile
            </Button>

            {isOpen && (
                user.role === "DOCTOR" ? (
                    <EditDoctorProfileDialog
                        isOpen={isOpen}
                        onClose={handleClose}
                        user={user}
                        specialties={specialties}
                    />
                ) : (
                    <EditProfileDialog
                        isOpen={isOpen}
                        onClose={handleClose}
                        user={user}
                    />
                )
            )}
        </>
    );
};

export default EditProfileButton;