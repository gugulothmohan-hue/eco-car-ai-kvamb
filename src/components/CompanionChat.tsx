import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, Volume2, VolumeX, CheckCircle2, AlertCircle } from 'lucide-react';
import type { ChatMessage } from '../types';

interface CompanionChatProps {
  messages: ChatMessage[];
  isLoading: boolean;
  voiceReplyEnabled: boolean;
  isSpeaking: boolean;
  isListening: boolean;
  speechSupported: boolean;
  largeText: boolean;
  onSendMessage: (text: string) => void;
  onToggleListen: () => void;
  onReplayMessage: (text: string) => void;
  onStopSpeaking: () => void;
}

const QUICK_PROMPTS = [
  'Turn off the ceiling fan',
  'Guide night light to the bathroom',
  'What pills should I take next?',
  'Turn on Goodnight Mode',
  'How are you doing today?',
];

export function CompanionChat({
  messages,
  isLoading,
  voiceReplyEnabled,
  isSpeaking,
  isListening,
  speechSupported,
  largeText,
  onSendMessage,
  onToggleListen,
  onReplayMessage,
  onStopSpeaking,
}: CompanionChatProps) {
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isLoading) return;
    onSendMessage(trimmed);
    setDraft('');
  };

  const textSize = largeText ? 'text-xl leading-relaxed' : 'text-lg leading-relaxed';

  return (
    <section
      id="companion"
      aria-labelledby="companion-heading"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col h-full"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2
            id="companion-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Talk with ECO-CAR AI
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Speak or type naturally · Ask me to control rooms, pills, or just chat
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isSpeaking && (
            <button
              type="button"
              onClick={onStopSpeaking}
              className="min-h-[48px] px-4 py-2 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 font-semibold text-base inline-flex items-center gap-2 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <VolumeX className="w-5 h-5" aria-hidden="true" />
              Stop Voice
            </button>
          )}
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Voice Reply: {voiceReplyEnabled ? 'On' : 'Off'}
          </span>
        </div>
      </div>

      {/* Conversation thread */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-[340px] max-h-[440px] overflow-y-auto py-5 space-y-4 pr-1"
        aria-live="polite"
      >
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-2 mb-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
                <span>{isUser ? 'You' : 'ECO-CAR AI'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{msg.timestamp}</span>
              </div>

              <div
                className={`max-w-[90%] rounded-2xl px-5 py-4 ${textSize} ${
                  isUser
                    ? 'bg-teal-700 text-white dark:bg-teal-600'
                    : msg.isError
                      ? 'bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-200 border border-red-200 dark:border-red-800'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                }`}
              >
                <p>{msg.text}</p>

                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-700 space-y-1.5">
                    {msg.actions.map((act, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 text-sm font-semibold text-teal-800 dark:text-teal-300"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{act.summary}</span>
                      </div>
                    ))}
                  </div>
                )}

                {msg.isError && (
                  <div className="mt-2 flex items-center gap-2 text-sm font-medium text-red-700 dark:text-red-300">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Please check your connection or try again.</span>
                  </div>
                )}
              </div>

              {!isUser && !msg.isError && (
                <button
                  type="button"
                  onClick={() => onReplayMessage(msg.text)}
                  className="mt-2 min-h-[44px] px-3 py-1.5 rounded-lg text-sm font-semibold text-teal-800 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  Read Aloud Again
                </button>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex flex-col items-start">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              ECO-CAR AI · Thinking
            </span>
            <div className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-2xl px-5 py-4 text-lg">
              Eco-Car is listening and preparing a response...
            </div>
          </div>
        )}
      </div>

      {/* Quick one-tap phrases for effortless senior interaction */}
      <div className="pt-4 pb-4 border-t border-slate-200 dark:border-slate-800">
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2.5">
          Quick One-Tap Requests
        </p>
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isLoading}
              onClick={() => onSendMessage(prompt)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-teal-50 dark:hover:bg-teal-950/50 hover:border-teal-500 text-slate-900 dark:text-slate-100 text-base font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              “{prompt}”
            </button>
          ))}
        </div>
      </div>

      {/* Voice + Text Input Bar */}
      <form onSubmit={handleSubmit} className="pt-2 flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={onToggleListen}
          disabled={!speechSupported || isLoading}
          aria-pressed={isListening}
          className={`min-h-[56px] px-5 py-3 rounded-xl font-bold text-base inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
            isListening
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isListening ? (
            <>
              <MicOff className="w-5 h-5" aria-hidden="true" />
              Stop Listening
            </>
          ) : (
            <>
              <Mic className="w-5 h-5" aria-hidden="true" />
              {speechSupported ? 'Tap to Speak' : 'Mic Unavailable'}
            </>
          )}
        </button>

        <div className="flex-1 flex gap-3">
          <label htmlFor="companion-chat-input" className="sr-only">
            Message to ECO-CAR AI
          </label>
          <input
            id="companion-chat-input"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={
              isListening ? 'Listening to your voice...' : 'Type or tap microphone to talk...'
            }
            className="flex-1 min-h-[56px] px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-lg placeholder:text-slate-400 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
          />

          <button
            type="submit"
            disabled={!draft.trim() || isLoading}
            className="min-h-[56px] px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-bold text-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0 whitespace-nowrap"
          >
            <Send className="w-5 h-5" aria-hidden="true" />
            Send
          </button>
        </div>
      </form>
    </section>
  );
}
