
import React from 'react';

interface NewPostsIndicatorProps {
  count: number;
  onClick: () => void;
}

export const NewPostsIndicator: React.FC<NewPostsIndicatorProps> = ({ count, onClick }) => {
  if (count === 0) return null;

  return (
    <div className="sticky top-[60px] md:top-[60px] z-20 px-4 py-0 flex justify-center -mb-[1px]">
      {/* Negative margin to slightly overlap with border of element below if needed */}
      <button
        onClick={onClick}
        className="w-auto bg-accent hover:bg-accent-hover text-black font-semibold py-2 px-6 rounded-b-xl shadow-lg transform hover:scale-105 transition-all duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-accent focus:ring-opacity-50 text-sm"
        aria-live="polite" // Announces changes to screen readers
      >
        Show {count} new post{count > 1 ? 's' : ''}
        <span className="ml-2 animate-pulse">▼</span>
      </button>
    </div>
  );
};
