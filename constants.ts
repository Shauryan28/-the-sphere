
// This is a placeholder for the API Key.
// In a real-world scenario, this would be securely managed and not hardcoded.
// For this exercise, we assume process.env.API_KEY is set in the environment.
export const GEMINI_API_KEY: string | undefined = process.env.API_KEY;

export const GEMINI_TEXT_MODEL = 'gemini-2.5-flash';
// export const GEMINI_IMAGE_MODEL = 'imagen-3.0-generate-002'; // If image generation was implemented

export const USER_ID = "observer_user_001"; // Unique ID for the main user
export const USER_NAME = "The Observer";
export const USER_USERNAME = "Observer"; // Username without @
export const USER_AVATAR_SEED = "humanUserObserver";

export const MAX_INITIAL_PERSONAS = 3;
export const MAX_POST_CONTENT_LENGTH = 280;
export const MAX_COMMENT_LENGTH = 150;
export const MAX_IMAGE_FILE_SIZE_MB = 5; // Max image file size in MB
export const MAX_POSTS_IN_MEMORY = 100; // Max posts to keep in state to prevent slowdown

export const TARGET_USER_POST_COMMENTS_GENERATION_ATTEMPTS = 25; // Number of AI comments to ATTEMPT to generate for a user's post (aiming for ~21+)
