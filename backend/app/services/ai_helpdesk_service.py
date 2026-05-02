import asyncio
import json
import urllib.error
import urllib.request
from difflib import SequenceMatcher

from app.core.config import get_settings
from app.core.database import db

settings = get_settings()


STATIC_FAQS = [
    {
        "topic": "order_tracking",
        "tags": ["order", "track", "status", "where", "delivery", "eta"],
        "answer": "Open Orders and tap your latest order to see live status, ETA, and delay reasons in real time.",
        "suggestions": ["How can I cancel my order?", "Why did my ETA increase?"],
    },
    {
        "topic": "payment_refund",
        "tags": ["payment", "upi", "refund", "failed", "charged", "money"],
        "answer": "If UPI payment failed but money was debited, keep the order ID handy. Most bank reversals complete automatically within 3-5 business days.",
        "suggestions": ["How do I report a failed payment?", "Can I switch to cash on delivery?"],
    },
    {
        "topic": "coupon_offer",
        "tags": ["coupon", "offer", "discount", "promo", "code"],
        "answer": "Offers are validated at checkout based on minimum amount, active window, and shop or product eligibility.",
        "suggestions": ["Why is my coupon invalid?", "Where can I find active offers?"],
    },
    {
        "topic": "shop_support",
        "tags": ["shop", "shopkeeper", "product", "inventory", "dashboard"],
        "answer": "Shopkeepers can manage catalog, pricing, and order fulfillment from the Shopkeeper Dashboard sections: Products, Orders, and Analytics.",
        "suggestions": ["How do I add a new product?", "How do I mark an item out of stock?"],
    },
    {
        "topic": "account_login",
        "tags": ["login", "otp", "sms", "account", "phone", "verify"],
        "answer": "Use your phone number to request OTP. If OTP does not arrive, confirm network and retry after 30 seconds.",
        "suggestions": ["I did not receive OTP", "Can I change my phone number?"],
    },
]


def _tokens(text: str) -> set[str]:
    return {t for t in text.lower().replace("?", " ").replace("!", " ").split() if t}


def _score(query: str, tags: list[str], answer: str) -> float:
    query_tokens = _tokens(query)
    bag_tokens = set(tags) | _tokens(answer)
    overlap = len(query_tokens & bag_tokens) / max(1, len(query_tokens))
    similarity = SequenceMatcher(None, query.lower(), " ".join(tags).lower()).ratio()
    return round((overlap * 0.7) + (similarity * 0.3), 4)


async def _dynamic_faq_candidates(query: str) -> list[dict]:
    docs = [
        item
        async for item in db.helpdesk_faqs.find({"active": True}).limit(30)
    ]
    rows: list[dict] = []
    for doc in docs:
        question = str(doc.get("question") or "")
        answer = str(doc.get("answer") or "")
        tags = [str(t).lower() for t in doc.get("tags", []) if isinstance(t, str)]
        if not answer:
            continue
        score = _score(query, tags + list(_tokens(question)), answer)
        rows.append(
            {
                "topic": str(doc.get("topic") or "custom_faq"),
                "answer": answer,
                "suggestions": [q for q in doc.get("suggestions", []) if isinstance(q, str)][:2],
                "score": score,
            }
        )
    return rows


def _openai_chat_completion(prompt: str) -> str | None:
    if not settings.ai_helpdesk_api_key:
        return None
    url = "https://api.openai.com/v1/chat/completions"
    payload = {
        "model": settings.ai_helpdesk_model,
        "messages": [
            {
                "role": "system",
                "content": "You are Vyapaari Help Desk AI. Give concise support answers and mention exact next user action.",
            },
            {"role": "user", "content": prompt},
        ],
        "temperature": 0.2,
        "max_tokens": 220,
    }
    data = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        url,
        data=data,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {settings.ai_helpdesk_api_key}",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=12) as response:
            raw = json.loads(response.read().decode("utf-8"))
            choices = raw.get("choices", [])
            if not choices:
                return None
            content = choices[0].get("message", {}).get("content")
            return str(content).strip() if content else None
    except (urllib.error.URLError, TimeoutError, ValueError, KeyError):
        return None


def _ollama_chat_completion(prompt: str) -> str | None:
    url = f"{settings.ai_helpdesk_ollama_url.rstrip('/')}/api/chat"
    payload = {
        "model": settings.ai_helpdesk_ollama_model,
        "messages": [
            {
                "role": "system",
                "content": "You are Vyapaari Help Desk AI. Give concise support answers and mention exact next user action.",
            },
            {"role": "user", "content": prompt},
        ],
        "stream": False,
        "options": {"temperature": 0.2},
    }
    data = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        url,
        data=data,
        method="POST",
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(request, timeout=12) as response:
            raw = json.loads(response.read().decode("utf-8"))
            content = raw.get("message", {}).get("content")
            return str(content).strip() if content else None
    except (urllib.error.URLError, TimeoutError, ValueError, KeyError):
        return None


async def _provider_answer(message: str, context: list[dict]) -> str | None:
    if not settings.ai_helpdesk_enabled:
        return None
    provider = settings.ai_helpdesk_provider.lower().strip()

    context_blob = "\n".join([f"- {c['topic']}: {c['answer']}" for c in context[:3]])
    prompt = (
        "User support query:\n"
        f"{message}\n\n"
        "Use this platform context when relevant:\n"
        f"{context_blob}\n\n"
        "Respond in less than 90 words."
    )
    if provider == "openai":
        return await asyncio.to_thread(_openai_chat_completion, prompt)
    if provider in {"ollama", "free", "local-llm"}:
        return await asyncio.to_thread(_ollama_chat_completion, prompt)
    return None


async def generate_helpdesk_reply(user: dict, message: str, history: list[dict] | None = None) -> dict:
    del user
    del history

    scored_static = []
    for item in STATIC_FAQS:
        score = _score(message, item["tags"], item["answer"])
        scored_static.append({**item, "score": score})

    scored_dynamic = await _dynamic_faq_candidates(message)
    all_candidates = sorted(scored_static + scored_dynamic, key=lambda x: x["score"], reverse=True)
    best = all_candidates[0] if all_candidates else None

    provider = await _provider_answer(message, all_candidates)
    answer = provider or (best["answer"] if best else "I can help with orders, payments, login OTP, and shop operations. Tell me your issue.")

    confidence = best["score"] if best else 0.2
    confidence = max(0.1, min(float(confidence), 0.99))

    suggestions: list[str] = []
    for candidate in all_candidates[:3]:
        for q in candidate.get("suggestions", []):
            if q not in suggestions:
                suggestions.append(q)

    return {
        "answer": answer,
        "sources": [candidate["topic"] for candidate in all_candidates[:3]],
        "suggested_questions": suggestions[:4],
        "confidence": round(confidence, 2),
        "escalate_to_human": confidence < 0.35,
    }