
import React, { useState, useEffect } from 'react';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (apiKey: string, feedPreference: 'mixed' | 'text_only') => void;
    currentApiKey: string;
    currentFeedPreference: 'mixed' | 'text_only';
}

const XMarkIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave, currentApiKey, currentFeedPreference }) => {
    const [apiKey, setApiKey] = useState(currentApiKey);
    const [feedPreference, setFeedPreference] = useState<'mixed' | 'text_only'>(currentFeedPreference);

    useEffect(() => {
        setApiKey(currentApiKey);
        setFeedPreference(currentFeedPreference);
    }, [currentApiKey, currentFeedPreference]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(apiKey.trim(), feedPreference);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
            <div className="bg-secondary rounded-xl shadow-xl w-full max-w-md overflow-hidden transform transition-all">
                <div className="flex justify-between items-center p-4 border-b border-border-color">
                    <h2 className="text-xl font-bold text-text-primary">Settings</h2>
                    <button onClick={onClose} className="text-text-secondary hover:text-text-primary transition-colors">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6">
                    <div className="mb-6">
                        <label htmlFor="apiKey" className="block text-sm font-medium text-text-secondary mb-2">
                            Google Gemini API Key
                        </label>
                        <p className="text-xs text-text-secondary mb-3">
                            Enter your own API key to power the AI personas. It will be stored locally in your browser.
                            Leave empty to use the default system key (if available).
                        </p>
                        <input
                            type="password"
                            id="apiKey"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            placeholder="AIzaSy..."
                            className="w-full bg-primary border border-border-color rounded-lg py-2.5 px-3.5 text-text-primary placeholder-text-secondary focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-text-secondary mb-3">
                            Feed Preference
                        </label>
                        <div className="flex space-x-4">
                            <label className="flex items-center space-x-2 cursor-pointer group">
                                <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${feedPreference === 'mixed' ? 'border-accent bg-accent' : 'border-text-secondary group-hover:border-accent'}`}>
                                    {feedPreference === 'mixed' && <div className="w-2 h-2 bg-black rounded-full" />}
                                </div>
                                <input
                                    type="radio"
                                    name="feedPreference"
                                    value="mixed"
                                    checked={feedPreference === 'mixed'}
                                    onChange={() => setFeedPreference('mixed')}
                                    className="hidden"
                                />
                                <span className={`text-sm ${feedPreference === 'mixed' ? 'text-text-primary font-medium' : 'text-text-secondary group-hover:text-text-primary'}`}>Mixed (Text & Images)</span>
                            </label>

                            <label className="flex items-center space-x-2 cursor-pointer group">
                                <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${feedPreference === 'text_only' ? 'border-accent bg-accent' : 'border-text-secondary group-hover:border-accent'}`}>
                                    {feedPreference === 'text_only' && <div className="w-2 h-2 bg-black rounded-full" />}
                                </div>
                                <input
                                    type="radio"
                                    name="feedPreference"
                                    value="text_only"
                                    checked={feedPreference === 'text_only'}
                                    onChange={() => setFeedPreference('text_only')}
                                    className="hidden"
                                />
                                <span className={`text-sm ${feedPreference === 'text_only' ? 'text-text-primary font-medium' : 'text-text-secondary group-hover:text-text-primary'}`}>Text Only</span>
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-text-primary hover:bg-primary rounded-full transition-colors font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 bg-accent hover:bg-accent-hover text-black font-bold rounded-full transition-colors"
                        >
                            Save & Reload
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
