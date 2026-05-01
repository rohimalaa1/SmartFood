// src/components/StarRating.jsx
export default function StarRating({ rating, size = 'sm', interactive = false, onRatingChange }) {
  const sizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
    xl: 'text-2xl'
  };
  
  const starClass = sizes[size] || sizes.md;
  const fullStar = '★';
  const emptyStar = '☆';
  
  const handleClick = (index) => {
    if (interactive && onRatingChange) {
      onRatingChange(index + 1);
    }
  };

  return (
    <div className="flex gap-0.5">
      {[...Array(5)].map((_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => handleClick(i)}
          className={`${starClass} ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'} ${
            i < rating ? 'text-yellow-500' : 'text-gray-300'
          }`}
          disabled={!interactive}
        >
          {i < rating ? fullStar : emptyStar}
        </button>
      ))}
    </div>
  );
}