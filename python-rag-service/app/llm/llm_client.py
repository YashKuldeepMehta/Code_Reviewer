import json
import httpx
from app.config.settings import settings


class LLMClient:
    BASE_URL = "https://openrouter.ai/api/v1"
    client = None

    @classmethod
    def get_client(cls) -> httpx.Client:
        if cls.client is None:
            cls.client = httpx.Client(
                base_url=cls.BASE_URL,
                headers={
                    "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
                    "Content-Type": "application/json",
                },
                timeout=60,
            )
        return cls.client

    @classmethod
    def call_model(cls, model: str, system_prompt: str, user_prompt: str) -> str:
        client = cls.get_client()

        response = client.post(
            "/chat/completions",
            json={
                "model": model,
                "max_tokens": 4000,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
            },
        )
        response.raise_for_status()
        data = response.json()

        choice = data["choices"][0]
        message = choice.get("message", {})
        raw_text = message.get("content")
        finish_reason = choice.get("finish_reason")

        if not raw_text or not raw_text.strip():
            raise ValueError(
                f"Model '{model}' returned empty content (finish_reason={finish_reason}). "
                f"Full response: {json.dumps(data)[:3000]}"
            )

        return raw_text

    @classmethod
    def parse_json(cls, raw_text: str) -> dict:
        cleaned = raw_text.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.strip("`")
            if cleaned.startswith("json\n"):
                cleaned = cleaned[len("json\n"):]

        try:
            return json.loads(cleaned)
        except json.JSONDecodeError as e:
            raise ValueError(f"LLM did not return valid JSON: {e}\nRaw response: {raw_text}")

    @classmethod
    def review(cls, system_prompt: str, user_prompt: str) -> dict:
        try:
            raw_text = cls.call_model(settings.LLM_MODEL, system_prompt, user_prompt)
            return cls.parse_json(raw_text)
        except Exception as primary_error:
            print(
                f"Primary model '{settings.LLM_MODEL}' failed ({primary_error}) "
                f"— retrying with fallback model '{settings.LLM_FALLBACK_MODEL}'."
            )

            try:
                raw_text = cls.call_model(settings.LLM_FALLBACK_MODEL, system_prompt, user_prompt)
                return cls.parse_json(raw_text)
            except Exception as fallback_error:
                raise ValueError(
                    f"Both primary and fallback models failed. "
                    f"Primary error: {primary_error}. Fallback error: {fallback_error}"
                )