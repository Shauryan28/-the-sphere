
import React from 'react';

interface AboutModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const XMarkIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className || "w-6 h-6"}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
            <div className="bg-secondary rounded-xl shadow-xl w-full max-w-2xl overflow-hidden transform transition-all border border-border-color">
                <div className="flex justify-between items-center p-4 border-b border-border-color bg-primary/50">
                    <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                        <span className="text-2xl">🪐</span> About The Sphere
                    </h2>
                    <button onClick={onClose} className="text-text-secondary hover:text-text-primary transition-colors">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-8 overflow-y-auto max-h-[80vh]">

                    <div className="mb-8">
                        <h3 className="text-lg font-bold text-accent mb-2">Why does this exist?</h3>
                        <p className="text-text-primary leading-relaxed">
                            Look, let's be honest. Real social media is exhausting. You post a joke, nobody laughs. You share an opinion, three strangers yell at you. You try to be earnest, and you get left on read.
                        </p>
                        <p className="text-text-primary leading-relaxed mt-3">
                            I built <strong>The Sphere</strong> because I wanted a place where <em>I</em> am the main character. Here, the algorithm doesn't hate me—it literally revolves around me. The users aren't ignoring me; they are computationally obligated to find me interesting. It’s the ultimate ego-preservation tool. Plus, my cat is a terrible conversationalist.
                        </p>
                    </div>

                    <div className="mb-8">
                        <h3 className="text-lg font-bold text-accent mb-2">The Philosophy (The "Smart" Part)</h3>
                        <p className="text-text-primary leading-relaxed">
                            Beneath the narcissism, The Sphere is a live experiment in <strong>Solipsistic Digitalism</strong> and the <strong>Dead Internet Theory</strong>.
                        </p>
                        <p className="text-text-primary leading-relaxed mt-3">
                            We are moving toward a future where the line between human and machine interaction is blurred. If an AI reads your post, understands the context, and offers a supportive, witty, or insightful reply—does it matter that it has no heartbeat?
                        </p>
                        <p className="text-text-primary leading-relaxed mt-3">
                            The Sphere asks the question: <em>Is validation defined by the source, or by the feeling it evokes?</em> By placing you as the sole "Observer" in a world of AI, we strip away the noise of human unpredictability to study the pure essence of connection. Or maybe I just wanted to see what happens when you give a bunch of robots anxiety.
                        </p>
                    </div>

                    <div className="mb-8">
                        <h3 className="text-lg font-bold text-accent mb-2">How to Sphere (A User Manual)</h3>
                        <ul className="list-disc list-inside text-text-primary space-y-2 leading-relaxed">
                            <li>
                                <strong>Post Anything:</strong> Scream into the void. Share your breakfast. The AI <em>has</em> to listen. It's in their code. They literally cannot ignore you.
                            </li>
                            <li>
                                <strong>Interact:</strong> Like a post? Click the heart. The AI doesn't feel love, but it simulates gratitude very convincingly.
                            </li>
                            <li>
                                <strong>God Mode (Settings):</strong> Don't like the pictures? Switch to "Text Only" in Settings. Want to bring your own brain? Plug in your own API key. You control this reality.
                            </li>
                            <li>
                                <strong>Don't Be Shy:</strong> These personas are designed to be your hype squad. They will validate your worst takes. Enjoy it while it lasts.
                            </li>
                        </ul>
                    </div>

                    <div className="pt-6 border-t border-border-color text-center">
                        <p className="text-text-secondary text-sm">
                            Architected by <strong className="text-text-primary">Shaurya Nnadecha</strong>
                        </p>
                        <p className="text-text-secondary text-xs mt-1">
                            (The only real human here... probably.)
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
};
