import { useState, useEffect } from "react";
import { useFetcher } from "react-router";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { cn } from "~/lib/utils";

interface StarRatingInputProps {
  courseSlug: string;
  currentRating: number | null;
}

export function StarRatingInput({ courseSlug, currentRating }: StarRatingInputProps) {
  const fetcher = useFetcher();
  const [hovered, setHovered] = useState<number | null>(null);

  const isSubmitting = fetcher.state !== "idle";
  const displayRating = hovered ?? (fetcher.formData ? Number(fetcher.formData.get("rating")) : null) ?? currentRating ?? 0;

  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data) {
      if ((fetcher.data as { success?: boolean }).success) {
        toast.success("Rating saved");
      } else if ((fetcher.data as { error?: string }).error) {
        toast.error((fetcher.data as { error: string }).error);
      }
    }
  }, [fetcher.state, fetcher.data]);

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-sm font-medium">Your rating</p>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Click a star to rate this course
      </p>
      <fetcher.Form method="post" className="mt-3">
        <div
          className="flex items-center gap-1"
          onMouseLeave={() => setHovered(null)}
        >
          {Array.from({ length: 5 }, (_, i) => {
            const value = i + 1;
            const filled = value <= displayRating;
            return (
              <button
                key={value}
                type="submit"
                name="rating"
                value={String(value)}
                disabled={isSubmitting}
                onMouseEnter={() => setHovered(value)}
                className={cn(
                  "rounded transition-transform hover:scale-110 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed",
                  isSubmitting && "pointer-events-none"
                )}
                aria-label={`Rate ${value} star${value !== 1 ? "s" : ""}`}
              >
                <Star
                  size={28}
                  className={
                    filled
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-zinc-300"
                  }
                />
              </button>
            );
          })}
        </div>
      </fetcher.Form>
      {fetcher.state === "idle" && fetcher.data && (fetcher.data as { success?: boolean }).success && (
        <p className="mt-2 text-xs font-medium text-green-600">Saved</p>
      )}
    </div>
  );
}
