---
title: "Multimodal E-commerce AI Agent"
summary: "Multimodal shopping agent (SwiftUI + FastAPI) over a 10K-product Amazon catalog, combining hybrid GraphRAG retrieval with a controllable 11-tool agent harness."
order: 2
featured: true
orgLogo: "/images/bytedance-mark.svg"
period: "May – Jul 2026"
category: "Multimodal & RAG"
tags: ["Multimodal RAG", "Function Calling", "iOS / SwiftUI", "SSE"]
stack: ["FastAPI", "SwiftUI", "Neo4j", "Chroma", "BM25", "SQLite"]
metrics:
  - value: "+34%"
    label: "nDCG@10"
  - value: "98.7%"
    label: "Routing Accuracy"
  - value: "60% → 0%"
    label: "Out-of-Catalog Returns"
  - value: "−21%"
    label: "Cold TTFT (p50)"
award: "Outstanding Project Award, ByteDance AI Full-Stack Challenge"
repoUrl: "https://github.com/YufanPeter/E-commerce-AI-Agent"
demoPath: "/ecommerce-agent"
image: "/images/cartpilot-handdrawn-pipeline-v4.png"
imageAlt: "CartPilot pipeline: text and voice enter a function router while images use VLM extraction and bypass routing; seven deterministic tools query SQLite and hybrid retrieval, streaming ToolResult over SSE to SwiftUI."
highlights:
  - "Hybrid GraphRAG retrieval over a 10K-product Amazon catalog fuses BM25, product/review embeddings, and a Neo4j graph via RRF — +34% nDCG@10 on ingredient queries, out-of-catalog false returns cut from 60% to 0%."
  - "Controllable agent harness with an 11-tool router and two-layer intent parsing (rules + enum-constrained function calling): 98.7% routing accuracy on 228 cases and 97.9% parsing on 550 cases (+15.7pp over rules)."
  - "Agent eval suite with held-out test splits and a guard that fails any run with model fallback; cold first-token latency cut 21% (p50) and ~98% for prewarmed hot queries."
---

## Challenge

Conversational shopping involves messy, incomplete inputs—text constraints, voice queries, follow-up budget tweaks, and product photos—while demanding strict factual accuracy. A generative model must interpret intent cleanly without ever inventing SKU prices, stock counts, or cart state.

## Architecture: Router → Tool → Composer

CartPilot separates natural-language interpretation from deterministic execution and database truth:

- **Function-Calling Router**: Two-layer intent parsing (rules + enum-constrained function calling) selects one of 11 deterministic tools — recommendation, refinement, comparison, product detail, cart, clarification, and more — and rewrites context-dependent queries.
- **Image Search Bypass**: Product photos trigger VLM query extraction directly and enter recommendation with fused `60%` text relevance and `40%` multimodal image similarity.
- **SQLite Source of Truth**: Product metadata, true SKU price ranges, stock availability, user preferences, and persistent cart state live in SQLite rather than LLM context.
- **Structured `ToolResult` + SSE**: FastAPI streams status, metadata, structured product cards, memory updates, and narrative tokens over Server-Sent Events so the SwiftUI client renders interactive product cards immediately.

## Five-Stage Hybrid Retrieval

1. **Understand** — Parse category, price ceiling, brands, negative exclusions (e.g., *"no watch bands"*), and soft preferences.
2. **Hard Filter** — Enforce structured Chroma filters, negative constraints, and exact SKU price bounds before scoring.
3. **Hybrid GraphRAG Retrieve** — Combine BM25 lexical matching, product/review embeddings, and a Neo4j product graph via Reciprocal Rank Fusion (RRF).
4. **Rerank** — Optionally reorder evidence chunks and aggregate into product-level candidates.
5. **Visual Fusion** — Blend text and image similarity embeddings in a shared multimodal vector space with automatic fallback across providers.
