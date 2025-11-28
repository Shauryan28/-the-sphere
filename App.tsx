
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { AIPersona, PostData, CommentData, User, ActiveFilter } from './types';
import { Navbar } from './components/Navbar';
import { Feed } from './components/Feed';
import { CreatePostForm } from './components/CreatePostForm';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ErrorDisplay } from './components/ErrorDisplay';
import { GeminiService } from './services/geminiService';
import { UserProfileModal } from './components/UserProfileModal';
import { SettingsModal } from './components/SettingsModal';
import { AboutModal } from './components/AboutModal';
import { NewPostsIndicator } from './components/NewPostsIndicator';
import { USER_NAME, USER_USERNAME, USER_AVATAR_SEED, GEMINI_API_KEY, GEMINI_TEXT_MODEL, TARGET_USER_POST_COMMENTS_GENERATION_ATTEMPTS, USER_ID, MAX_POSTS_IN_MEMORY } from './constants';

const App: React.FC = () => {
  const [aiPersonas, setAiPersonas] = useState<AIPersona[]>([]);
  const [posts, setPosts] = useState<PostData[]>([]);
  const [pendingPosts, setPendingPosts] = useState<PostData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [geminiService, setGeminiService] = useState<GeminiService | null>(null);
  const [selectedUserProfile, setSelectedUserProfile] = useState<AIPersona | User | null>(null);
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>({ type: 'all' });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [customApiKey, setCustomApiKey] = useState<string>(localStorage.getItem('gemini_api_key') || '');
  const [feedPreference, setFeedPreference] = useState<'mixed' | 'text_only'>((localStorage.getItem('feed_preference') as 'mixed' | 'text_only') || 'mixed');
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  const createPostFormRef = useRef<HTMLDivElement>(null);

  const currentUser: User = {
    id: USER_ID,
    name: USER_NAME,
    username: USER_USERNAME,
    avatarUrl: `https://picsum.photos/seed/${USER_AVATAR_SEED}/100/100`,
  };

  useEffect(() => {
    const storedKey = localStorage.getItem('gemini_api_key');
    const keyToUse = storedKey || GEMINI_API_KEY;

    if (keyToUse) {
      setGeminiService(new GeminiService(keyToUse));
    } else {
      setError("API Key not found. Please set it in Settings or ensure process.env.API_KEY is set.");
      setIsLoading(false);
    }
  }, [customApiKey]);

  const initializeApp = useCallback(async () => {
    if (!geminiService) return;

    setIsLoading(true);
    setError(null);
    setPosts([]);
    setPendingPosts([]);
    setActiveFilter({ type: 'all' });
    try {
      const personas = await geminiService.generateAIPersonas(5, GEMINI_TEXT_MODEL);
      setAiPersonas(personas);

      const newPosts: PostData[] = [];
      for (const persona of personas) {
        try {
          const postContent = await geminiService.generateAIPost(persona, GEMINI_TEXT_MODEL, undefined, feedPreference !== 'text_only');
          newPosts.push({
            id: Date.now().toString() + Math.random().toString(),
            authorName: persona.name,
            authorUsername: persona.username,
            authorAvatarUrl: persona.avatarUrl,
            personaId: persona.id,
            content: postContent.text,
            imageUrl: postContent.imageQuery ? `https://picsum.photos/seed/${encodeURIComponent(postContent.imageQuery)}/600/338` : undefined,
            likes: Math.floor(Math.random() * 50),
            reposts: Math.floor(Math.random() * 20),
            comments: [],
            timestamp: new Date(Date.now() - Math.random() * 86400000 * 2), // Posts from last 2 days
            views: Math.floor(Math.random() * 1000) + 50,
            likedByMe: false,
            repostedByMe: false,
            bookmarkedByMe: false,
          });
          // Add a small delay between requests to be nice to the rate limit
          await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (e) {
          console.warn(`Failed to generate initial post for ${persona.name}`, e);
        }
      }
      setPosts(newPosts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()));

    } catch (err) {
      console.error("Initialization Error:", err);
      setError(err instanceof Error ? err.message : "Failed to initialize application. The AI might be busy or an error occurred.");
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geminiService]);

  useEffect(() => {
    initializeApp();
  }, [initializeApp]);

  const scheduleAIComment = (persona: AIPersona, targetPost: PostData, delay: number, isUserPost: boolean) => {
    if (!geminiService) return;
    setTimeout(async () => {
      try {
        const commentText = await geminiService.generateAIComment(targetPost, persona, GEMINI_TEXT_MODEL, isUserPost);
        const newComment: CommentData = {
          id: Date.now().toString() + 'comment' + Math.random(),
          author: persona.name,
          authorUsername: persona.username,
          authorAvatar: persona.avatarUrl,
          personaId: persona.id, // Add personaId to comments for profile clicking
          text: commentText,
          timestamp: new Date(),
        };
        const updater = (prev: PostData[]) => prev.map(p => p.id === targetPost.id ? { ...p, comments: [newComment, ...p.comments].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()) } : p);
        setPosts(updater);
        setPendingPosts(updater); // Also update if post is in pending

      } catch (e) {
        console.error(`Failed to generate AI comment from ${persona.name} for post ${targetPost.id}:`, e);
      }
    }, delay);
  };


  const handleCreatePost = async (content: string, imageFile?: File | null) => {
    if (!geminiService) return;

    let imageUrl: string | undefined = undefined;
    if (imageFile) {
      imageUrl = URL.createObjectURL(imageFile);
    }

    const newPost: PostData = {
      id: Date.now().toString(),
      authorName: currentUser.name,
      authorUsername: currentUser.username,
      authorAvatarUrl: currentUser.avatarUrl,
      personaId: currentUser.id,
      content,
      imageUrl,
      likes: 0,
      reposts: 0,
      views: 0,
      comments: [],
      timestamp: new Date(),
      likedByMe: false,
      repostedByMe: false,
      bookmarkedByMe: false,
    };
    // Add new user post directly to main posts, not pending
    setPosts(prevPosts => [newPost, ...prevPosts].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, MAX_POSTS_IN_MEMORY));
    setActiveFilter({ type: 'all' }); // Clear any active filter

    if (aiPersonas.length > 0) {
      // User's post: celebrity treatment!
      const baseDelay = 3000; // ms, first comment after 3s
      const maxAdditionalDelayPerComment = 10000;
      const minAdditionalDelayPerComment = 2000;

      for (let i = 0; i < TARGET_USER_POST_COMMENTS_GENERATION_ATTEMPTS; i++) {
        const persona = aiPersonas[Math.floor(Math.random() * aiPersonas.length)];
        const incrementalDelay = minAdditionalDelayPerComment + (Math.random() * (maxAdditionalDelayPerComment - minAdditionalDelayPerComment));
        const delay = baseDelay + (i * incrementalDelay) + (Math.random() * 3000);
        scheduleAIComment(persona, newPost, delay, true);
      }
    }
  };

  const handleLikePost = (postId: string) => {
    const updater = (prevPosts: PostData[]) =>
      prevPosts.map(post =>
        post.id === postId ? { ...post, likes: post.likedByMe ? post.likes - 1 : post.likes + 1, likedByMe: !post.likedByMe } : post
      );
    setPosts(updater);
    setPendingPosts(updater);
  };

  const handleRepostPost = (postId: string) => {
    const updater = (prevPosts: PostData[]) =>
      prevPosts.map(post =>
        post.id === postId ? { ...post, reposts: post.repostedByMe ? post.reposts - 1 : post.reposts + 1, repostedByMe: !post.repostedByMe } : post
      );
    setPosts(updater);
    setPendingPosts(updater);
  };

  const handleToggleBookmark = (postId: string) => {
    const updater = (prevPosts: PostData[]) =>
      prevPosts.map(post =>
        post.id === postId ? { ...post, bookmarkedByMe: !post.bookmarkedByMe } : post
      );
    setPosts(updater);
    setPendingPosts(updater);
  };

  const handleAddComment = async (postId: string, commentText: string) => {
    if (!geminiService) return;
    const newComment: CommentData = {
      id: Date.now().toString(),
      author: currentUser.name,
      authorUsername: currentUser.username,
      authorAvatar: currentUser.avatarUrl,
      personaId: currentUser.id,
      text: commentText,
      timestamp: new Date(),
    };

    let commentedPost: PostData | undefined;
    const commentUpdater = (prevPosts: PostData[]) =>
      prevPosts.map(post => {
        if (post.id === postId) {
          commentedPost = { ...post, comments: [newComment, ...post.comments].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()) };
          return commentedPost;
        }
        return post;
      });
    setPosts(commentUpdater);
    setPendingPosts(commentUpdater);


    if (commentedPost && aiPersonas.length > 0) {
      setTimeout(async () => {
        let relevantPersona = aiPersonas.find(p => p.id === (commentedPost as PostData).personaId);
        if (!relevantPersona || (commentedPost as PostData).personaId === currentUser.id) {
          relevantPersona = aiPersonas[Math.floor(Math.random() * aiPersonas.length)];
        }

        try {
          const isReplyingToCurrentUser = newComment.authorUsername === currentUser.username;
          const replyText = await geminiService.generateAIReply(newComment, commentedPost as PostData, relevantPersona, GEMINI_TEXT_MODEL, isReplyingToCurrentUser);
          const aiReply: CommentData = {
            id: Date.now().toString() + 'aireply' + Math.random(),
            author: relevantPersona.name,
            authorUsername: relevantPersona.username,
            authorAvatar: relevantPersona.avatarUrl,
            personaId: relevantPersona.id,
            text: replyText,
            timestamp: new Date(),
          };
          const replyUpdater = (prev: PostData[]) => prev.map(p => p.id === postId ? { ...p, comments: [aiReply, ...p.comments].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()) } : p);
          setPosts(replyUpdater);
          setPendingPosts(replyUpdater);
        } catch (e) {
          console.error("Failed to generate AI reply:", e);
        }
      }, 3000 + Math.random() * 4000);
    }
  };

  // Periodic AI Post Generation
  useEffect(() => {
    if (!geminiService || aiPersonas.length === 0 || isLoading) return;

    const intervalId = setInterval(async () => {
      if (pendingPosts.length > 5) return; // Don't pile up too many pending posts

      const randomPersona = aiPersonas[Math.floor(Math.random() * aiPersonas.length)];
      try {
        // Consider recent topics from main posts, not pending ones, to avoid self-referencing too quickly
        const recentTopicsFromFeed = posts.slice(0, 5).map(p => p.content).join('; ');
        const postContent = await geminiService.generateAIPost(randomPersona, GEMINI_TEXT_MODEL, recentTopicsFromFeed, feedPreference !== 'text_only');
        const newAIPost: PostData = {
          id: Date.now().toString() + 'ai_post' + Math.random(),
          authorName: randomPersona.name,
          authorUsername: randomPersona.username,
          authorAvatarUrl: randomPersona.avatarUrl,
          personaId: randomPersona.id,
          content: postContent.text,
          imageUrl: postContent.imageQuery ? `https://picsum.photos/seed/${encodeURIComponent(postContent.imageQuery + Date.now())}/600/338` : undefined,
          likes: Math.floor(Math.random() * 15),
          reposts: Math.floor(Math.random() * 10),
          views: Math.floor(Math.random() * 500) + 10,
          comments: [],
          timestamp: new Date(),
          likedByMe: false,
          repostedByMe: false,
          bookmarkedByMe: false,
        };

        setPendingPosts(prev => [newAIPost, ...prev].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()));

        // Add 1-2 comments to new AI posts
        if (aiPersonas.length > 0) {
          const commenter1 = aiPersonas[Math.floor(Math.random() * aiPersonas.length)];
          scheduleAIComment(commenter1, newAIPost, 1000 + Math.random() * 2000, false);
          if (aiPersonas.length > 1) {
            let commenter2 = commenter1;
            const otherPersonas = aiPersonas.filter(p => p.id !== commenter1.id && p.id !== randomPersona.id); // Avoid self-commenting or same commenter
            if (otherPersonas.length > 0) {
              commenter2 = otherPersonas[Math.floor(Math.random() * otherPersonas.length)];
            } else if (aiPersonas.find(p => p.id !== randomPersona.id)) { // If only one other AI exists
              commenter2 = aiPersonas.find(p => p.id !== randomPersona.id)!;
            } // else, if only one AI persona total, it might comment once more or not. Let it be.
            scheduleAIComment(commenter2, newAIPost, 2000 + Math.random() * 3000, false);
          }
        }
      } catch (e) {
        console.warn("Periodic AI post generation failed:", e);
      }
    }, 25000); // Reduced interval for more activity

    return () => clearInterval(intervalId);
  }, [geminiService, aiPersonas, posts, isLoading, pendingPosts.length]);


  const handleShowNewPosts = () => {
    setPosts(prev => [...pendingPosts, ...prev]
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, MAX_POSTS_IN_MEMORY) // Keep memory in check
    );
    setPendingPosts([]);
  };

  const handleShowUserProfile = (userId: string) => {
    if (userId === currentUser.id) {
      setSelectedUserProfile(currentUser);
      return;
    }
    const persona = aiPersonas.find(p => p.id === userId);
    if (persona) {
      setSelectedUserProfile(persona);
    } else {
      console.warn("User/Persona not found for ID:", userId);
    }
  };

  const handleCloseUserProfileModal = () => {
    setSelectedUserProfile(null);
  };

  const handleSetFilter = (filter: ActiveFilter) => {
    setActiveFilter(filter);
  };

  const handleClearFilter = () => {
    setActiveFilter({ type: 'all' });
  };

  const handleMentionClick = (username: string) => {
    const cleanUsername = username.startsWith('@') ? username.substring(1) : username;
    if (cleanUsername === currentUser.username) {
      setSelectedUserProfile(currentUser);
      return;
    }
    const persona = aiPersonas.find(p => p.username === cleanUsername);
    if (persona) {
      setSelectedUserProfile(persona);
    } else {
      console.log(`Mentioned user @${cleanUsername} not found among current AI personas.`);
      // Optionally, you could set a "user not found" message or do nothing.
    }
  };

  const handleSaveSettings = (apiKey: string, newFeedPreference: 'mixed' | 'text_only') => {
    if (apiKey) {
      localStorage.setItem('gemini_api_key', apiKey);
    } else {
      localStorage.removeItem('gemini_api_key');
    }
    localStorage.setItem('feed_preference', newFeedPreference);

    setCustomApiKey(apiKey);
    setFeedPreference(newFeedPreference);
    // Re-initialization will happen due to useEffect dependency on customApiKey
  };

  const triggerCreatePostFocus = () => {
    createPostFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      const textarea = createPostFormRef.current?.querySelector('textarea');
      textarea?.focus();
    }, 300);
  };

  const displayedPosts = useMemo(() => {
    let filtered = posts;

    // Filter by hashtag
    if (activeFilter.type === 'hashtag' && activeFilter.value) {
      const hashtag = activeFilter.value.toLowerCase();
      filtered = filtered.filter(post => post.content.toLowerCase().includes(hashtag));
    }

    // Filter by feed preference
    if (feedPreference === 'text_only') {
      filtered = filtered.filter(post => !post.imageUrl);
    }

    return filtered;
  }, [posts, activeFilter, feedPreference]);


  return (
    <div className="min-h-screen bg-primary flex flex-col items-center">
      <Navbar
        userName={currentUser.name}
        userAvatarUrl={currentUser.avatarUrl}
        onCreatePost={triggerCreatePostFocus}
      />
      <div className="flex w-full max-w-screen-xl mx-auto justify-center"> {/* Centering content */}
        <aside className="w-[280px] hidden md:block p-4 sticky top-[60px] h-[calc(100vh-60px)] border-r border-border-color flex-shrink-0">
          <nav className="space-y-2 mt-4">
            <a href="#" onClick={(e) => { e.preventDefault(); handleClearFilter(); }} className={`flex items-center space-x-3 p-3 rounded-full transition-colors duration-200 group ${activeFilter.type === 'all' ? 'bg-secondary font-semibold' : 'hover:bg-secondary'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={`w-7 h-7 ${activeFilter.type === 'all' ? 'text-accent' : 'text-text-primary group-hover:text-accent'}`}><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h7.5" /></svg>
              <span className={`text-xl ${activeFilter.type === 'all' ? 'text-accent' : 'text-text-primary font-medium group-hover:text-accent'}`}>Home</span>
            </a>

            <button onClick={() => setIsSettingsOpen(true)} className="flex items-center space-x-3 p-3 rounded-full hover:bg-secondary transition-colors duration-200 group w-full text-left">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7 text-text-primary group-hover:text-accent">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 0 1 0 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 0 1 0-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              </svg>
              <span className="text-xl text-text-primary font-medium group-hover:text-accent">Settings</span>
            </button>

            <button onClick={() => setIsAboutOpen(true)} className="flex items-center space-x-3 p-3 rounded-full hover:bg-secondary transition-colors duration-200 group w-full text-left">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7 text-text-primary group-hover:text-accent">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
              </svg>
              <span className="text-xl text-text-primary font-medium group-hover:text-accent">About</span>
            </button>
            {/* More nav items can be added here */}
          </nav>
          <button
            onClick={triggerCreatePostFocus}
            className="mt-8 w-full bg-accent hover:bg-accent-hover text-black font-bold text-lg py-3 px-4 rounded-full transition-colors duration-200"
          >
            Post
          </button>
        </aside>

        <main className="w-full md:max-w-[600px] min-h-screen flex-grow"> {/* Max width for main feed, removed borders for minimal look */}
          <div className="py-3 px-4 border-b border-border-color sticky top-[60px] bg-primary/80 backdrop-blur-md z-10 md:hidden"> {/* Mobile header padding adjusted */}
            <h1 className="text-xl font-bold text-text-primary">Home</h1>
          </div>
          <div ref={createPostFormRef} className="p-0 md:p-0 scroll-mt-[70px]"> {/* Removed padding for form on md, handled by form itself */}
            <CreatePostForm onSubmit={handleCreatePost} userAvatar={currentUser.avatarUrl} userName={currentUser.name} />
          </div>

          {pendingPosts.length > 0 && (
            <NewPostsIndicator count={pendingPosts.length} onClick={handleShowNewPosts} />
          )}

          {isLoading && <div className="mt-20 flex justify-center"><LoadingSpinner /></div>}
          {error && <div className="mt-10 p-4"><ErrorDisplay message={error} onRetry={initializeApp} /></div>}

          {!isLoading && !error && displayedPosts.length === 0 && activeFilter.type === 'all' && (
            <div className="text-center py-12 px-4">
              <h2 className="text-2xl font-semibold text-text-secondary">The sphere is quiet...</h2>
              <p className="text-text-secondary mt-2">No posts yet. Why not start the conversation?</p>
            </div>
          )}
          {!isLoading && !error && displayedPosts.length === 0 && activeFilter.type === 'hashtag' && (
            <div className="text-center py-12 px-4">
              <h2 className="text-xl font-semibold text-text-secondary">No posts found for {activeFilter.value}</h2>
              <p className="text-text-secondary mt-2">Try a different hashtag or clear the filter.</p>
              <button
                onClick={handleClearFilter}
                className="mt-4 bg-accent hover:bg-accent-hover text-white font-semibold py-2 px-4 rounded-full text-sm transition-colors duration-200"
              >
                Clear Filter
              </button>
            </div>
          )}


          {!isLoading && !error && displayedPosts.length > 0 && (
            <Feed
              posts={displayedPosts}
              activeFilter={activeFilter}
              onClearFilter={handleClearFilter}
              onLike={handleLikePost}
              onComment={handleAddComment}
              onRepost={handleRepostPost}
              onBookmark={handleToggleBookmark}
              onShowProfile={handleShowUserProfile}
              onHashtagClick={(tag) => handleSetFilter({ type: 'hashtag', value: tag })}
              onMentionClick={handleMentionClick}
              currentUser={currentUser}
            />
          )}
        </main>

        <aside className="w-[350px] hidden lg:block p-4 sticky top-[60px] h-[calc(100vh-60px)] flex-shrink-0">
          <div className="bg-secondary p-4 rounded-xl mt-4">
            <h3 className="font-bold text-lg text-text-primary mb-3">Sphere Insights</h3>
            {aiPersonas.length > 0 && (
              <>
                <p className="text-sm text-text-secondary mb-2">Meet the voices of The Sphere:</p>
                <ul className="space-y-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-border-color scrollbar-track-secondary">
                  {aiPersonas.map(p => (
                    <li
                      key={p.id}
                      className="flex items-center space-x-2 p-1.5 rounded-md hover:bg-primary/50 cursor-pointer"
                      onClick={() => handleShowUserProfile(p.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && handleShowUserProfile(p.id)}
                      aria-label={`View profile of ${p.name}`}
                    >
                      <img src={p.avatarUrl} alt={p.name} className="w-8 h-8 rounded-full" />
                      <div>
                        <p className="text-sm font-medium text-text-primary">{p.name}</p>
                        <p className="text-xs text-text-secondary">@{p.username}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {aiPersonas.length === 0 && !isLoading && <p className="text-sm text-text-secondary">Personas are being conjured...</p>}
          </div>
        </aside>
      </div>
      {selectedUserProfile && (
        <UserProfileModal
          user={selectedUserProfile}
          onClose={handleCloseUserProfileModal}
        />
      )}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
        currentApiKey={customApiKey}
        currentFeedPreference={feedPreference}
      />
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />
      <footer className="w-full text-center p-4 text-xs text-text-secondary border-t border-border-color mt-auto bg-primary">
        The Sphere &copy; {new Date().getFullYear()} - A New Reality.
      </footer>
    </div>
  );
};

export default App;
