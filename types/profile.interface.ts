export type ProfileRole = "ADMIN" | "DOCTOR" | "PATIENT";

export interface IBaseProfile {
    id: string;
    name: string;
    email: string;
    profilePhoto: string | null;
    address: string | null;
    contactNumber: string | null;
    isDeleted: boolean;
}

export interface IDoctorSpecialty {
    specialitiesId: string;
    doctorId: string;
    createdAt: string;
    updatedAt: string;

    specialities: {
        id: string;
        title: string;
        createdAt: string;
        updatedAt: string;
    };
}

export interface IDoctorProfile extends IBaseProfile {
    registrationNumber: string;
    experience: number;
    gender: string;
    appointmentFee: number;
    qualification: string;
    currentWorkingPlace: string;
    designation: string;
    averageRating: number;
    doctorSpecialties: IDoctorSpecialty[];
}

export interface IMyProfile {
    id: string;
    name?: string;
    email: string;
    role: ProfileRole;
    status: string;
    authtype: string;
    createdAt: string;
    updatedAt: string;
    profilePhoto?: string | null;

    admin: IBaseProfile | null;
    doctor: IDoctorProfile | null;
    patient: IBaseProfile | null;
}