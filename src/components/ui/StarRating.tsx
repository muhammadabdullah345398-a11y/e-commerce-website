import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  count?: number;
  size?: "sm" | "md";
  showNumber?: boolean;
}

export function StarRating({
  rating,
  count,
  size = "sm",
  showNumber = false,
}: StarRatingProps) {
  const starClass = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const rounded = Math.round(rating);

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={`${starClass} ${
              n <= rounded
                ? "fill-taupe text-taupe"
                : "fill-transparent text-borderline"
            }`}
          />
        ))}
      </div>
      {showNumber && (
        <span className="text-xs font-medium text-obsidian">
          {Number(rating).toFixed(1)}
        </span>
      )}
      {typeof count === "number" && (
        <span className="text-xs text-stone">({count})</span>
      )}
    </div>
  );
}
