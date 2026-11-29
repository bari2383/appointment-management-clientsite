"use client";

import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";

import { Card, CardContent } from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import { getReviewsById } from "@/services/Patient/reviewManagement";

import { format, isValid } from "date-fns";

import {
    Star,
    CalendarDays,
    MessageSquareText,
    MessageCircle,
    Quote,
    UserRound,
    AlertCircle,
    RefreshCw,
    Sparkles,
} from "lucide-react";

import { useEffect, useState } from "react";

interface Review {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;

    patient?: {
        name: string;
        profilePhoto?: string | null;
    } | null;
}

interface DoctorReviewsProps {
    doctorId: string;
}

const ratingLabels: Record<number, string> = {
    1: "Poor",
    2: "Fair",
    3: "Good",
    4: "Very Good",
    5: "Excellent",
};

/* ================= RATING STARS ================= */

const RatingStars = ({
    rating,
    size = "size-4",
}: {
    rating: number;
    size?: string;
}) => {
    return (
        <div
            role="img"
            aria-label={`${rating.toFixed(1)} out of 5 stars`}
            className="flex items-center gap-1"
        >
            {Array.from({ length: 5 }, (_, index) => {
                const percentage = Math.min(
                    100,
                    Math.max(0, (rating - index) * 100)
                );

                return (
                    <span
                        key={index}
                        aria-hidden="true"
                        className={`relative inline-flex shrink-0 ${size}`}
                    >
                        {/* Empty Star */}
                        <Star
                            className={`${size} fill-slate-100 text-slate-300 dark:fill-slate-800 dark:text-slate-600`}
                        />

                        {/* Filled Star */}
                        <span
                            className="absolute inset-y-0 left-0 overflow-hidden"
                            style={{
                                width: `${percentage}%`,
                            }}
                        >
                            <Star
                                className={`${size} max-w-none fill-amber-400 text-amber-500`}
                            />
                        </span>
                    </span>
                );
            })}
        </div>
    );
};

/* ================= REVIEW SKELETON ================= */

const ReviewSkeleton = () => {
    return (
        <div
            role="status"
            aria-label="Loading patient reviews"
            className="space-y-5 animate-pulse motion-reduce:animate-none"
        >
            {/* Rating Overview Skeleton */}
            <div className="grid gap-6 rounded-2xl border border-amber-100 bg-amber-50/50 p-6 sm:grid-cols-[150px_1fr] dark:border-slate-700 dark:bg-slate-800/40">

                <div className="flex flex-col items-center gap-3">

                    <div className="h-12 w-20 rounded-lg bg-amber-200/70 dark:bg-slate-700" />

                    <div className="h-4 w-28 rounded-full bg-amber-200/70 dark:bg-slate-700" />

                    <div className="h-3 w-24 rounded-full bg-amber-100 dark:bg-slate-700" />

                </div>

                <div className="space-y-3">

                    {Array.from({ length: 5 }, (_, index) => (
                        <div
                            key={index}
                            className="flex items-center gap-3"
                        >
                            <div className="size-4 rounded bg-amber-200/60 dark:bg-slate-700" />

                            <div className="h-2.5 flex-1 rounded-full bg-amber-200/50 dark:bg-slate-700" />

                            <div className="size-3 rounded bg-amber-200/60 dark:bg-slate-700" />
                        </div>
                    ))}

                </div>

            </div>

            {/* Review Card Skeleton */}

            {Array.from({ length: 2 }, (_, index) => (
                <div
                    key={index}
                    className="space-y-4 rounded-2xl border border-slate-200 p-5 dark:border-slate-700"
                >

                    <div className="flex items-center gap-3">

                        <div className="size-12 rounded-xl bg-slate-200 dark:bg-slate-700" />

                        <div className="flex-1 space-y-2">

                            <div className="h-4 w-32 rounded-full bg-slate-200 dark:bg-slate-700" />

                            <div className="h-3 w-24 rounded-full bg-slate-100 dark:bg-slate-800" />

                        </div>

                        <div className="h-8 w-14 rounded-lg bg-amber-100 dark:bg-slate-700" />

                    </div>

                    <div className="space-y-2">

                        <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800" />

                        <div className="h-3 w-4/5 rounded-full bg-slate-100 dark:bg-slate-800" />

                    </div>

                </div>
            ))}

        </div>
    );
};

/* ================= MAIN COMPONENT ================= */

