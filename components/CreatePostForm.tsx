
import React, { useState, useRef, useEffect } from 'react';
import { MAX_POST_CONTENT_LENGTH, MAX_IMAGE_FILE_SIZE_MB } from '../constants';

interface CreatePostFormProps {
  onSubmit: (content: string, imageFile?: File | null) => void;
  userAvatar: string;
  userName: string;
}

const ImageIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-[22px] h-[22px]"}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
  </svg>
);

const XCircleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);


export const CreatePostForm: React.FC<CreatePostFormProps> = ({ onSubmit, userAvatar, userName }) => {
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageError(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > MAX_IMAGE_FILE_SIZE_MB * 1024 * 1024) {
        setImageError(`Image size exceeds ${MAX_IMAGE_FILE_SIZE_MB}MB.`);
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)) {
        setImageError('Invalid image format. Please use JPG, PNG, GIF, or WEBP.');
        return;
      }
      setImageFile(file);
      setImagePreviewUrl(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImagePreviewUrl(null);
    setImageError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim() || imageFile) {
      onSubmit(content.trim(), imageFile);
      setContent('');
      removeImage();
    }
  };

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);


  return (
    <div className="border-b border-border-color px-4 py-3">
      <form
        onSubmit={handleSubmit}
        className="flex items-start space-x-3"
      >
        <img
          src={userAvatar}
          alt={`${userName}'s avatar`}
          className="w-10 h-10 md:w-12 md:h-12 rounded-full mt-1 flex-shrink-0"
        />
        <div className="flex-grow">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's happening?"
            maxLength={MAX_POST_CONTENT_LENGTH}
            rows={3}
            className="w-full bg-transparent p-2 text-lg text-text-primary placeholder-text-secondary focus:outline-none resize-none scrollbar-thin scrollbar-thumb-border-color scrollbar-track-primary"
            aria-label="Create a new post"
          />

          {imagePreviewUrl && (
            <div className="mt-2 relative group max-w-xs">
              <img src={imagePreviewUrl} alt="Image preview" className="rounded-lg border border-border-color max-h-60 object-contain" />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-0.5 hover:bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Remove image"
              >
                <XCircleIcon className="w-5 h-5" />
              </button>
            </div>
          )}
          {imageError && <p className="text-red-500 text-xs mt-1">{imageError}</p>}

          <div className="flex justify-between items-center mt-2 pt-2 border-t border-border-color">
            <div className="flex space-x-0.5"> {/* Adjusted spacing for tighter icon group */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-full hover:bg-accent/10 text-accent transition-colors"
                aria-label="Add image"
                title="Add image"
              >
                <ImageIcon className="w-[22px] h-[22px]" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/png, image/jpeg, image/gif, image/webp"
                className="hidden"
              />
              {/* Example placeholders for other action icons - style similarly
                <button type="button" className="p-2.5 rounded-full hover:bg-accent/10 text-accent transition-colors" title="GIF (not implemented)">
                    <svg className="w-[22px] h-[22px]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                </button>
                 */}
            </div>
            <div className="flex items-center space-x-3">
              <span className={`text-xs ${content.length > MAX_POST_CONTENT_LENGTH - 20 ? (content.length >= MAX_POST_CONTENT_LENGTH ? 'text-red-500' : 'text-yellow-500') : 'text-text-secondary'}`}>
                {content.length}/{MAX_POST_CONTENT_LENGTH}
              </span>
              <button
                type="submit"
                disabled={(!content.trim() && !imageFile) || !!imageError}
                className="bg-accent hover:bg-accent-hover text-black font-bold py-2 px-5 rounded-full transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Post
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
