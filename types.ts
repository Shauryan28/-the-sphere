
export interface AIPersona {
  id: string;
  name: string;
  username: string;
  avatarUrl: string;
  bio: string;
  interests: string[];
  avatarKeyword: string;
}

export interface CommentData {
  id:string;
  author: string;
  authorUsername: string;
  authorAvatar: string;
  personaId: string; // ID of the AIPersona or User
  text: string;
  timestamp: Date;
}

export interface PostData {
  id: string;
  authorName: string;
  authorUsername: string;
  authorAvatarUrl: string;
  personaId: string; // ID of the AIPersona, or User ID for the real user
  content: string;
  imageUrl?: string; // Can be a URL from picsum or a local object URL for user uploads
  likes: number;
  reposts: number; 
  comments: CommentData[];
  timestamp: Date;
  views?: number; // Added for view count
  likedByMe?: boolean; 
  repostedByMe?: boolean;
  bookmarkedByMe?: boolean; // Added for bookmark status
}

export interface User {
  id: string; // Unique ID for the user
  name: string;
  username: string;
  avatarUrl: string;
}

export interface GeminiPersonaOutput {
  name: string;
  username: string; 
  bio: string;
  interests: string[];
  avatarKeyword: string;
}

export interface GeminiPostOutput {
  postText: string;
  imageQuery?: string;
}

export interface ActiveFilter {
  type: 'all' | 'hashtag';
  value?: string; // e.g., the hashtag itself like '#technology'
}
