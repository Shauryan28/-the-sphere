
import React from 'react';

interface NavbarProps {
  userName: string;
  userAvatarUrl: string;
  onCreatePost: () => void; 
}

const SphereIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-8 h-8 text-accent"}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.673-6.912A9.004 9.004 0 0 0 12 2.988 9.004 9.004 0 0 0 3.327 14.088 9.004 9.004 0 0 0 12 21Zm0-14.022A5.002 5.002 0 0 1 17.002 12 5.002 5.002 0 0 1 12 17.002a5.002 5.002 0 0 1-5.002-5.002A5.002 5.002 0 0 1 12 6.978Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.994 10.5h18.012M2.994 13.5h18.012" />
  </svg>
);

// Feather Icon for "Post" (Pen Tool)
const PostIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className || "w-6 h-6"}
    >
        <path d="M12 19l7-7 3 3-7 7-3-3z"></path>
        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"></path>
        <path d="M2 2l7.586 7.586"></path>
        <path d="M11 13a2 2 0 11-2-2 2 2 0 012 2z"></path>
    </svg>
);


export const Navbar: React.FC<NavbarProps> = ({ userName, userAvatarUrl, onCreatePost }) => {
  return (
    <nav className="w-full bg-primary/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-border-color h-[60px]">
      <div className="container mx-auto px-4 h-full flex justify-between items-center max-w-screen-xl">
        <div className="flex items-center space-x-2">
          <SphereIcon />
          <h1 className="text-xl font-bold text-text-primary hidden sm:block">
            The Sphere
          </h1>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Mobile: Post button icon */}
          <button 
            onClick={onCreatePost}
            className="md:hidden p-2 rounded-full hover:bg-secondary transition-colors"
            aria-label="Create Post"
            >
             <PostIcon className="w-6 h-6 text-accent"/>
          </button>
          <span className="text-sm text-text-secondary hidden sm:block">{userName}</span>
          <img 
            src={userAvatarUrl} 
            alt={userName} 
            className="w-9 h-9 rounded-full border-2 border-accent"
          />
        </div>
      </div>
    </nav>
  );
};
