import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Send,
  User,
  ShoppingBag,
  ArrowRight,
  Trash2,
  Mic,
  MicOff,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { useChat, SUGGESTED_PROMPTS } from '../../hooks/useChat';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/formatters';
import StarRating from '../common/StarRating';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';

function formatSourceLabel(source) {
  if (source?.label) return source.label;
  if (source?.type === 'reviews') return 'from reviews';
  if (source?.type === 'policy') return 'store policy';
  if (source?.type === 'product' || source?.type === 'catalog') return 'from catalog';
  return source?.type || 'source';
}

/**
 * Shared AI Shopping Stylist chat panel used by both AiAssistantPage (variant="page")
 * and FloatingAiWidget (variant="widget").
 */
export default function ChatPanel({ variant = 'page', onNavigate }) {
  const isWidget = variant === 'widget';
  const { addToCart } = useCart();
  const {
    messages,
    input,
    setInput,
    isLoading,
    error,
    sendMessage,
    retryLastMessage,
    submitFeedback,
    resetChat,
    isSpeechSupported,
    isListening,
    toggleListening,
  } = useChat();

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, error]);

  const promptsToShow = isWidget ? SUGGESTED_PROMPTS.slice(0, 4) : SUGGESTED_PROMPTS;

  const renderMessageStream = () => (
    <div
      className={`flex-1 overflow-y-auto bg-[#FAF7F2] ${
        isWidget ? 'p-4 space-y-4' : 'p-6 space-y-6'
      }`}
    >
      {messages.map((msg) => {
        const isAi = msg.sender === 'ai';
        const showFeedback = isAi && msg.id !== 'init_1';

        return (
          <div
            key={msg.id}
            className={`flex ${isWidget ? 'gap-2.5' : 'gap-3'} ${
              msg.sender === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {isAi && (
              <div
                className={`${
                  isWidget ? 'w-7 h-7 rounded-xl' : 'w-9 h-9 rounded-2xl'
                } bg-mocha-900 text-blush-200 flex items-center justify-center shrink-0 mt-0.5 shadow-md font-serif`}
              >
                ✦
              </div>
            )}

            <div className={`${isWidget ? 'max-w-[82%] space-y-2' : 'max-w-[85%] space-y-3'}`}>
              <div
                className={`${
                  isWidget ? 'p-3.5 rounded-2xl' : 'p-4 rounded-3xl'
                } text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.sender === 'user'
                    ? 'bg-mocha-900 text-[#FAF7F2] rounded-br-xs shadow-md'
                    : 'bg-white text-mocha-900 rounded-bl-xs border border-mocha-200/80 shadow-2xs'
                }`}
              >
                {msg.text}
              </div>

              {/* Metadata & Source Chips + Feedback Row for AI Replies */}
              {isAi && (msg.meta?.fallback || (msg.sources && msg.sources.length > 0) || showFeedback) && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {msg.meta?.fallback && (
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        basic mode
                      </span>
                    )}

                    {Array.isArray(msg.sources) &&
                      msg.sources.map((src, idx) => (
                        <span
                          key={`${src.type || 'src'}_${src.id || idx}`}
                          className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-white text-mocha-600 border border-mocha-200"
                        >
                          {formatSourceLabel(src)}
                        </span>
                      ))}
                  </div>

                  {showFeedback && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => submitFeedback(msg.id, msg.messageId || msg.id, 1)}
                        className={`p-1 rounded-full transition-colors ${
                          msg.feedback === 1
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'text-mocha-400 hover:text-mocha-700 hover:bg-mocha-100'
                        }`}
                        title="Helpful response"
                        aria-label="Thumbs up"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => submitFeedback(msg.id, msg.messageId || msg.id, -1)}
                        className={`p-1 rounded-full transition-colors ${
                          msg.feedback === -1
                            ? 'bg-rose-100 text-rose-700'
                            : 'text-mocha-400 hover:text-mocha-700 hover:bg-mocha-100'
                        }`}
                        title="Not helpful"
                        aria-label="Thumbs down"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Render Products Grid (reusing card markup from AiAssistantPage) */}
              {msg.products && msg.products.length > 0 && (
                <div
                  className={`grid ${
                    isWidget ? 'grid-cols-1 gap-2.5 pt-1' : 'grid-cols-1 sm:grid-cols-2 gap-3 pt-1'
                  }`}
                >
                  {msg.products.map((prod) => (
                    <div
                      key={prod.id}
                      className="bg-white rounded-2xl border border-mocha-200 p-3 shadow-xs hover:border-blush-300 transition-all flex flex-col justify-between"
                    >
                      <div className="flex gap-3">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          className="w-16 h-16 rounded-xl object-cover bg-mocha-50 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-mono font-bold text-blush-700 uppercase">
                            {prod.category}
                          </span>
                          <h4 className="font-serif font-bold text-sm text-mocha-950 truncate">
                            {prod.name}
                          </h4>
                          <div className="mt-1">
                            <StarRating rating={prod.rating} count={prod.reviewsCount} size="xs" />
                          </div>
                          <span className="text-sm font-bold font-mono text-mocha-950 block mt-1">
                            {formatPrice(prod.price)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-3 mt-3 border-t border-mocha-100">
                        <button
                          type="button"
                          onClick={() => addToCart(prod, 1)}
                          className="flex-1 py-2 rounded-full bg-mocha-900 hover:bg-blush-600 text-[#FAF7F2] font-semibold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" /> Add to Bag
                        </button>
                        <Link
                          to={`/product/${prod.id}`}
                          onClick={() => onNavigate?.()}
                          className="p-2 rounded-full border border-mocha-200 text-mocha-700 hover:text-blush-700 hover:border-blush-300 transition-colors"
                          title="View piece details"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {msg.sender === 'user' && (
              <div
                className={`${
                  isWidget ? 'w-7 h-7 rounded-xl' : 'w-9 h-9 rounded-2xl'
                } bg-blush-500 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5 font-serif`}
              >
                <User className={isWidget ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
              </div>
            )}
          </div>
        );
      })}

      {isLoading && (
        <div className="flex items-center gap-3 text-xs text-mocha-400">
          <div className="w-8 h-8 rounded-xl bg-mocha-200 text-mocha-800 flex items-center justify-center text-sm">
            ✦
          </div>
          <div className="flex items-center gap-1 bg-white px-4 py-2.5 rounded-2xl border border-mocha-200 shadow-2xs">
            <span className="w-2 h-2 bg-mocha-400 rounded-full animate-bounce"></span>
            <span className="w-2 h-2 bg-blush-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
            <span className="w-2 h-2 bg-mocha-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="truncate">{error.message}</span>
          </div>
          <button
            type="button"
            onClick={retryLastMessage}
            disabled={isLoading}
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold uppercase tracking-wider text-[11px] transition-colors"
          >
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );

  const renderInputBar = () => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        sendMessage();
      }}
      className={`${
        isWidget ? 'p-3 gap-2' : 'p-4 gap-3'
      } bg-white border-t border-mocha-200 flex items-center`}
    >
      {isSpeechSupported && (
        <button
          type="button"
          onClick={toggleListening}
          className={`${isWidget ? 'p-2.5' : 'p-3'} rounded-full transition-colors border ${
            isListening
              ? 'bg-rose-100 text-rose-700 border-rose-300 animate-pulse'
              : 'bg-[#FAF7F2] hover:bg-blush-100 text-mocha-700 hover:text-blush-700 border-mocha-200'
          }`}
          title={isListening ? 'Listening... Click to stop' : 'Voice input (en-IN)'}
          aria-label="Voice input"
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
      )}

      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={
          isWidget
            ? 'Ask anything (e.g. sunscreen under 500)...'
            : "Describe what you seek (e.g. 'broad spectrum sunscreen under 500')..."
        }
        className={`flex-1 text-xs sm:text-sm text-mocha-900 placeholder-mocha-400 rounded-full focus:outline-none focus:bg-white focus:border-blush-400 transition-all font-sans ${
          isWidget
            ? 'bg-[#F4ECE1] px-4 py-2.5 border border-transparent'
            : 'bg-[#FAF7F2] px-5 py-3 border border-mocha-200'
        }`}
      />

      {isWidget ? (
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="p-2.5 rounded-full bg-mocha-900 hover:bg-blush-600 disabled:opacity-40 text-[#FAF7F2] transition-colors shadow-xs"
          aria-label="Send query"
        >
          <Send className="w-4 h-4" />
        </button>
      ) : (
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="flex items-center gap-2 px-6 py-3 rounded-full bg-mocha-900 hover:bg-blush-600 disabled:opacity-40 text-[#FAF7F2] font-semibold text-xs uppercase tracking-wider transition-all shadow-md"
        >
          <span>Consult</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      )}
    </form>
  );

  if (isWidget) {
    return (
      <div className="flex-1 flex flex-col min-h-0">
        {/* Quick Prompts Bar */}
        <div className="bg-[#F4ECE1] border-b border-mocha-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {promptsToShow.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => sendMessage(prompt)}
              disabled={isLoading}
              className="whitespace-nowrap text-[11px] font-medium bg-white border border-mocha-200 text-mocha-800 hover:text-blush-700 hover:border-blush-300 px-3 py-1 rounded-full transition-colors shrink-0 shadow-2xs disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
          <button
            type="button"
            onClick={resetChat}
            className="ml-auto p-1.5 rounded-full text-mocha-500 hover:text-blush-700 hover:bg-white transition-colors shrink-0"
            title="Clear chat history"
            aria-label="Clear chat history"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {renderMessageStream()}
        {renderInputBar()}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-mocha-200 gap-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-blush-700 font-bold block mb-1">
            Personal Concierge
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-mocha-950 tracking-tight">
            AI Shopping Stylist &amp; Consultant
          </h1>
        </div>

        <button
          type="button"
          onClick={resetChat}
          className="text-xs font-mono uppercase tracking-wider text-mocha-500 hover:text-blush-700 flex items-center gap-1.5 self-start sm:self-auto hover:underline"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear History
        </button>
      </div>

      {/* Suggested Prompt Chips */}
      <div>
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-mocha-400 block mb-2 font-bold">
          Suggested Consultations
        </span>
        <div className="flex flex-wrap gap-2">
          {promptsToShow.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => sendMessage(prompt)}
              disabled={isLoading}
              className="text-xs font-medium bg-white border border-mocha-200 text-mocha-800 hover:text-blush-700 hover:border-blush-300 px-4 py-2 rounded-full transition-all shadow-2xs hover:scale-[1.02] disabled:opacity-50"
            >
              ✦ {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Box */}
      <div className="bg-white rounded-3xl border border-mocha-200/90 shadow-md flex flex-col h-[650px] overflow-hidden">
        {renderMessageStream()}
        {renderInputBar()}
      </div>
    </div>
  );
}
