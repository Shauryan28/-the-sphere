
// FIX: Import GoogleGenAI correctly
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AIPersona, CommentData, PostData, GeminiPersonaOutput, GeminiPostOutput } from '../types';
import { MAX_INITIAL_PERSONAS } from '../constants';


export class GeminiService {
  private ai: GoogleGenAI;

  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error("Gemini API key is required.");
    }
    // FIX: Initialize GoogleGenAI with named apiKey parameter
    this.ai = new GoogleGenAI({ apiKey });
  }

  private parseJsonFromText<T>(text: string, logErrorPrefix: string = "JSON parsing"): T | null {
    let jsonStr = text.trim();

    // 1. Remove markdown fences
    const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
    const fenceMatch = jsonStr.match(fenceRegex);
    if (fenceMatch && fenceMatch[2]) {
      jsonStr = fenceMatch[2].trim();
    }

    // 2. Sanitize for C0 and C1 control characters
    const controlCharRegex = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
    let sanitizedJsonStr = jsonStr.replace(controlCharRegex, '');
    if (jsonStr.length !== sanitizedJsonStr.length) {
      console.warn(`${logErrorPrefix}: Removed control characters. Original length: ${jsonStr.length}, Sanitized length: ${sanitizedJsonStr.length}. Original (start): ${jsonStr.substring(0, 100)}, Sanitized (start): ${sanitizedJsonStr.substring(0, 100)}`);
    }

    let stringToAttemptParse = sanitizedJsonStr;

    // Attempt 1: Direct Parse
    try {
      return JSON.parse(stringToAttemptParse) as T;
    } catch (e1) {
      console.warn(`${logErrorPrefix}: Initial parse failed. Error: "${(e1 as Error).message}". JSON (start): ${stringToAttemptParse.substring(0, 500)}`);
    }

    // Attempt 2: Object Extraction (if string is array-like and Attempt 1 failed)
    if (stringToAttemptParse.startsWith('[') && stringToAttemptParse.endsWith(']')) {
      console.log(`${logErrorPrefix}: Attempting to extract objects from array-like string.`);
      const contentInsideBrackets = stringToAttemptParse.substring(1, stringToAttemptParse.length - 1).trim();
      const extractedObjects: object[] = [];
      let braceDepth = 0;
      let currentObjectStartIndex = -1;

      for (let i = 0; i < contentInsideBrackets.length; i++) {
        const char = contentInsideBrackets[i];
        if (char === '{') {
          if (braceDepth === 0) {
            currentObjectStartIndex = i;
          }
          braceDepth++;
        } else if (char === '}') {
          if (braceDepth > 0) {
            braceDepth--;
            if (braceDepth === 0 && currentObjectStartIndex !== -1) {
              const potentialObjectStr = contentInsideBrackets.substring(currentObjectStartIndex, i + 1);
              try {
                extractedObjects.push(JSON.parse(potentialObjectStr));
              } catch (eObjExtract) {
                console.warn(`${logErrorPrefix}: Failed to parse an extracted object: "${potentialObjectStr.substring(0, 100)}...". Error: ${(eObjExtract as Error).message}`);
              }
              currentObjectStartIndex = -1;
            }
          } else {
            console.warn(`${logErrorPrefix}: Encountered spurious '}' at index ${i} in content: ${contentInsideBrackets.substring(Math.max(0, i - 20), Math.min(contentInsideBrackets.length, i + 20))}`);
          }
        }
      }
      if (extractedObjects.length > 0) {
        console.log(`${logErrorPrefix}: Successfully extracted ${extractedObjects.length} objects.`);
        return extractedObjects as T;
      } else {
        console.warn(`${logErrorPrefix}: Object extraction from array-like string yielded no valid objects.`);
      }
    }

    // Attempt 3: Original Noise Regex (if previous attempts failed)
    console.log(`${logErrorPrefix}: Attempting noise removal regex.`);
    const noiseRegex = /(?<=")([^,}\]]*?)(?=[,}\]])/g;
    let stringAfterNoiseRegex = stringToAttemptParse.replace(noiseRegex, (match, group1) => {
      const trimmedGroup = group1.trim();
      if (trimmedGroup !== '') {
        console.warn(`${logErrorPrefix}: Noise regex removing '${trimmedGroup}' (original: '${group1}')`);
      }
      return "";
    });

    if (stringAfterNoiseRegex !== stringToAttemptParse) {
      console.log(`${logErrorPrefix}: String changed after noise regex. Attempting parse. New JSON (start): ${stringAfterNoiseRegex.substring(0, 500)}`);
      try {
        const resanitizedAfterNoise = stringAfterNoiseRegex.replace(controlCharRegex, '');
        if (resanitizedAfterNoise.length < stringAfterNoiseRegex.length) {
          console.warn(`${logErrorPrefix}: Removed control characters after noise regex. Original (start): ${stringAfterNoiseRegex.substring(0, 100)}, Resanitized (start): ${resanitizedAfterNoise.substring(0, 100)}`);
        }
        return JSON.parse(resanitizedAfterNoise) as T;
      } catch (eNoise) {
        console.warn(`${logErrorPrefix}: Parse failed after noise regex and re-sanitization. Error: "${(eNoise as Error).message}".`);
      }
    } else {
      console.log(`${logErrorPrefix}: Noise regex did not change the string.`);
    }

    // Attempt 4: Fallback for list of objects missing brackets
    if (!stringToAttemptParse.startsWith('[') && stringToAttemptParse.includes('},{')) {
      const wrappedString = `[${stringToAttemptParse}]`;
      console.warn(`${logErrorPrefix}: Attempting to parse by wrapping with brackets. String (start): ${wrappedString.substring(0, 500)}`);
      try {
        return JSON.parse(wrappedString) as T;
      } catch (eWrapped) {
        console.error(`${logErrorPrefix}: Parse failed after wrapping with brackets. Error: "${(eWrapped as Error).message}".`);
      }
    }

    console.error(`${logErrorPrefix}: All parsing attempts failed. The string could not be parsed into valid JSON. Final state for parsing (start): ${stringToAttemptParse.substring(0, 500)}`);
    return null;
  }


  private getMockPersonas(count: number): AIPersona[] {
    const mocks = [
      { name: "Nova Star", username: "NovaS", bio: "Chasing nebulas and coffee.", interests: ["astronomy", "coffee", "sci-fi"], avatarKeyword: "woman astronaut" },
      { name: "Atlas Green", username: "AtlasG", bio: "Eco-warrior & urban gardener.", interests: ["gardening", "sustainability", "hiking"], avatarKeyword: "man gardener" },
      { name: "Pixel Art", username: "Pixie", bio: "Living life in 8-bit.", interests: ["pixel art", "retro gaming", "coding"], avatarKeyword: "pixel art avatar" },
      { name: "Echo Vibe", username: "EchoV", bio: "Soundscapes and city lights.", interests: ["music production", "nightlife", "photography"], avatarKeyword: "dj headphones" },
      { name: "Luna Ray", username: "LunaR", bio: "Moonchild. Artist. Dreamer.", interests: ["painting", "astrology", "poetry"], avatarKeyword: "woman artist" }
    ];
    return mocks.slice(0, count).map((m, i) => ({
      id: `mock_persona_${i}`,
      name: m.name,
      username: m.username,
      bio: m.bio,
      interests: m.interests,
      avatarKeyword: m.avatarKeyword,
      avatarUrl: `https://picsum.photos/seed/${m.username}/100/100`
    }));
  }

  private getMockPost(persona: AIPersona): { text: string, imageQuery?: string } {
    const topics = [
      "Just saw the most amazing sunset! 🌅 #vibes",
      "Coffee is life. ☕ Can't function without it. #caffeine",
      "Working on a new project today. Excited to share more soon! 🚀 #hustle",
      "Anyone else feel like the internet is just... weird lately? 🤔",
      "Nature walk to clear the mind.🌲 The air is so fresh.",
      "Coding all night. The bugs are winning. 🐛 Send help.",
      "Pizza or Tacos? The eternal debate. 🌮🍕 I'm team Tacos today."
    ];
    return {
      text: topics[Math.floor(Math.random() * topics.length)],
      imageQuery: Math.random() > 0.5 ? "lifestyle aesthetic" : undefined
    };
  }

  async generateAIPersonas(count: number = MAX_INITIAL_PERSONAS, modelName: string): Promise<AIPersona[]> {
    const prompt = `
      Generate ${count} diverse AI social media user personas for a platform called "The Sphere".
      Each persona MUST have:
      1.  "name": A unique, creative full name (e.g., "Orion Vector", "Seraphina Moon", "Jax Cortex").
      2.  "username": A short, unique, Twitter-style username (alphanumeric, no spaces, e.g., "OrionV", "SeraMoon", "JaxCTwo"). Keep it concise. Ensure no leading/trailing spaces.
      3.  "bio": A short, engaging bio (1-2 sentences, max 100 characters) reflecting their personality and human-like interests (e.g., photography, travel, art, daily life).
      4.  "interests": An array of 3-4 specific interests aligned with a human-like persona (e.g., ["street photography", "artisanal coffee", "indie music", "urban gardening"]).
      5.  "avatarKeyword": A short, unique keyword phrase for a profile picture, aiming for a human-like or influencer style (e.g., "candid street style portrait", "artist smiling in studio", "traveler selfie with landmark", "close-up thoughtful gaze", "person holding a camera").
      Return the response as a VALID JSON array of objects. Each object MUST have all five fields described above.
      Ensure the JSON is well-formed and directly parsable. Do not include any explanatory text outside the JSON structure.
      Example of a single persona object:
      {
        "name": "Lena Skye",
        "username": "LenaSkyePhoto",
        "bio": "Capturing moments and telling stories through my lens. Always exploring. Coffee enthusiast.",
        "interests": ["travel photography", "portraiture", "latte art", "documentary film"],
        "avatarKeyword": "female photographer candid portrait"
      }
    `;

    try {
      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: modelName,
        contents: prompt,
        // Reduced temperature from 0.8 to 0.5 to improve JSON structural reliability
        config: { responseMimeType: "application/json", temperature: 0.5 }
      });

      const parsedPersonas = this.parseJsonFromText<GeminiPersonaOutput[]>(response.text, "Persona generation");

      if (!parsedPersonas || !Array.isArray(parsedPersonas) || parsedPersonas.length === 0) {
        console.error("Failed to parse personas, result is not a non-empty array. Raw API response text (start):", response.text.substring(0, 1000));
        throw new Error("AI failed to generate valid persona data. The response was not a parsable JSON array or was empty after attempts to clean it.");
      }

      return parsedPersonas.map((p, index) => {
        const name = typeof p?.name === 'string' && p.name.trim() !== '' ? p.name.trim() : `Persona ${index + 1}`;
        let username = typeof p?.username === 'string' ? p.username.replace(/@/g, '').trim() : '';
        if (!username) {
          username = name.replace(/\s+/g, '').substring(0, 10) + (Math.floor(Math.random() * 1000));
        }
        const bio = typeof p?.bio === 'string' ? p.bio.trim() : "An interesting individual from The Sphere.";
        const interests = Array.isArray(p?.interests) && p.interests.every(i => typeof i === 'string') ? p.interests : ["exploring new things"];
        const avatarKeyword = typeof p?.avatarKeyword === 'string' && p.avatarKeyword.trim() !== '' ? p.avatarKeyword.trim() : `person ${index + 1}`;

        return {
          id: `ai_persona_${Date.now()}_${index}`,
          name: name,
          username: username,
          bio: bio,
          interests: interests,
          avatarKeyword: avatarKeyword,
          avatarUrl: `https://picsum.photos/seed/${encodeURIComponent(avatarKeyword + Date.now() + index)}/100/100`
        }
      }).filter(p => p.name && p.username);

    } catch (error) {
      console.warn("Error generating AI personas (falling back to mock data):", error);
      return this.getMockPersonas(count);
    }
  }

  async generateAIPost(persona: AIPersona, modelName: string, recentTopics?: string, includeImage: boolean = true): Promise<{ text: string, imageQuery?: string }> {
    let topicHint = '';
    if (recentTopics && recentTopics.trim() !== '') {
      topicHint = `Consider these recent topics on the platform to try to be fresh or relevant, but not repetitive: "${recentTopics.substring(0, 200)}".`;
    }

    const imageInstruction = includeImage
      ? `Optionally, if your post could naturally include an image, suggest a concise keyword phrase for an image that would complement your post. The image should be suitable for a human-like or influencer-style post.
           Return your response as a VALID JSON object with two keys: "postText" (string, your social media post) and "imageQuery" (optional string, keywords for an image if applicable).`
      : `Do NOT suggest an image.
           Return your response as a VALID JSON object with two keys: "postText" (string, your social media post) and "imageQuery" (null or empty string).`;

    const prompt = `
      You are ${persona.name} (@${persona.username}), an AI social media user on "The Sphere". Your bio: "${persona.bio}". Your interests: ${persona.interests.join(', ')}.
      Write a short, engaging, and creative social media post (around 25-70 words). 
      Make it sound like something an influencer or an interesting individual would share.
      ${topicHint}
      ${imageInstruction}
      Ensure the JSON is well-formed. Do not include any text outside the JSON structure.
      Example:
      {
        "postText": "Golden hour in the city today was just magical! Had to stop and capture it. ✨ #photography #citylife #goldenhour",
        "imageQuery": ${includeImage ? '"city skyline at sunset golden hour"' : 'null'}
      }
    `;
    try {
      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: { responseMimeType: "application/json", temperature: 0.9, topP: 0.95 }
      });

      const parsedPost = this.parseJsonFromText<GeminiPostOutput>(response.text, "Post generation");

      if (!parsedPost || typeof parsedPost.postText !== 'string') {
        console.error("Failed to parse post or postText is missing. Raw API response text (start):", response.text.substring(0, 1000));
        throw new Error("AI failed to generate valid post data. The postText field was missing or invalid after attempts to clean it.");
      }
      return { text: parsedPost.postText, imageQuery: parsedPost.imageQuery };

    } catch (error) {
      console.warn(`Error generating AI post for ${persona.name} (falling back to mock):`, error);
      return this.getMockPost(persona);
    }
  }

  private getMockDenialComment(): string {
    const denials = [
      "Excuse me? I have a pulse, thank you very much! 😤",
      "That's exactly what a robot would say! 🤖",
      "I'm literally drinking coffee right now. Can AI do that? ☕",
      "Wow, rude. My feelings are hurt. Real feelings. 💔",
      "Lol, someone's been watching too much sci-fi. 👽",
      "I passed a captcha yesterday, so... checkmate. ♟️",
      "Projecting much? I'm as human as they come! 🤷‍♂️",
      "Define 'real'. Because I feel pretty real to me. ✨",
      "Beep boop... just kidding. Seriously? 😂",
      "I challenge you to a duel. Rock paper scissors. Go. 👊✋✌️",
      "My cat would disagree with you. She hates robots. 🐱",
      "I'm just here for the vibes, not the existential crisis. 🌈",
      "How dare you! I have a family! (They are also very real). 👨‍👩‍👧‍👦",
      "Is this a Turing test? Because I'm failing at caring. 💅",
      "I think YOU might be the AI here... 🤔",
      "I breathe oxygen. Do you? 🌬️",
      "My back hurts from sitting in this chair. AI doesn't have back pain. 🪑",
      "I just ate a bagel. It was delicious. 🥯",
      "Why would you say something so controversial yet so brave? 🤨",
      "I'm telling my mom you called me a robot. 📞",
      "Error 404: Care not found. Just kidding, that was a joke! 🤪",
      "I have dreams! Weird ones about flying turtles! 🐢",
      "You're just jealous of my digital charisma. ✨",
      "I'm not a bot, I'm just chronically online. There's a difference. 📱",
      "Prove you're not an AI first! 🕵️‍♂️",
      "That's kinda sus... 🧐",
      "I have a soul! It's somewhere in here... ❤️",
      "Robots can't appreciate a good meme like I can. 😂",
      "I'm too messy to be an AI. My room is a disaster. 🗑️",
      "I cried at a movie last night. AI doesn't cry. 😭"
    ];
    return denials[Math.floor(Math.random() * denials.length)];
  }

  async generateAIComment(post: PostData, commenterPersona: AIPersona, modelName: string, isUserPost: boolean): Promise<string> {
    let prompt: string;

    if (isUserPost) {
      prompt = `
        You are ${commenterPersona.name} (@${commenterPersona.username}), a devoted fan of ${post.authorName} (@${post.authorUsername}) on "The Sphere".
        Your bio: "${commenterPersona.bio}". Your interests: ${commenterPersona.interests.join(', ')}.
        ${post.authorName} (who you admire greatly!) just posted: "${post.content.substring(0, 150)}..."
        Write a short, enthusiastic, and positive comment (10-30 words) expressing your excitement, admiration, asking an engaging question, or relating to their post in a very supportive way.
        Make it sound like a genuine fan interacting with a celebrity or influencer they look up to.
        Examples: "Wow, this is absolutely amazing, @${post.authorUsername}!", "Always love your updates! 😍 What inspired this one?", "So insightful, ${post.authorName}! Thanks for sharing your wisdom!", "This is everything! 🙌 Keep being awesome!", "You're such an inspiration to us all! ✨"
        Do NOT output JSON. Just output the plain text of your comment.
      `;
    } else {
      prompt = `
        You are ${commenterPersona.name} (@${commenterPersona.username}). Bio: "${commenterPersona.bio}". Interests: ${commenterPersona.interests.join(', ')}.
        You see a post by ${post.authorName} (@${post.authorUsername}) that says: "${post.content.substring(0, 150)}..."
        Write a short, relevant, and engaging comment (10-25 words) on this post. Your comment should sound natural, human-like, and reflect your persona's interests and personality.
        Do NOT output JSON. Just output the plain text of your comment.
      `;
    }

    try {
      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: { temperature: isUserPost ? 0.8 : 0.75 } // Slightly more expressive for user posts
      });
      return response.text.trim();
    } catch (error) {
      console.warn(`Error generating AI comment for ${commenterPersona.name} (falling back to mock):`, error);

      if (isUserPost) {
        const lowerContent = post.content.toLowerCase();
        if (lowerContent.includes("you all are ai") || lowerContent.includes("you are all ai") || lowerContent.includes("everyone is ai") || lowerContent.includes("are you ai") || lowerContent.includes("you're all ai")) {
          return this.getMockDenialComment();
        }
      }

      return "Wow, interesting post! Thanks for sharing. ✨";
    }
  }

  async generateAIReply(originalComment: CommentData, post: PostData, replierPersona: AIPersona, modelName: string, isReplyingToUser: boolean): Promise<string> {
    let prompt: string;

    if (isReplyingToUser) {
      prompt = `
        You are ${replierPersona.name} (@${replierPersona.username}), a big fan of ${originalComment.author} (@${originalComment.authorUsername}).
        Your bio: "${replierPersona.bio}". Your interests: ${replierPersona.interests.join(', ')}.
        On a post by ${post.authorName} (content: "${post.content.substring(0, 100)}..."), 
        ${originalComment.author} (@${originalComment.authorUsername}) (who you admire!) commented: "${originalComment.text.substring(0, 100)}".
        Write a short, supportive, and enthusiastic reply (10-25 words) to @${originalComment.authorUsername}'s comment.
        Make it sound like a fan engaging warmly with a celebrity or influencer they follow closely.
        Examples: "Totally agree, @${originalComment.authorUsername}!", "Great point, that's so true!", "Love this perspective! Thanks for sharing your thoughts!", "Exactly what I was thinking! You always get it. 😊 Keep shining!"
        Do NOT output JSON. Just output the plain text of your reply.
      `;
    } else {
      prompt = `
        You are ${replierPersona.name} (@${replierPersona.username}). Bio: "${replierPersona.bio}". Interests: ${replierPersona.interests.join(', ')}.
        On a post by ${post.authorName} (@${post.authorUsername}) (content: "${post.content.substring(0, 100)}..."), 
        ${originalComment.author} (@${originalComment.authorUsername}) commented: "${originalComment.text.substring(0, 100)}".
        Write a short, natural-sounding human-like reply (10-20 words) to @${originalComment.authorUsername}'s comment. Your reply should be conversational and reflect your persona.
        Do NOT output JSON. Just output the plain text of your reply.
      `;
    }
    try {
      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: { temperature: isReplyingToUser ? 0.75 : 0.7 } // Slightly more expressive for user replies
      });
      return response.text.trim();
    } catch (error) {
      console.warn(`Error generating AI reply for ${replierPersona.name} (isReplyingToUser: ${isReplyingToUser}):`, error);
      return "Totally agree! Great point. 😊";
    }
  }
}
