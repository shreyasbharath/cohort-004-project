import { cn } from "~/lib/utils";
import { MAX_RATING, StarIcon } from "./star-row";

interface StarRatingDisplayProps {
  average: number;
  count: number;
  className?: string;
}

export function StarRatingDisplay({ average, count, className }: StarRatingDisplayProps) {
  if (count === 0) {
    return (
      <span className={cn("text-sm text-muted-foreground", className)}>
        No ratings yet
      </span>
    );
  }

  const filledCount = Math.round(average);
  const label = `Rated ${average.toFixed(1)} out of ${MAX_RATING}, ${count} ${count === 1 ? "rating" : "ratings"}`;

  return (
    <div
      role="img"
      aria-label={label}
      className={cn("flex items-center gap-1.5", className)}
    >
      <span className="flex items-center gap-0.5">
        {Array.from({ length: MAX_RATING }, (_, i) => (
          <StarIcon key={i} filled={i < filledCount} size={16} />
        ))}
      </span>
      <span aria-hidden className="text-sm font-semibold">{average.toFixed(1)}</span>
      <span aria-hidden className="text-sm text-muted-foreground">
        ({count} {count === 1 ? "rating" : "ratings"})
      </span>
    </div>
  );
}
