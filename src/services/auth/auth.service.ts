"use server";
import { serverFetch } from "@/lib/server-fetch";
import { zodValidator } from "@/lib/zodValidator";
import jwt from "jsonwebtoken";
import { revalidateTag } from "next/cache";
import { deleteCookie, getCookie, setCookie, } from "./tokenHandlers";
import { changePasswordSchema, forgotPasswordSchema, resetPasswordSchema } from "@/zod/auth.validation";
import { verifyAccessToken } from "@/lib/jwtHandlers";
import { parse } from "cookie";

/* eslint-disable @typescript-eslint/no-explicit-any */
// export async function updateMyProfile(formData: FormData) {
//     try {
//         // Create a new FormData with the data property
//         const uploadFormData = new FormData();

//         // Get all form fields except the file
//         const data: any = {};
//         formData.forEach((value, key) => {
//             if (key !== 'file' && value) {
//                 data[key] = value;
//             }
//         });

//         // Add the data as JSON string
//         uploadFormData.append('data', JSON.stringify(data));

//         // Add the file if it exists
//         const file = formData.get('file');
//         if (file && file instanceof File && file.size > 0) {
//             uploadFormData.append('file', file);
//         }

//         const response = await serverFetch.patch(`/user/update-my-profile`, {
//             body: uploadFormData,
//         });

//         const result = await response.json();

//         revalidateTag("user-info", { expire: 0 });
//         return result;
//     } catch (error: any) {
//         console.log(error);
//         return {
//             success: false,
//             message: `${process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'}`
//         };
//     }
// }

// Reset Password


export async function updateMyProfile(formData: FormData) {
    try {
        const uploadFormData = new FormData();

        const data: Record<string, string | number | null> = {};

        const allowedFields = [
            "name",
            "contactNumber",
            "address",
            "registrationNumber",
            "experience",
            "gender",
            "appointmentFee",
            "qualification",
            "currentWorkingPlace",
            "designation",
            "specialties",
            "removeSpecialties",
        ];

        const numberFields = [
            "experience",
            "appointmentFee",
        ];

        const nullableFields = [
            "address",
            "contactNumber",
        ];

        // Process profile fields
        formData.forEach((value, key) => {
            if (
                key === "file" ||
                typeof value !== "string" ||
                !allowedFields.includes(key)
            ) {
                return;
            }

            const trimmedValue = value.trim();

            // Convert numeric fields
            if (numberFields.includes(key)) {
                const numericValue = Number(trimmedValue);

                if (
                    trimmedValue === "" ||
                    !Number.isFinite(numericValue) ||
                    numericValue < 0
                ) {
                    throw new Error(`Invalid ${key}`);
                }

                if (
                    key === "experience" &&
                    !Number.isInteger(numericValue)
                ) {
                    throw new Error(
                        "Experience must be a whole number"
                    );
                }

                data[key] = numericValue;

                return;
            }

            // Handle nullable fields
            if (nullableFields.includes(key)) {
                data[key] = trimmedValue || null;

                return;
            }

            data[key] = trimmedValue;
        });

        // Add JSON data
        uploadFormData.append(
            "data",
            JSON.stringify(data)
        );

        // Add profile photo
        const file = formData.get("file");

        if (file instanceof File && file.size > 0) {
            uploadFormData.append("file", file);
        }

        // Update profile
        const response = await serverFetch.patch(
            "/users/update-my-profile",
            {
                body: uploadFormData,
            }
        );

        const result = await response.json();

        // Revalidate only after successful update
        if (response.ok && result.success) {
            revalidateTag("user-info", { expire: 0 });
        }

        return result;

    } catch (error: any) {
        console.error("Update profile error:", error);

        return {
            success: false,
            message:
                process.env.NODE_ENV === "development"
                    ? error.message
                    : "Something went wrong",
        };
    }
}


