
import React from 'react';

interface ErrorDisplayProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message, onRetry }) => {
  return (
    <div className="bg-error-bg border border-error-border text-error-text px-4 py-3 rounded-lg relative shadow-md mx-4" role="alert">
      <div className="flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 mr-2 text-red-400">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
        </svg>
        <div>
          <strong className="font-bold">Oops! A glitch in The Sphere.</strong>
          <span className="block sm:inline ml-1 text-sm">{message}</span>
        </div>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 w-full sm:w-auto sm:ml-auto block bg-accent hover:bg-accent-hover text-white font-semibold py-1.5 px-4 rounded-full text-sm transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
};