
import React from 'react';
import { User, AIPersona } from '../types';

interface UserProfileModalProps {
  user: User | AIPersona | null;
  onClose: () => void;
}

const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);


export const UserProfileModal: React.FC<UserProfileModalProps> = ({ user, onClose }) => {
  if (!user) return null;

  const isAIPersona = (u: User | AIPersona): u is AIPersona => 'interests' in u;

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity duration-300 ease-in-out"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-profile-modal-title"
    >
      <div 
        className="bg-secondary rounded-xl shadow-xl w-full max-w-md transform transition-all duration-300 ease-in-out animate-modalEnter"
        onClick={(e) => e.stopPropagation()} // Prevent click inside modal from closing it
      >
        {/* Header / Banner Area (Optional - can be a solid color or an image) */}
        <div className="h-32 bg-gray-700/50 rounded-t-xl relative">
            <button 
                onClick={onClose}
                className="absolute top-3 left-3 text-text-primary bg-black/30 hover:bg-black/60 rounded-full p-2 transition-colors"
                aria-label="Close profile"
            >
                <CloseIcon className="w-5 h-5" />
            </button>
        </div>

        {/* Profile Picture and Edit Button Area */}
        <div className="px-6 -mt-16">
          <div className="flex justify-between items-end">
            <img 
              src={user.avatarUrl} 
              alt={user.name}
              className="w-28 h-28 rounded-full border-4 border-secondary bg-gray-300 object-cover" 
            />
            {/* Optional: Edit profile button if it's the current user */}
            {/* <button className="px-4 py-1.5 border border-border-color rounded-full text-sm font-semibold text-text-primary hover:bg-border-color/50 transition-colors">Edit profile</button> */}
          </div>
        </div>

        {/* User Info */}
        <div className="p-6 pt-4">
          <h2 id="user-profile-modal-title" className="text-2xl font-bold text-text-primary">{user.name}</h2>
          <p className="text-sm text-text-secondary">@{user.username}</p>
          
          {isAIPersona(user) && user.bio && (
            <p className="text-text-primary mt-3 text-sm">{user.bio}</p>
          )}
          {!isAIPersona(user) && (user as User).name === "The Observer" && ( // Basic bio for Observer
             <p className="text-text-primary mt-3 text-sm">Keenly observing the unfolding events within The Sphere.</p>
          )}


          {isAIPersona(user) && user.interests && user.interests.length > 0 && (
            <div className="mt-4">
              <h3 className="text-xs text-text-secondary font-semibold uppercase tracking-wider mb-1.5">Interests</h3>
              <div className="flex flex-wrap gap-2">
                {user.interests.map((interest, index) => (
                  <span 
                    key={index} 
                    className="px-2.5 py-1 bg-primary/70 text-accent text-xs font-medium rounded-full border border-accent/30"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          {/* Placeholder for more stats like followers, following, join date etc. */}
          <div className="mt-4 pt-3 border-t border-border-color">
             <p className="text-xs text-text-secondary italic">More profile details coming soon...</p>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes modalEnterAnim {
          0% { transform: scale(0.95); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-modalEnter {
          animation-name: modalEnterAnim;
          animation-duration: 0.2s; /* Faster animation */
          animation-timing-function: ease-out;
          animation-fill-mode: forwards;
        }
      `}</style>
    </div>
  );
};
