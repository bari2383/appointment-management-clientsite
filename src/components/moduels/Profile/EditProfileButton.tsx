"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

import {
    PencilLine,
    ArrowUpRight,
} from "lucide-react";

import EditProfileDialog from "./EditProfileDialog";

import type {
    IMyProfile,
    ProfileRole,
} from "../../../../types/profile.interface";

interface EditProfileButtonProps {
    user: IMyProfile;
}

const buttonThemes: Record<ProfileRole, string> = {

    ADMIN:
        "from-violet-600 to-indigo-600 shadow-violet-500/25",

    DOCTOR:
        "from-blue-600 to-indigo-600 shadow-blue-500/25",

    PATIENT:
        "from-emerald-600 to-teal-500 shadow-emerald-500/25",
};

export default function EditProfileButton({
    user,
}: EditProfileButtonProps) {

    const [isOpen, setIsOpen] = useState(false);

    const isActive =
        user.status === "ACTIVE";

    const theme =
        buttonThemes[user.role];

    if (!theme) return null;

    return (
        <>

            <div className="space-y-2">

                <Button
                    type="button"
                    disabled={!isActive}
                    onClick={() => setIsOpen(true)}
                    className={`group h-12 w-full gap-2.5 rounded-xl bg-linear-to-r ${theme} px-5 font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-xl active:scale-[0.98] disabled:translate-y-0 disabled:opacity-50 motion-reduce:transform-none sm:w-auto`}
                >

                    <PencilLine className="size-4" />

                    Edit Profile

                    <ArrowUpRight className="ml-1 size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />

                </Button>

                {!isActive && (

                    <p className="max-w-48 text-center text-[11px] text-slate-400">

                        Account must be active to edit your profile.

                    </p>

                )}

            </div>

            {isOpen && (

                <EditProfileDialog
                    isOpen={isOpen}
                    onClose={() => setIsOpen(false)}
                    user={user}
                />

            )}

        </>
    );
}