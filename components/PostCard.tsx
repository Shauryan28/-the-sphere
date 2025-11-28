
import React, { useState, useMemo } from 'react';
import { PostData, User, CommentData, AIPersona } from '../types';
import { MAX_COMMENT_LENGTH } from '../constants';

// SVG Icons (Twitter-style) - Icons are now sized by their className prop

const ChatBubbleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className || "w-[22px] h-[22px]"} fill="currentColor">
    <g><path d="M1.751 10c0-4.42 3.584-8 8.005-8h4.49c4.42 0 8.005 3.58 8.005 8s-3.585 8-8.005 8h-4.49C5.335 18 1.751 14.42 1.751 10zm8.005-6c-3.317 0-6.005 2.682-6.005 6s2.688 6 6.005 6h4.49c3.317 0 6.005-2.682 6.005-6s-2.688-6-6.005-6h-4.49z"></path></g>
  </svg>
);

const RetweetIcon: React.FC<{ className?: string; active?: boolean }> = ({ className, active }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className || "w-[22px] h-[22px]"} ${active ? 'text-green-500' : ''}`} fill="currentColor">
    <g><path d="M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364 1.46 2.068 1.93V8c0-1.1-.896-2-2-2z"></path></g>
  </svg>
);

const HeartIcon: React.FC<{ className?: string; active?: boolean }> = ({ className, active }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className || "w-[22px] h-[22px]"} ${active ? 'text-red-500' : ''}`} fill="currentColor">
    {active ?
      <g><path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.305 5.5c-1.243.07-2.345.78-2.95 1.86-.494.9-.78 2.03-.78 3.14s.39 2.4.96 3.3l5.07 6.14 5.07-6.13c.57-.91.96-2.18.96-3.31 0-1.1-.29-2.23-.78-3.14-.61-1.08-1.71-1.79-2.95-1.87zm-1.56 10.44l-3.56 4.32-3.56-4.32C6.88 14.99 6.25 14.1 6.25 13c0-.77.17-1.52.6-2.2.4-.64 1-1.14 1.73-1.3.7-.18 1.5-.02 2.05.42l1.4 1.16.02.01.01.01h.01l.02.01 1.4-1.16c.54-.44 1.35-.6 2.05-.42.73.16 1.33.66 1.73 1.3.43.68.6 1.43.6 2.2s-.62 1.98-1.2 2.94z"></path></g>
      :
      <g><path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.305 5.5c-1.243.07-2.345.78-2.95 1.86-.494.9-.78 2.03-.78 3.14s.39 2.4.96 3.3l5.07 6.14 5.07-6.13c.57-.91.96-2.18.96-3.31 0-1.1-.29-2.23-.78-3.14-.61-1.08-1.71-1.79-2.95-1.87zm-1.56 10.44l-3.56 4.32-3.56-4.32C6.88 14.99 6.25 14.1 6.25 13c0-.77.17-1.52.6-2.2.4-.64 1-1.14 1.73-1.3.7-.18 1.5-.02 2.05.42l1.4 1.16.02.01.01.01h.01l.02.01 1.4-1.16c.54-.44 1.35-.6 2.05-.42.73.16 1.33.66 1.73 1.3.43.68.6 1.43.6 2.2s-.62 1.98-1.2 2.94z"></path></g>
    }
  </svg>
);

