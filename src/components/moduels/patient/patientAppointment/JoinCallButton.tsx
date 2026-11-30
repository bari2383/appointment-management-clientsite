
"use client";

import { Button } from "@/components/ui/button";
import { getVideoCallLink } from "@/services/Appointment/appointmentManagement";
import { Loader2, Video } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface JoinCallButtonProps {
  appointmentId: string;
  startDateTime: string;
  endDateTime: string;
  disabled?: boolean;
  className?: string;
}

const JOIN_BEFORE_MS = 10 * 60 * 1000;
const SKIP_TIME_CHECK = process.env.NEXT_PUBLIC_VIDEO_CALL_SKIP_TIME_CHECK === "true";

export default function JoinCallButton({
  appointmentId,
  startDateTime,
  endDateTime,
  disabled = false,
  className = "",
}: JoinCallButtonProps) {
  const [now, setNow] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const start = new Date(startDateTime).getTime();
  const end = new Date(endDateTime).getTime();
  const isValidTime = Number.isFinite(start) && Number.isFinite(end) && end > start;
  const isTooEarly = now !== null && !SKIP_TIME_CHECK && now < start - JOIN_BEFORE_MS;
  const isOver = now !== null && now >= end;
  const canJoin = now !== null && isValidTime && !disabled && !isTooEarly && !isOver;

  const handleJoin = async () => {
    if (!canJoin || isLoading) return;

    setIsLoading(true);
    const callWindow = window.open("", "_blank");
    if (callWindow) callWindow.opener = null;

    try {
      const result = await getVideoCallLink(appointmentId);

      if (!result?.success || !result.data?.url) {
        throw new Error(result?.message || "Could not join the call");
      }

      if (callWindow && !callWindow.closed) {
        callWindow.location.href = result.data.url;
      } else {
        window.location.href = result.data.url;
      }
    } catch (error) {
      callWindow?.close();
      toast.error(error instanceof Error ? error.message : "Could not join the call");
    } finally {
      setIsLoading(false);
    }
  };

  let label = "Join Video Call";

  if (!isValidTime) label = "Invalid appointment time";
  else if (isOver) label = "Appointment time is over";
  else if (disabled) label = "Video Call Unavailable";
  else if (isTooEarly) label = "Opens 10 min before";

  return (
    <Button
      type="button"
      onClick={handleJoin}
      disabled={!canJoin || isLoading}
      className={`gap-2 rounded-xl disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {isLoading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Video className="size-4" />
      )}
      {label}
    </Button>
  );
}
