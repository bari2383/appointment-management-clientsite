"use server";

import { serverFetch } from "@/lib/server-fetch";
import type {
    IAIRecommendationResponse,
    TAIActionResponse
} from "../../../types/aiRecommendation.interface";

export async function suggestDoctors(
    symptoms: string
): Promise<TAIActionResponse> {

    if (
        process.env.NODE_ENV !== "development" &&
        process.env.NODE_ENV !== "test"
    ) {
        return {
            success: false,
            message: "AI Doctor Finder is currently unavailable."
        };
    }

    if (
        typeof symptoms !== "string" ||
        symptoms.trim().length < 5 ||
        symptoms.trim().length > 500
    ) {
        return {
            success: false,
            message: "Please enter between 5 and 500 characters."
        };
    }

    try {
        const response = await serverFetch.post(
            "/ai-recommendation/suggest-doctors",
            {
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    symptoms: symptoms.trim()
                }),
                cache: "no-store",
                signal: AbortSignal.timeout(15000)
            }
        );

        const result: IAIRecommendationResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
            return {
                success: false,
                message: result.message || "Unable to find doctors."
            };
        }

        if (
            !Array.isArray(result.data.doctors) ||
            !Array.isArray(result.data.detectedSymptoms) ||
            !Array.isArray(result.data.recommendedSpecialties)
        ) {
            return {
                success: false,
                message: "Invalid recommendation response."
            };
        }

        return {
            success: true,
            data: result.data
        };

    } catch {
        return {
            success: false,
            message: "Unable to find doctors. Please try again."
        };
    }
}