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