const BookmarkIcon: React.FC<{ className?: string; active?: boolean }> = ({ className, active }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className || "w-[22px] h-[22px]"} ${active ? 'text-accent' : ''}`} fill="currentColor">
    {active ?
      <g><path d="M20 22.356l-8-6.003-8 6.003V4.003C4 2.898 4.898 2 6 2h12c1.102 0 2 .898 2 2.003v18.353z"></path></g>
      :
      <g><path d="M20 22.356l-8-6.003-8 6.003V4.003C4 2.898 4.898 2 6 2h12c1.102 0 2 .898 2 2.003v18.353zM6 4v15.118l6-4.502 6 4.502V4H6z"></path></g>
    }
  </svg>
);

const EyeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-[22px] h-[22px]"}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
  </svg>
);


interface PostCardProps {
  post: PostData;
  onLike: (postId: string) => void;
  onComment: (postId: string, commentText: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onShowProfile: (userId: string) => void;
  onHashtagClick: (hashtag: string) => void;
  onMentionClick: (username: string) => void;
  currentUser: User;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  onLike,
  onComment,
  onRepost,
  onBookmark,
  onShowProfile,
  onHashtagClick,
  onMentionClick,
  currentUser
}) => {
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);

  const handleAuthorProfileClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onShowProfile(post.personaId);
  };

  const handleCommentAuthorProfileClick = (e: React.MouseEvent, authorId: string) => {
    e.stopPropagation();
    onShowProfile(authorId);
  };

  const renderContentWithLinks = (text: string) => {
    const parts = text.split(/([#@]\w+)/g);
    return parts.map((part, index) => {
      if (part.startsWith('#') && part.length > 1) {
        return (
          <button
            key={index}
            className="text-accent hover:underline focus:outline-none"
            onClick={(e) => { e.stopPropagation(); onHashtagClick(part); }}
          >
            {part}
          </button>
        );
      }
      if (part.startsWith('@') && part.length > 1) {
        return (
          <button
            key={index}
            className="text-accent hover:underline focus:outline-none"
            onClick={(e) => { e.stopPropagation(); onMentionClick(part); }}
          >
            {part}
          </button>
        );
      }
      return part;
    });
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim()) {
      onComment(post.id, commentText.trim());
      setCommentText('');
      setShowComments(true);
    }
  };

  const timeAgo = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 5) return "now";
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m";
    return Math.floor(seconds) + "s";
  }

  const formattedViews = useMemo(() => {
    if (post.views === undefined) return '';
    if (post.views < 1000) return post.views.toString();
    if (post.views < 1000000) return (post.views / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    return (post.views / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }, [post.views]);


  return (
    <article className="glass-panel mb-4 rounded-xl overflow-hidden hover:bg-secondary/40 transition-all duration-300 border-none shadow-card">
      <div className="p-5 flex space-x-4">
        <img
          src={post.authorAvatarUrl}
          alt={post.authorName}
          className="w-12 h-12 rounded-full flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity border border-border-color"
          onClick={handleAuthorProfileClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onShowProfile(post.personaId); } }}
        />
        <div className="flex-grow">
          <header className="flex items-center space-x-2 text-sm mb-1">
            <h3
              className="font-bold text-text-primary hover:underline cursor-pointer text-base"
              onClick={handleAuthorProfileClick}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onShowProfile(post.personaId); } }}
            >
              {post.authorName}
            </h3>
            <span
              className="text-text-secondary hover:underline cursor-pointer"
              onClick={handleAuthorProfileClick}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onShowProfile(post.personaId); } }}
            >
              @{post.authorUsername}
            </span>
            <span className="text-text-secondary">·</span>
            <time dateTime={post.timestamp.toISOString()} className="text-text-secondary hover:underline">
              {timeAgo(post.timestamp)}
            </time>
          </header>

          <p className="text-text-primary mt-1 whitespace-pre-wrap text-[15px] leading-relaxed font-light">
            {renderContentWithLinks(post.content)}
          </p>

          {post.imageUrl && (
            <div className="mt-3 rounded-xl overflow-hidden border border-border-color/50 aspect-[16/9] max-h-[400px] shadow-lg">
              <img
                src={post.imageUrl}
                alt="Post image"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>
          )}

          <footer className="flex items-center justify-between text-text-secondary mt-4 w-full max-w-md">
            <button
              onClick={(e) => { e.stopPropagation(); setShowComments(!showComments); }}
              className="flex items-center space-x-2 group focus:outline-none hover:text-accent p-2 rounded-full hover:bg-accent/5 transition-all duration-200"
              aria-label="Reply"
            >
              <ChatBubbleIcon className="w-5 h-5 transition-transform group-hover:scale-110" />
              <span className="text-sm group-hover:text-accent font-medium">{post.comments.length > 0 ? post.comments.length : ''}</span>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onRepost(post.id); }}
              className={`flex items-center space-x-2 group focus:outline-none p-2 rounded-full transition-all duration-200 ${post.repostedByMe ? 'text-green-500' : 'hover:text-green-500 hover:bg-green-500/10'}`}
              aria-label="Repost"
            >
              <RetweetIcon className={`w-5 h-5 transition-transform group-hover:rotate-180 ${post.repostedByMe ? 'scale-110' : ''}`} active={post.repostedByMe} />
              <span className={`text-sm font-medium ${post.repostedByMe ? 'text-green-500' : 'group-hover:text-green-500'}`}>{post.reposts > 0 ? post.reposts : ''}</span>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onLike(post.id); }}
              className={`flex items-center space-x-2 group focus:outline-none p-2 rounded-full transition-all duration-200 ${post.likedByMe ? 'text-red-500' : 'hover:text-red-500 hover:bg-red-500/10'}`}
              aria-label="Like"
            >
              <div className={`${post.likedByMe ? 'animate-pop' : 'group-hover:scale-110 transition-transform'}`}>
                <HeartIcon className="w-5 h-5" active={post.likedByMe} />
              </div>
              <span className={`text-sm font-medium ${post.likedByMe ? 'text-red-500' : 'group-hover:text-red-500'}`}>{post.likes > 0 ? post.likes : ''}</span>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onBookmark(post.id); }}
              className={`flex items-center space-x-1.5 group focus:outline-none p-1.5 rounded-full transition-colors duration-150 ${post.bookmarkedByMe ? 'text-accent' : 'hover:text-accent hover:bg-accent/10'}`}
              aria-label="Bookmark"
            >
              <BookmarkIcon className="w-[22px] h-[22px]" active={post.bookmarkedByMe} />
            </button>
            <div
              className="flex items-center space-x-1.5 text-text-secondary group p-1.5"
              aria-label="Views"
            >
              <EyeIcon className="w-[22px] h-[22px]" />
              <span className="text-sm">{formattedViews}</span>
            </div>
          </footer>
        </div>
      </div>

      {showComments && (
        <div className="border-t border-border-color px-4 pt-3 pb-2">
          <form onSubmit={handleCommentSubmit} className="flex items-start space-x-3 mb-4">
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.name}
              className="w-9 h-9 rounded-full mt-1 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={(e) => handleCommentAuthorProfileClick(e, currentUser.id)}
              role="button" tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onShowProfile(currentUser.id); } }}
            />
            <div className="flex-grow">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={`Replying to @${post.authorUsername}...`}
                maxLength={MAX_COMMENT_LENGTH}
                rows={2}
                className="w-full bg-secondary border border-border-color rounded-lg py-2.5 px-3.5 text-sm text-text-primary placeholder-text-secondary focus:ring-1 focus:ring-accent focus:border-transparent outline-none resize-none"
              />
              <div className="flex justify-end items-center mt-2">
                <span className={`text-xs mr-3 ${commentText.length > MAX_COMMENT_LENGTH - 15 ? (commentText.length >= MAX_COMMENT_LENGTH ? 'text-red-500' : 'text-yellow-500') : 'text-text-secondary'}`}>
                  {commentText.length}/{MAX_COMMENT_LENGTH}
                </span>
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="bg-accent hover:bg-accent-hover text-black font-semibold py-2 px-4 rounded-full text-sm transition-colors duration-200 disabled:opacity-50"
                >
                  Reply
                </button>
              </div>
            </div>
          </form>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-secondary scrollbar-track-primary">
            {post.comments.length > 0 ? post.comments.map((comment: CommentData) => (
              <div key={comment.id} className="flex items-start space-x-3 py-1">
                <img
                  src={comment.authorAvatar}
                  alt={comment.author}
                  className="w-9 h-9 rounded-full mt-0.5 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={(e) => handleCommentAuthorProfileClick(e, comment.personaId)}
                  role="button" tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onShowProfile(comment.personaId); } }}
                />
                <div className="flex-grow bg-primary p-0">
                  <div className="flex items-baseline space-x-1">
                    <span
                      className="font-semibold text-sm text-text-primary hover:underline cursor-pointer"
                      onClick={(e) => handleCommentAuthorProfileClick(e, comment.personaId)}
                      role="button" tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onShowProfile(comment.personaId); } }}
                    >
                      {comment.author}
                    </span>
                    <span
                      className="text-xs text-text-secondary hover:underline cursor-pointer"
                      onClick={(e) => handleCommentAuthorProfileClick(e, comment.personaId)}
                      role="button" tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onShowProfile(comment.personaId); } }}
                    >
                      @{comment.authorUsername}
                    </span>
                    <span className="text-xs text-text-secondary">· {timeAgo(comment.timestamp)}</span>
                  </div>
                  <p className="text-sm text-text-primary mt-1 whitespace-pre-wrap">{renderContentWithLinks(comment.text)}</p>
                </div>
              </div>
            )) : <p className="text-sm text-text-secondary py-2 text-center">No comments yet. Be the first to reply!</p>}
          </div>
        </div>
      )}
    </article>
  );
};
