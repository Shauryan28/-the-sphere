
import React from 'react';

export const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center space-y-2 py-8">
      <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-accent"></div>
      <p className="text-text-secondary text-sm">Loading...</p>
    </div>
  );
};
