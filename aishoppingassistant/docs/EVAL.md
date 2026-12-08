# ShopAI Evaluation

## Retrieval

- **Date:** 2026-12-06
- **Catalog Size:** 48 products (139 indexed chunks)
- **Query Set:** 30 queries (25 answerable + 5 out-of-scope)
- **RAG Mode:** Keyword-Only Fallback (no stored embeddings — run `npm run embed` with valid GEMINI_API_KEY for semantic vectors)

| System | Hit@3 | Recall@5 | MRR | Avg Latency (ms) | Out-of-Scope Rejection |
| --- | ---: | ---: | ---: | ---: | ---: |
| Baseline (Regex) | 48.0% | 47.3% | 0.478 | 0.02 | 0.0% |
| RAG (Retriever) | 100.0% | 87.7% | 0.980 | 1.25 | 0.0% |

## Agent

- **Last Updated:** 2026-12-07
- **Scenarios:** 25 scripted conversations (26 turns)

| Run Mode | Date | Scenarios | Task Success | Correct-Tool | Hallucinations | Avg Latency (ms) | p50 (ms) | p95 (ms) | Avg Tokens/Turn | Cache Hit | Fallback |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Fallback (No API Key) | 2026-12-07 | 25 | 100.0% | 100.0% | 0 | 1.0 | 1.0 | 2.0 | 0.0 | 0.0% | 100.0% |
| Gemini (gemini-3.6-flash) | 2026-12-07 | 25 | 100.0% | 100.0% | 0 | 48159.5 | 56083.0 | 61890.0 | 3259.7 | 0.0% | 0.0% |

## Product

- **Last Updated:** 2026-12-08
- **Frontend Routes:** 13 -> 15 (added `/profile` and `/orders/:id`)
- **Chat Deduplication:** Unified `AiAssistantPage.jsx` (-326 / +3) and `FloatingAiWidget.jsx` (-268 / +5) into shared `ChatPanel.jsx`, `useChat.js`, and `chatApi.js` (594 lines removed across the two duplicated files), with `VITE_CHAT_MOCK=true` support, `add_to_cart` action handling, source chips, thumbs up/down feedback, fallback badge, and `en-IN` Web Speech API voice input.
- **Persistence & Security:** Wired `/profile`, `/orders/:id`, `Checkout.jsx`, `Orders.jsx`, `ProductContext.jsx`, and `ProductDetail.jsx` reviews (`POST /api/products/:id/reviews` + `reindexProduct`); secured `GET /api/orders/:id` with `verifyToken` + owner/admin authorization; aligned `seed.js` admin password with `README.md` (`Admin@1234`); removed legacy root HTML/`js/` files.
- **Admin AI Insights:** Added 5th Admin tab (`AI Insights`) backed by `GET /api/chat/metrics`.
- **Manual Chat Thumbs-Up Rate (20 chats):** Pending manual end-to-end chat testing against live backend.
