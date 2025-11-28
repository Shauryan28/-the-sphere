
import React from 'react';
import { PostData, User, ActiveFilter } from '../types';
import { PostCard } from './PostCard';

interface FeedProps {
  posts: PostData[];
  activeFilter: ActiveFilter;
  onClearFilter: () => void;
  onLike: (postId: string) => void;
  onComment: (postId: string, commentText: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onShowProfile: (userId: string) => void;
  onHashtagClick: (hashtag: string) => void;
  onMentionClick: (username: string) => void;
  currentUser: User;
}

export const Feed: React.FC<FeedProps> = ({ 
  posts, 
  activeFilter,
  onClearFilter,
  onLike, 
  onComment, 
  onRepost, 
  onBookmark, 
  onShowProfile,
  onHashtagClick,
  onMentionClick,
  currentUser 
}) => {
  if (posts.length === 0 && activeFilter.type === 'all') {
    return (
      <div className="text-center py-10 px-4">
        <p className="text-text-secondary text-lg">The Sphere is quiet at the moment.</p>
        <p className="text-text-secondary text-sm">Be the first to share something!</p>
      </div>
    );
  }
  
  // This case is handled in App.tsx for better layout control with the retry button

  return (
    <div className="mt-0"> 
      {activeFilter.type === 'hashtag' && activeFilter.value && (
        <div className="p-3 border-b border-border-color bg-secondary/50 text-sm text-text-secondary flex justify-between items-center">
          <span>Filtering by: <span className="font-semibold text-accent">{activeFilter.value}</span></span>
          <button 
            onClick={onClearFilter} 
            className="text-accent hover:underline font-medium"
            aria-label="Clear filter"
          >
            Clear
          </button>
        </div>
      )}
      {posts.map(post => (
        <PostCard 
          key={post.id} 
          post={post} 
          onLike={onLike} 
          onComment={onComment}
          onRepost={onRepost}
          onBookmark={onBookmark}
          onShowProfile={onShowProfile}
          onHashtagClick={onHashtagClick}
          onMentionClick={onMentionClick}
          currentUser={currentUser}
        />
      ))}
    </div>
  );
};
