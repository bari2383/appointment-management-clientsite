export type TRecommendationStatus =
    | "SUCCESS"
    | "URGENT"
    | "NEEDS_MORE_INFORMATION"
    | "NO_DOCTOR_FOUND"
    | "AI_UNAVAILABLE";

export interface ISpecialty {
    id: string;
    title: string;
}

export interface IAvailableSchedule {
    id: string;
    startDateTime: string;
    endDateTime: string;
}

export interface IRecommendedDoctor {
    id: string;
    name: string;
    profilePhoto: string | null;
    designation: string;
    qualification: string;
    experience: number;
    currentWorkingPlace: string;
    appointmentFee: number;
    averageRating: number;

    doctorSpecialties: {
        specialities: ISpecialty;
    }[];

    totalReviews: number;
    isAvailable: boolean;
    nextAvailableSchedule: IAvailableSchedule | null;
}

export interface IAIRecommendation {
    status: TRecommendationStatus;
    message: string;
    detectedSymptoms: string[];
    recommendedSpecialties: string[];
    totalDoctors: number;
    doctors: IRecommendedDoctor[];
    disclaimer: string;
}

export interface IAIRecommendationResponse {
    success: boolean;
    message: string;
    data: IAIRecommendation;
}

export type TAIActionResponse =
    | {
        success: true;
        data: IAIRecommendation;
    }
    | {
        success: false;
        message: string;
    };