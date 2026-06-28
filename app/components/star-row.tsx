import { Star } from "lucide-react";
import { cn } from "~/lib/utils";

export const MAX_RATING = 5;

interface StarIconProps {
  filled: boolean;
  size: number;
  className?: string;
}

// Single star glyph shared by the read-only display and the interactive picker.
// Always aria-hidden: the accessible name lives on the wrapping role.
export function StarIcon({ filled, size, className }: StarIconProps) {
  return (
    <Star
      size={size}
      aria-hidden
      className={cn(
        filled ? "fill-yellow-400 text-yellow-400" : "text-zinc-300",
        className
      )}
    />
  );
}