export async function updateDoctor(id: string, formData: FormData) {
    
    let doctorDataUpdated = false;

    try {
        const payload: Record<
            string,
            string | number | string[]
        > = {};

        const allowedFields = [
            "name",
            "contactNumber",
            "address",
            "registrationNumber",
            "experience",
            "gender",
            "appointmentFee",
            "qualification",
            "currentWorkingPlace",
            "designation",
        ];

        const numberFields = [
            "experience",
            "appointmentFee",
        ];

        const arrayFields = [
            "specialties",
            "removeSpecialties",
        ];

        // Process doctor information
        allowedFields.forEach((field) => {
            const value = formData.get(field);

            if (typeof value !== "string") return;

            payload[field] = numberFields.includes(field)
                ? Number(value)
                : value.trim();
        });

        // Process specialty arrays
        arrayFields.forEach((field) => {
            const values = formData
                .getAll(field)
                .filter(
                    (value): value is string =>
                        typeof value === "string"
                );

            const specialtyIds = values.flatMap((value) => {
                const trimmedValue = value.trim();

                if (!trimmedValue) return [];

                // Support JSON array format
                if (trimmedValue.startsWith("[")) {
                    const parsed: unknown = JSON.parse(trimmedValue);

                    if (!Array.isArray(parsed)) {
                        throw new Error(`Invalid ${field} format`);
                    }

                    return parsed
                        .filter(
                            (item): item is string =>
                                typeof item === "string"
                        )
                        .map(item => item.trim())
                        .filter(Boolean);
                }

                // Support individual specialty IDs
                return [trimmedValue];
            });

            if (specialtyIds.length > 0) {
                payload[field] = [...new Set(specialtyIds)];
            }
        });

        // Update doctor information
        if (Object.keys(payload).length > 0) {
            const response = await serverFetch.patch(
                `/doctor/${id}`,
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                return {
                    ...result,
                    success: false,
                };
            }

            doctorDataUpdated = true;

            revalidateTag("doctors-list", { expire: 0 });
            revalidateTag(`doctor-${id}`, { expire: 0 });
            revalidateTag("doctors-page-1", { expire: 0 });
            revalidateTag("doctors-search-all", { expire: 0 });
            revalidateTag("admin-dashboard-meta", { expire: 0 });
            revalidateTag("doctor-dashboard-meta", { expire: 0 });
            revalidateTag("user-info", { expire: 0 });
        }

        // Update profile photo separately
        const file = formData.get("file");

        if (file instanceof File && file.size > 0) {
            const photoFormData = new FormData();

            photoFormData.append("file", file);

            const photoResult = await updateMyProfile(photoFormData);

            if (!photoResult?.success) {
                return {
                    success: false,
                    partialSuccess: doctorDataUpdated,
                    message: doctorDataUpdated
                        ? "Doctor information updated, but profile photo upload failed."
                        : photoResult?.message || "Profile photo upload failed.",
                };
            }

            revalidateTag("doctors-list", { expire: 0 });
            revalidateTag(`doctor-${id}`, { expire: 0 });
            revalidateTag("doctors-page-1", { expire: 0 });
            revalidateTag("doctors-search-all", { expire: 0 });
            revalidateTag("user-info", { expire: 0 });
        } else if (!doctorDataUpdated) {
            return {
                success: false,
                message: "No changes to update.",
            };
        }

        return {
            success: true,
            message: "Doctor profile updated successfully!",
        };

    } catch (error: unknown) {
        console.error("Update doctor error:", error);

        return {
            success: false,
            partialSuccess: doctorDataUpdated,
            message:
                process.env.NODE_ENV === "development" &&
                    error instanceof Error
                    ? error.message
                    : "Something went wrong",
        };
    }
}


export async function resetPassword(_prevState: any, formData: FormData) {
    const isEmailReset = formData.get("isEmailReset") === "true";
    const email = formData.get("email") as string;
    const token = formData.get("token") as string;

    // Build validation payload
    const validationPayload = {
        newPassword: formData.get("newPassword") as string,
        confirmPassword: formData.get("confirmPassword") as string,
    };

    // Validate
    const validatedPayload = zodValidator(
        validationPayload,
        resetPasswordSchema
    );

    if (!validatedPayload.success && validatedPayload.errors) {
        return {
            success: false,
            message: "Validation failed",
            formData: validationPayload,
            errors: validatedPayload.errors,
        };
    }

    try {

        if (token) {
            jwt.verify(token, process.env.RESET_PASS_TOKEN as string);
        }

        let response;

        if (isEmailReset) {
            // Case 1: Password reset from email link (with token)
            if (!email || !token) {
                return {
                    success: false,
                    message: "Invalid reset link",
                };
            }

            response = await serverFetch.post("/auth/reset-password", {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    email: email,
                    password: validationPayload.newPassword,
                }),
            });
        } else {
            // Case 2: Newly created user (authenticated, needPasswordChange)
            response = await serverFetch.post("/auth/reset-password", {
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    password: validationPayload.newPassword,
                }),
            });
        }

        const result = await response.json();
        if (!result.success) {
            throw new Error(result.message || "Password reset failed");
        }

        if (result.success) {
            revalidateTag("user-info", { expire: 0 });
        }

        return {
            success: true,
            message: "Password reset successfully! Redirecting to login...",
            redirectToLogin: true,
        };
    } catch (error: any) {
        return {
            success: false,
            message: error?.message || "Something went wrong",
            formData: validationPayload,
        };
    }
}

