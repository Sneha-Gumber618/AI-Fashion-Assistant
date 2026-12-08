import { useState, useRef, useEffect, useCallback } from 'react';
import {
  sendChatMessage,
  sendFeedback as sendChatFeedback,
  clearSession as clearChatSession,
} from '../services/chatApi';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductContext';
import { useNotification } from '../context/NotificationContext';
import { INITIAL_PRODUCTS } from '../data/products';

export const WELCOME_MESSAGE = {
  id: 'init_1',
  sender: 'ai',
  text: "Welcome to the ShopAI Atelier Consultation Studio ✨ I am your personal shopping stylist. Describe your aesthetic preferences, budget constraints, or specific skincare and tech requirements (e.g. 'broad-spectrum sunscreen with zero white cast', 'wireless ANC headphones under ₹3000', or 'tactile mechanical keyboard').",
  products: [],
  sources: [],
  actions: [],
  meta: null,
  feedback: null,
};

export const SUGGESTED_PROMPTS = [
  'Sunscreen with zero white cast',
  'Headphones with ANC under ₹3000',
  'Tactile mechanical keyboard for coding',
  'Water-resistant commuter backpack',
  'Minimalist coffee maker for home',
  'Touch LED lamp with wireless charger',
];

const getSpeechRecognition = () => {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
};

/**
 * Shared chat state, backend API integration, action handling, feedback, and Web Speech API hook.
 */
export function useChat() {
  const { addToCart } = useCart();
  const { masterProducts } = useProducts();
  const { showToast } = useNotification();

  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isListening, setIsListening] = useState(false);

  const recognitionRef = useRef(null);
  const isSpeechSupported = Boolean(getSpeechRecognition());

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  const resolveProduct = useCallback(
    (productId, responseProducts = []) => {
      const targetId = String(productId);
      const fromResponse = responseProducts.find((p) => String(p.id) === targetId);
      if (fromResponse) return fromResponse;

      const fromMaster = masterProducts.find((p) => String(p.id) === targetId);
      if (fromMaster) return fromMaster;

      return INITIAL_PRODUCTS.find((p) => String(p.id) === targetId) || null;
    },
    [masterProducts]
  );

  const handleActions = useCallback(
    (actions = [], responseProducts = []) => {
      if (!Array.isArray(actions)) return;
      actions.forEach((action) => {
        if (action?.type === 'add_to_cart' && action.productId != null) {
          const product = resolveProduct(action.productId, responseProducts);
          if (product) {
            addToCart(product, action.qty || 1);
          } else {
            showToast('Could not locate item to add to bag.', 'warning');
          }
        }
      });
    },
    [addToCart, resolveProduct, showToast]
  );

  const sendMessage = useCallback(
    async (textToSend = input, { isRetry = false } = {}) => {
      const text = String(textToSend || '').trim();
      if (!text || isLoading) return;

      setError(null);
      if (!isRetry) {
        const userMsg = {
          id: `usr_${Date.now()}`,
          sender: 'user',
          text,
          products: [],
        };
        setMessages((prev) => [...prev, userMsg]);
        setInput('');
      }

      setIsLoading(true);
      try {
        const data = await sendChatMessage(text);
        const responseProducts = Array.isArray(data?.products) ? data.products : [];
        const responseSources = Array.isArray(data?.sources) ? data.sources : [];
        const responseActions = Array.isArray(data?.actions) ? data.actions : [];
        const meta = data?.meta || null;

        const aiMsg = {
          id: meta?.messageId || `ai_${Date.now()}`,
          messageId: meta?.messageId || null,
          sender: 'ai',
          text: String(data?.reply || ''),
          products: responseProducts,
          sources: responseSources,
          actions: responseActions,
          meta,
          feedback: null,
        };

        setMessages((prev) => [...prev, aiMsg]);
        handleActions(responseActions, responseProducts);
      } catch (err) {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          'Unable to reach ShopAI Stylist. Please try again.';
        setError({ message: msg, retryText: text });
      } finally {
        setIsLoading(false);
      }
    },
    [input, isLoading, handleActions]
  );

  const retryLastMessage = useCallback(() => {
    if (!error?.retryText) return;
    sendMessage(error.retryText, { isRetry: true });
  }, [error, sendMessage]);

  const submitFeedback = useCallback(
    async (msgId, messageId, rating) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, feedback: rating } : m))
      );

      if (!messageId) return;
      try {
        await sendChatFeedback({ messageId, rating });
        showToast(
          rating === 1 ? 'Thanks for the positive feedback!' : 'Feedback noted — thank you.',
          'info'
        );
      } catch {
        showToast('Could not save feedback right now.', 'warning');
      }
    },
    [showToast]
  );

  const resetChat = useCallback(async () => {
    try {
      await clearChatSession();
    } catch {
      // Local reset still proceeds even if server session deletion fails
    }
    setMessages([WELCOME_MESSAGE]);
    setError(null);
    showToast('Chat history cleared', 'info');
  }, [showToast]);

  const toggleListening = useCallback(() => {
    const SpeechRecognition = getSpeechRecognition();
    if (!SpeechRecognition) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event?.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setInput(transcript);
        sendMessage(transcript);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event?.error && event.error !== 'aborted') {
        showToast('Voice recognition could not capture audio.', 'warning');
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  }, [isListening, sendMessage, showToast]);

  return {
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
  };
}
