import { Star } from "lucide-react";
import { cn } from "~/lib/utils";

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

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            size={16}
            className={
              i < filledCount
                ? "fill-yellow-400 text-yellow-400"
                : "text-zinc-300"
            }
          />
        ))}
      </div>
      <span className="text-sm font-semibold">{average.toFixed(1)}</span>
      <span className="text-sm text-muted-foreground">
        ({count} {count === 1 ? "rating" : "ratings"})
      </span>
    </div>
  );
}
