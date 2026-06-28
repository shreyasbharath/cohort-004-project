import { useState, useEffect } from "react";
import { useFetcher } from "react-router";
import { toast } from "sonner";
import { cn } from "~/lib/utils";
import { MAX_RATING, StarIcon } from "./star-row";
import type { action } from "~/routes/courses.$slug";

interface StarRatingInputProps {
  currentRating: number | null;
  className?: string;
}

export function StarRatingInput({ currentRating, className }: StarRatingInputProps) {
  const fetcher = useFetcher<typeof action>();
  const [preview, setPreview] = useState<number | null>(null);

  const isSubmitting = fetcher.state !== "idle";
  const failed =
    fetcher.state === "idle" && !!fetcher.data && "error" in fetcher.data;
  // Drop the optimistic value once a save has failed so a rejected save
  // does not linger as a filled rating.
  const optimistic =
    !failed && fetcher.formData ? Number(fetcher.formData.get("rating")) : null;
  const selectedRating = optimistic ?? currentRating;
  const displayRating = preview ?? selectedRating ?? 0;

  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data) {
      if ("success" in fetcher.data && fetcher.data.success) {
        toast.success("Rating saved");
      } else if ("error" in fetcher.data && fetcher.data.error) {
        toast.error(fetcher.data.error);
      }
    }
  }, [fetcher.state, fetcher.data]);

  return (
    <div className={cn("rounded-lg border border-border bg-card p-4", className)}>
      <p className="text-sm font-medium">Your rating</p>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Click a star to rate this course
      </p>
      <fetcher.Form method="post" className="mt-3">
        <div
          role="radiogroup"
          aria-label="Your rating"
          className="flex items-center gap-1"
          onMouseLeave={() => setPreview(null)}
        >
          {Array.from({ length: MAX_RATING }, (_, i) => {
            const value = i + 1;
            const filled = value <= displayRating;
            return (
              <button
                key={value}
                type="submit"
                name="rating"
                value={String(value)}
                disabled={isSubmitting}
                role="radio"
                aria-checked={value === selectedRating}
                onMouseEnter={() => setPreview(value)}
                onFocus={() => setPreview(value)}
                onBlur={() => setPreview(null)}
                className={cn(
                  "rounded transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed",
                  isSubmitting && "pointer-events-none"
                )}
                aria-label={`Rate ${value} star${value !== 1 ? "s" : ""}`}
              >
                <StarIcon filled={filled} size={28} />
              </button>
            );
          })}
        </div>
      </fetcher.Form>
    </div>
  );
}