export default function DoctorReviews({
    doctorId,
}: DoctorReviewsProps) {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let isActive = true;

        const loadReviews = async () => {
            try {
                setLoading(true);
                setError(null);
                setReviews([]);

                const response = await getReviewsById(doctorId);

                if (!isActive) return;

                if (
                    response.success &&
                    Array.isArray(response.data)
                ) {
                    setReviews(response.data);
                } else {
                    setError(
                        response.message ||
                        "Unable to load patient reviews."
                    );
                }
            } catch (error) {
                console.error("Error loading reviews:", error);

                if (isActive) {
                    setError(
                        "Something went wrong while loading reviews."
                    );
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        loadReviews();

        return () => {
            isActive = false;
        };
    }, [doctorId, retryCount]);

    /* ================= REVIEW STATISTICS ================= */

    const totalReviews = reviews.length;

    const averageRating = totalReviews
        ? reviews.reduce(
            (sum, review) => sum + Number(review.rating),
            0
        ) / totalReviews
        : 0;

    const ratingDistribution = [5, 4, 3, 2, 1].map(
        (rating) => {
            const count = reviews.filter(
                (review) => Number(review.rating) === rating
            ).length;

            return {
                rating,
                count,
                percentage: totalReviews
                    ? (count / totalReviews) * 100
                    : 0,
            };
        }
    );

    const getPatientInitials = (name?: string) => {
        return (name || "")
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .map((word) => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
    };

    const formatReviewDate = (date?: string) => {
        if (!date) return null;

        const parsedDate = new Date(date);

        return isValid(parsedDate)
            ? format(parsedDate, "MMM d, yyyy")
            : null;
    };

    return (
        <Card className="relative gap-0 overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white py-0 shadow-[0_18px_55px_-30px_rgba(15,23,42,0.2)] dark:border-slate-800 dark:bg-slate-900">

            {/* ================= TOP ACCENT ================= */}

            <div className="absolute inset-x-0 top-0 z-10 h-1 bg-linear-to-r from-amber-400 via-orange-500 to-indigo-500" />

            {/* ================= SECTION HEADER ================= */}

            <div className="relative isolate overflow-hidden border-b border-amber-100/80 bg-linear-to-br from-amber-50 via-orange-50/60 to-indigo-50/80 px-5 py-6 sm:px-7 sm:py-7 dark:border-slate-800 dark:from-amber-950/20 dark:via-slate-900 dark:to-indigo-950/30">

                {/* Background Decorations */}

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full bg-orange-200/40 blur-3xl dark:bg-orange-500/10"
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 left-1/3 size-52 rounded-full bg-indigo-200/30 blur-3xl dark:bg-indigo-500/10"
                />

                <div className="relative flex flex-wrap items-center justify-between gap-4">

                    <div className="flex items-start gap-3.5">

                        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-orange-500/25 ring-4 ring-white/70 dark:ring-amber-500/10">

                            <MessageSquareText className="size-6" />

                        </div>

                        <div className="min-w-0 space-y-1">

                            <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                                Patient Reviews & Ratings
                            </h3>

                            <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                Discover what patients say about
                                their consultation experience.
                            </p>

                        </div>

                    </div>

                    {!loading && !error && totalReviews > 0 && (
                        <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-amber-700 shadow-sm backdrop-blur-sm dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400">

                            <MessageCircle className="size-3.5" />

                            {totalReviews}{" "}
                            {totalReviews === 1
                                ? "Review"
                                : "Reviews"}

                        </div>
                    )}

                </div>

            </div>

            <CardContent className="space-y-6 p-5 sm:p-7">

                {/* ================= LOADING STATE ================= */}

                {loading ? (
                    <ReviewSkeleton />

                ) : error ? (

                    /* ================= ERROR STATE ================= */

                    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200/70 bg-rose-50/60 px-6 py-12 text-center dark:border-rose-900/50 dark:bg-rose-950/20">

                        <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-500 ring-4 ring-rose-50 dark:bg-rose-950 dark:ring-rose-900/30">

                            <AlertCircle className="size-8" />

                        </div>

                        <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
                            Unable to Load Reviews
                        </h4>

                        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                            {error}
                        </p>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                setRetryCount((count) => count + 1)
                            }
                            className="mt-5 h-10 gap-2 rounded-xl border-rose-200 bg-white text-rose-600 hover:bg-rose-100 hover:text-rose-700 dark:border-rose-900 dark:bg-slate-900 dark:text-rose-400"
                        >

                            <RefreshCw className="size-4" />

                            Try Again

                        </Button>

                    </div>

                ) : totalReviews === 0 ? (

                    /* ================= EMPTY STATE ================= */

                    <div className="relative isolate overflow-hidden rounded-2xl border border-dashed border-amber-200 bg-linear-to-br from-amber-50/70 via-white to-indigo-50/50 px-6 py-12 text-center dark:border-slate-700 dark:from-amber-950/10 dark:via-slate-900 dark:to-indigo-950/20">

                        <div
                            aria-hidden="true"
                            className="absolute -right-16 -top-16 size-48 rounded-full bg-amber-100/60 blur-3xl dark:bg-amber-500/5"
                        />

                        <div className="relative flex flex-col items-center">

                            <div className="relative mb-5">

                                <div className="flex size-20 items-center justify-center rounded-3xl bg-linear-to-br from-amber-100 to-orange-100 text-amber-500 ring-8 ring-amber-50 dark:from-amber-950 dark:to-orange-950 dark:ring-amber-500/5">

                                    <MessageCircle className="size-9" />

                                </div>

                                <div className="absolute -right-2 -top-2 flex size-8 items-center justify-center rounded-xl border-2 border-white bg-amber-400 text-white shadow-md dark:border-slate-900">

                                    <Sparkles className="size-4" />

                                </div>

                            </div>

                            <h4 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                                No Reviews Yet
                            </h4>

                            <p className="mt-2 max-w-xs text-sm leading-7 text-slate-500 dark:text-slate-400">
                                Patient feedback will appear here
                                after reviews are submitted.
                            </p>

                        </div>

                    </div>

                ) : (

                    <>

                        {/* ================= RATING OVERVIEW ================= */}

                        <div className="relative isolate overflow-hidden rounded-2xl border border-amber-200/70 bg-linear-to-br from-amber-50 via-orange-50/60 to-yellow-50 p-5 sm:p-7 dark:border-amber-900/40 dark:from-amber-950/30 dark:via-orange-950/10 dark:to-slate-900">

                            <div
                                aria-hidden="true"
                                className="absolute -right-20 -top-24 size-64 rounded-full bg-orange-200/40 blur-3xl dark:bg-orange-500/10"
                            />

                            <div className="relative grid items-center gap-7 sm:grid-cols-[160px_1fr] lg:grid-cols-[190px_1fr]">

                                {/* Average Rating */}

                                <div className="flex flex-col items-center justify-center gap-3 text-center">

                                    <div className="flex items-end gap-1">

                                        <span className="text-5xl font-bold leading-none tracking-tighter text-amber-600 sm:text-6xl dark:text-amber-400">

                                            {averageRating.toFixed(1)}

                                        </span>

                                        <span className="mb-1 text-lg font-medium text-amber-700/50 dark:text-amber-500/60">
                                            /5
                                        </span>

                                    </div>

                                    <RatingStars
                                        rating={averageRating}
                                        size="size-5"
                                    />

                                    <div className="rounded-full border border-amber-200 bg-white/70 px-3 py-1 text-xs font-semibold text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400">

                                        {ratingLabels[
                                            Math.round(averageRating)
                                        ] || "Patient Rating"}

                                    </div>

                                    <p className="text-xs text-slate-500 dark:text-slate-400">

                                        Based on {totalReviews}{" "}
                                        {totalReviews === 1
                                            ? "review"
                                            : "reviews"}

                                    </p>

                                </div>

                                {/* Rating Distribution */}

                                <div className="space-y-3.5 sm:border-l sm:border-amber-200/80 sm:pl-7 dark:sm:border-amber-900/50">

                                    {ratingDistribution.map((item) => (

                                        <div
                                            key={item.rating}
                                            className="flex items-center gap-3"
                                        >

                                            <div className="flex w-8 shrink-0 items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">

                                                {item.rating}

                                                <Star className="size-3.5 fill-amber-400 text-amber-500" />

                                            </div>

                                            <div
                                                role="progressbar"
                                                aria-label={`${item.rating} star reviews`}
                                                aria-valuemin={0}
                                                aria-valuemax={100}
                                                aria-valuenow={item.percentage}
                                                className="h-2.5 flex-1 overflow-hidden rounded-full bg-amber-200/40 dark:bg-slate-800"
                                            >

                                                <div
                                                    className="h-full rounded-full bg-linear-to-r from-amber-400 to-orange-500 transition-[width] duration-700 motion-reduce:transition-none"
                                                    style={{
                                                        width: `${item.percentage}%`,
                                                    }}
                                                />

                                            </div>

                                            <span className="w-7 text-right text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">

                                                {item.count}

                                            </span>

                                        </div>

                                    ))}

                                </div>

                            </div>

                        </div>

                        {/* ================= REVIEW LIST HEADER ================= */}

                        <div className="flex items-center justify-between gap-3">

                            <div className="flex items-center gap-2">

                                <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">

                                    <MessageCircle className="size-4" />

                                </div>

                                <h4 className="font-semibold tracking-tight text-slate-900 dark:text-white">
                                    Patient Feedback
                                </h4>

                            </div>

                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">

                                {totalReviews}{" "}
                                {totalReviews === 1
                                    ? "review"
                                    : "reviews"}

                            </span>

                        </div>

                        {/* ================= REVIEW CARDS ================= */}

                        <div className="space-y-4">

                            {reviews.map((review, index) => {

                                const patientName =
                                    review.patient?.name ||
                                    "Anonymous Patient";

                                const initials = getPatientInitials(
                                    review.patient?.name
                                );

                                const reviewDate = formatReviewDate(
                                    review.createdAt
                                );

                                const rating = Number(review.rating);

                                return (
                                    <article
                                        key={review.id}
                                        className="group relative isolate overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 transition-all duration-300 hover:border-indigo-200 hover:shadow-[0_12px_35px_-18px_rgba(79,70,229,0.22)] sm:p-5 animate-in fade-in slide-in-from-bottom-2 fill-mode-backwards motion-reduce:animate-none dark:border-slate-700 dark:bg-slate-800/30 dark:hover:border-indigo-500/30"
                                        style={{
                                            animationDelay: `${Math.min(
                                                index * 80,
                                                400
                                            )}ms`,
                                        }}
                                    >

                                        {/* Decorative Side Border */}

                                        <div className="absolute inset-y-5 left-0 w-0.75 rounded-r-full bg-linear-to-b from-indigo-500 via-blue-500 to-cyan-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                                        {/* Patient Information */}

                                        <div className="flex items-start gap-3.5">

                                            <Avatar className="size-12 shrink-0 rounded-2xl! border-2 border-white bg-indigo-50 shadow-md ring-1 ring-indigo-100 sm:size-14 dark:border-slate-800 dark:ring-indigo-500/20">

                                                {review.patient?.profilePhoto && (
                                                    <AvatarImage
                                                        src={
                                                            review.patient
                                                                .profilePhoto
                                                        }
                                                        alt={patientName}
                                                        className="object-cover"
                                                    />
                                                )}

                                                <AvatarFallback className="rounded-none! bg-linear-to-br from-blue-500 via-indigo-500 to-violet-600 text-base font-semibold text-white">

                                                    {initials || (
                                                        <UserRound className="size-6" />
                                                    )}

                                                </AvatarFallback>

                                            </Avatar>

                                            <div className="min-w-0 flex-1 space-y-1.5">

                                                <h4 className="wrap-break-word text-base font-semibold tracking-tight text-slate-900 dark:text-white">

                                                    {patientName}

                                                </h4>

                                                {reviewDate && (
                                                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">

                                                        <CalendarDays className="size-3.5 text-indigo-400" />

                                                        {reviewDate}

                                                    </div>
                                                )}

                                            </div>

                                            {/* Individual Rating */}

                                            <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-200/80 bg-linear-to-br from-amber-50 to-orange-50 px-3 py-2 text-sm font-bold text-amber-700 shadow-sm dark:border-amber-900/50 dark:from-amber-950/40 dark:to-orange-950/30 dark:text-amber-400">

                                                <Star className="size-4 fill-amber-400 text-amber-500" />

                                                {rating.toFixed(1)}

                                            </div>

                                        </div>

                                        {/* Review Stars */}

                                        <div className="mt-4 flex flex-wrap items-center gap-3">

                                            <RatingStars
                                                rating={rating}
                                                size="size-4"
                                            />

                                            <span className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" />

                                            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">

                                                {ratingLabels[
                                                    Math.round(rating)
                                                ] || "Rated"}

                                            </span>

                                        </div>

                                        {/* Review Comment */}

                                        <div className="relative mt-4 overflow-hidden rounded-xl border border-indigo-100/60 bg-linear-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 p-4 sm:p-5 dark:border-slate-700 dark:from-slate-800/70 dark:via-slate-800/40 dark:to-indigo-950/20">

                                            <Quote
                                                aria-hidden="true"
                                                className="mb-2 size-6 rotate-180 fill-indigo-100 text-indigo-300 dark:fill-indigo-950 dark:text-indigo-700"
                                            />

                                            <p className="relative whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-600 dark:text-slate-300">

                                                {review.comment ||
                                                    "No written feedback provided."}

                                            </p>

                                        </div>

                                    </article>
                                );
                            })}

                        </div>

                    </>
                )}

            </CardContent>

        </Card>
    );
}