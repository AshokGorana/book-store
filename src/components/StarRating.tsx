import { Star } from 'lucide-react';

type Props = {
  rating: number;
  size?: number;
  showNumber?: boolean;
  reviewCount?: number;
};

export default function StarRating({ rating, size = 16, showNumber = false, reviewCount }: Props) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.floor(rating);
          const half = !filled && star <= Math.ceil(rating) && rating % 1 >= 0.5;
          return (
            <Star
              key={star}
              size={size}
              className={
                filled || half
                  ? 'text-amber-400 fill-amber-400'
                  : 'text-stone-300 fill-stone-300'
              }
            />
          );
        })}
      </div>
      {showNumber && (
        <span className="text-sm text-stone-600 ml-1">
          {rating.toFixed(1)}
          {reviewCount !== undefined && (
            <span className="text-stone-400"> ({reviewCount})</span>
          )}
        </span>
      )}
    </div>
  );
}