// Getting New Access Token With Refresh Token Functionality
export async function getNewAccessToken() {
    try {
        const accessToken = await getCookie("accessToken");
        const refreshToken = await getCookie("refreshToken");

        // Case 1: Both tokens are missing - user is logged out
        if (!accessToken && !refreshToken) {
            return {
                tokenRefreshed: false,
            }
        }

        // Case 2: Access token exists and need to verified
        if (accessToken) {
            const verifiedToken = await verifyAccessToken(accessToken);

            if (verifiedToken.success) {
                return {
                    tokenRefreshed: false,
                }
            }
        };

        // Case 3: Refresh token is missing - user is logged out
        if (!refreshToken) {
            return {
                tokenRefreshed: false,
            }
        }

        // Case 4 : Access Token is expaired/invalid - try to get a new one using refresh token
        // This is the only case we need to call the API

        let accessTokenObject: null | any = null;
        let refreshTokenObject: null | any = null;

        const response = await serverFetch.post("/auth/refresh-token", {
            headers: {
                Cookie: `refreshToken=${refreshToken}`
            }
        });

        const result = await response.json();

        const setCookieHeaders = response.headers.getSetCookie();
        // console.log("setCookieHeaders", setCookieHeaders);
        if (setCookieHeaders && setCookieHeaders.length > 0) {
            setCookieHeaders.forEach((cookie: string) => {
                const parsedCookie = parse(cookie);

                if (parsedCookie['accessToken']) {
                    accessTokenObject = parsedCookie;
                }

                if (parsedCookie['refreshToken']) {
                    refreshTokenObject = parsedCookie;
                }
            })
        } else {
            throw new Error("No Set-Cookie header found");
        }


        if (!accessTokenObject) {
            throw new Error("Tokens not found in cookies");
        }

        if (!refreshTokenObject) {
            throw new Error("Tokens not found in cookies");
        }


        await deleteCookie("accessToken");
        await setCookie("accessToken", accessTokenObject.accessToken, {
            secure: true,
            httpOnly: true,
            maxAge: parseInt(accessTokenObject['Max-Age']) || 1000 * 60 * 60,
            path: accessTokenObject.Path || "/",
            sameSite: refreshTokenObject['SameSite']
        });


        await deleteCookie("refreshToken");
        await setCookie("refreshToken", refreshTokenObject.refreshToken, {
            secure: true,
            httpOnly: true,
            maxAge: parseInt(refreshTokenObject['Max-Age']) || 1000 * 60 * 60 * 24 * 90,
            path: refreshTokenObject.Path || "/",
            sameSite: refreshTokenObject['SameSite'] || "none",
        });

        if (!result.success) {
            throw new Error(result.message || "Token refresh failed");
        }


        return {
            tokenRefreshed: true,
            success: true,
            message: "Token refreshed successfully"
        };


    } catch (error: any) {
        return {
            tokenRefreshed: false,
            success: false,
            message: error?.message || "Something went wrong",
        };
    }
}

export async function forgotPassword(_prevState: any, formData: FormData) {
    // Build validation payload
    const validationPayload = {
        email: formData.get("email") as string,
    };

    // Validate
    const validatedPayload = zodValidator(
        validationPayload,
        forgotPasswordSchema
    );

    if (!validatedPayload.success && validatedPayload.errors) {
        return {
            success: false,
            message: "Validation failed",
            formData: validationPayload,
            errors: validatedPayload.errors,
        };
    }

    try {
        // API Call
        const response = await serverFetch.post("/auth/forgot-password", {
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                email: validationPayload.email,
            }),
        });

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message || "Failed to send reset link");
        }

        return {
            success: true,
            message: "Password reset link has been sent to your email!",
        };
    } catch (error: any) {
        return {
            success: false,
            message: error?.message || "Something went wrong",
            formData: validationPayload,
        };
    }
}

export async function changePassword(_prevState: any, formData: FormData) {
    // Build validation payload
    const validationPayload = {
        oldPassword: formData.get("oldPassword") as string,
        newPassword: formData.get("newPassword") as string,
        confirmPassword: formData.get("confirmPassword") as string,
    };

    // Validate
    const validatedPayload = zodValidator(
        validationPayload,
        changePasswordSchema
    );

    if (!validatedPayload.success && validatedPayload.errors) {
        return {
            success: false,
            message: "Validation failed",
            formData: validationPayload,
            errors: validatedPayload.errors,
        };
    }

    try {
        // API Call
        const response = await serverFetch.post("/auth/change-password", {
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                oldPassword: validationPayload.oldPassword,
                newPassword: validationPayload.newPassword,
            }),
        });

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message || "Password change failed");
        }

        return {
            success: true,
            message: result.message || "Password changed successfully!",
        };
    } catch (error: any) {
        return {
            success: false,
            message: error?.message || "Something went wrong",
            formData: validationPayload,
        };
    }
}