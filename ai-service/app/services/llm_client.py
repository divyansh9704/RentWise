import json
import logging
from typing import Any, Dict, Optional, Type, TypeVar
import httpx
from pydantic import BaseModel
from app.config import settings

logger = logging.getLogger(__name__)

T = TypeVar("T", bound=BaseModel)

class LLMClient:
    def __init__(self):
        self.headers = {
            "Authorization": f"Bearer {settings.openrouter_api_key}",
            "Content-Type": "application/json"
        }
        
    async def call_llm(
        self,
        messages: list[dict],
        response_model: Optional[Type[T]] = None,
        json_mode: bool = False
    ) -> Any:
        primary_model = settings.openrouter_primary_model
        fallback_model = settings.openrouter_fallback_model
        
        payload = {
            "model": primary_model,
            "messages": messages,
        }
        
        if json_mode:
            payload["response_format"] = {"type": "json_object"}
            
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                response = await self._make_request(client, payload)
                # Any non-2xx primary response (rate limit, quota, server error) falls back
                if response.status_code >= 400:
                    raise httpx.HTTPStatusError(
                        f"Primary model returned {response.status_code}",
                        request=response.request,
                        response=response,
                    )
            except Exception as e:
                logger.warning(f"Primary model failed: {e}. Falling back to {fallback_model}")
                payload["model"] = fallback_model
                response = await self._make_request(client, payload)
                response.raise_for_status()

        data = response.json()
        choices = data.get("choices") or []
        if not choices:
            raise ValueError("LLM response contained no choices")
        content = choices[0].get("message", {}).get("content")
        if not content:
            raise ValueError("LLM response contained empty content")
        
        if json_mode or response_model:
            try:
                # Some models might wrap JSON in markdown code blocks
                if content.startswith("```json"):
                    content = content[7:-3].strip()
                elif content.startswith("```"):
                    content = content[3:-3].strip()
                
                parsed = json.loads(content)
                if response_model:
                    return response_model.model_validate(parsed)
                return parsed
            except json.JSONDecodeError:
                raise ValueError("Failed to parse JSON response from LLM")
                
        return content

    async def _make_request(self, client: httpx.AsyncClient, payload: dict) -> httpx.Response:
        return await client.post(
            f"{settings.openrouter_base_url}/chat/completions",
            headers=self.headers,
            json=payload
        )

llm_client = LLMClient()
