"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
    Star,
    Send,
    Loader2,
    Stethoscope,
    MessageSquareText,
    ShieldCheck,
    CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createReview } from "@/services/Patient/reviewManagement";

interface ReviewDialogProps {
    isOpen: boolean;
    onClose: () => void;
    appointmentId: string;
    doctorName: string;
}

const ratingOptions = [
    {
        label: "Select your rating",
        color: "text-slate-500 bg-slate-100",
    },
    {
        label: "Very Poor",
        color: "text-rose-700 bg-rose-100",
    },
    {
        label: "Poor",
        color: "text-orange-700 bg-orange-100",
    },
    {
        label: "Average",
        color: "text-amber-700 bg-amber-100",
    },
    {
        label: "Very Good",
        color: "text-blue-700 bg-blue-100",
    },
    {
        label: "Excellent",
        color: "text-emerald-700 bg-emerald-100",
    },
];

export default function ReviewDialog({
    isOpen,
    onClose,
    appointmentId,
    doctorName,
}: ReviewDialogProps) {
    const router = useRouter();

    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const activeRating = hoverRating || rating;
    const ratingStyle = ratingOptions[activeRating];

    const resetForm = () => {
        setRating(0);
        setHoverRating(0);
        setComment("");
    };

    const handleClose = () => {
        if (isSubmitting) return;

        resetForm();
        onClose();
    };

    const handleSubmit = async (
        e: FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (isSubmitting) return;

        if (rating < 1 || rating > 5) {
            toast.error("Please select a rating");
            return;
        }

        if (comment.trim().length < 10) {
            toast.error("Please write at least 10 characters");
            return;
        }

        if (comment.trim().length > 500) {
            toast.error("Review cannot exceed 500 characters");
            return;
        }

        setIsSubmitting(true);

        try {
            const result = await createReview({ appointmentId, rating, comment: comment.trim() });

            if (result.success) {
                toast.success(
                    result.message || "Review submitted successfully!"
                );

                resetForm();
                onClose();
                router.refresh();
            } else {
                toast.error(
                    result.message || "Failed to submit review"
                );
            }
        } catch (error) {
            console.error("Review submission failed:", error);

            toast.error("Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) handleClose();
            }}
        >
            <DialogContent className="max-h-[90dvh] gap-0 overflow-y-auto rounded-2xl border-0 p-0 shadow-2xl sm:max-w-lg">

                {/* Header */}
                <DialogHeader className="relative overflow-hidden border-b border-amber-200/60 bg-linear-to-br from-amber-50 via-orange-100 to-yellow-100 px-6 py-6">

                    <div className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full bg-orange-300/30 blur-3xl" />

                    <div className="relative flex items-center gap-4 pr-4">

                        <div className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-amber-400 to-orange-600 text-white shadow-lg shadow-orange-500/30">
                            <Star className="size-7 fill-white/30" />
                        </div>

                        <div className="space-y-1.5 text-left">

                            <DialogTitle className="text-xl font-bold tracking-tight text-amber-950">
                                Share Your Experience
                            </DialogTitle>

                            <DialogDescription className="text-xs leading-relaxed text-amber-800">
                                Help other patients by sharing your
                                consultation experience.
                            </DialogDescription>

                        </div>
                    </div>

                </DialogHeader>

                <form onSubmit={handleSubmit}>

                    <div className="space-y-5 px-6 py-6">

                        {/* Doctor Information */}
                        <div className="flex items-center gap-4 rounded-xl border border-blue-200/70 bg-linear-to-br from-blue-50 via-indigo-50 to-violet-50 p-4">

                            <div className="flex size-13 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/20">
                                <Stethoscope className="size-6" />
                            </div>

                            <div className="min-w-0 flex-1 space-y-1">

                                <h3 className="truncate text-sm font-bold text-slate-900">
                                    {doctorName}
                                </h3>

                                <p className="text-xs font-medium text-indigo-600">
                                    Online Consultation
                                </p>

                                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600">
                                    <CheckCircle2 className="size-3.5" />
                                    Appointment Completed
                                </div>

                            </div>
                        </div>

                        {/* Star Rating */}
                        <div className="space-y-4 rounded-2xl border border-amber-100 bg-linear-to-b from-amber-50/80 to-background p-5 text-center dark:from-amber-950/20">

                            <div className="space-y-1">
                                <h3 className="text-base font-bold">
                                    How was your consultation?
                                </h3>

                                <p className="text-xs text-muted-foreground">
                                    Select a star to rate your experience.
                                </p>
                            </div>

                            <div
                                role="group"
                                aria-label="Consultation rating"
                                className="flex items-center justify-center gap-1 sm:gap-3"
                                onMouseLeave={() => setHoverRating(0)}
                            >
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        disabled={isSubmitting}
                                        aria-label={`Rate ${star} out of 5 stars`}
                                        aria-pressed={rating === star}
                                        onMouseEnter={() =>
                                            setHoverRating(star)
                                        }
                                        onClick={() => setRating(star)}
                                        className="cursor-pointer rounded-lg p-1.5 transition-all duration-200 hover:-translate-y-1 hover:scale-110 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                                    >
                                        <Star
                                            className={`size-8 transition-all duration-200 sm:size-10 ${star <= activeRating
                                                    ? "fill-amber-400 text-amber-500 drop-shadow-sm"
                                                    : "fill-slate-100 text-slate-300 dark:fill-slate-800 dark:text-slate-600"
                                                }`}
                                        />
                                    </button>
                                ))}
                            </div>

                            {/* Dynamic Rating Text */}
                            <div className="flex h-8 items-center justify-center">
                                <span
                                    aria-live="polite"
                                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${ratingStyle.color}`}
                                >
                                    {activeRating > 0 && (
                                        <>
                                            <Star className="size-3.5 fill-current" />
                                            {activeRating}.0 —
                                        </>
                                    )}

                                    {ratingStyle.label}
                                </span>
                            </div>

                        </div>

                        {/* Review Form */}
                        <div className="space-y-2.5">

                            <Label
                                htmlFor="review-comment"
                                className="flex items-center gap-2 font-semibold"
                            >
                                <MessageSquareText className="size-4 text-orange-500" />

                                Your Review

                                <span className="text-rose-500">*</span>
                            </Label>

                            <Textarea
                                id="review-comment"
                                name="comment"
                                placeholder="Tell us about your experience with the doctor..."
                                value={comment}
                                onChange={(e) =>
                                    setComment(e.target.value)
                                }
                                minLength={10}
                                maxLength={500}
                                rows={5}
                                required
                                disabled={isSubmitting}
                                className="min-h-30 resize-none rounded-xl border-border bg-muted/20 p-4 text-sm leading-relaxed transition-all hover:border-amber-300 focus-visible:border-amber-400 focus-visible:ring-4 focus-visible:ring-amber-500/10"
                            />

                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Minimum 10 characters</span>

                                <span className="font-medium tabular-nums">
                                    {comment.length}/500
                                </span>
                            </div>

                            {/* Character Progress */}
                            <div className="h-1 overflow-hidden rounded-full bg-muted">
                                <div
                                    className="h-full rounded-full bg-linear-to-r from-amber-400 to-orange-500 transition-all duration-300"
                                    style={{
                                        width: `${(comment.length / 500) * 100}%`,
                                    }}
                                />
                            </div>

                        </div>

                        {/* Privacy Information */}
                        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">

                            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" />

                            <div className="space-y-1">
                                <p className="text-xs font-semibold text-emerald-800">
                                    Honest & Respectful Feedback
                                </p>

                                <p className="text-[11px] leading-relaxed text-emerald-700">
                                    Please avoid sharing personal or
                                    sensitive medical information.
                                </p>
                            </div>

                        </div>

                    </div>

                    {/* Footer */}
                    <DialogFooter className="gap-2 border-t bg-muted/30 px-6 py-4">

                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={isSubmitting}
                            className="h-11 rounded-xl px-6"
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={
                                isSubmitting ||
                                rating === 0 ||
                                comment.trim().length < 10
                            }
                            className="h-11 min-w-40 rounded-xl border-0 bg-linear-to-r from-amber-500 via-orange-500 to-orange-600 px-5 font-semibold text-white shadow-lg shadow-orange-500/25 transition-all hover:from-amber-600 hover:to-orange-700 active:scale-[0.97]"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    <Send className="size-4" />
                                    Submit Review
                                </>
                            )}
                        </Button>

                    </DialogFooter>
                </form>

            </DialogContent>
        </Dialog>
    );
}