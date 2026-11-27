import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from app.services.llm_client import llm_client
from pydantic import BaseModel

class DummyModel(BaseModel):
    message: str

@pytest.mark.asyncio
async def test_llm_client_success():
    with patch("app.services.llm_client.LLMClient._make_request", new_callable=AsyncMock) as mock_req:
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {
            "choices": [{"message": {"content": "Hello World"}}]
        }
        mock_resp.raise_for_status.return_value = None
        mock_req.return_value = mock_resp
        
        result = await llm_client.call_llm([{"role": "user", "content": "hi"}])
        assert result == "Hello World"

@pytest.mark.asyncio
async def test_llm_client_json_mode():
    with patch("app.services.llm_client.LLMClient._make_request", new_callable=AsyncMock) as mock_req:
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {
            "choices": [{"message": {"content": '{"message": "Hello"}'}}]
        }
        mock_resp.raise_for_status.return_value = None
        mock_req.return_value = mock_resp
        
        result = await llm_client.call_llm([{"role": "user", "content": "hi"}], response_model=DummyModel)
        assert isinstance(result, DummyModel)
        assert result.message == "Hello"

@pytest.mark.asyncio
async def test_llm_client_fallback():
    with patch("app.services.llm_client.LLMClient._make_request", new_callable=AsyncMock) as mock_req:
        fail_resp = MagicMock()
        fail_resp.status_code = 500
        
        success_resp = MagicMock()
        success_resp.status_code = 200
        success_resp.json.return_value = {
            "choices": [{"message": {"content": "Fallback worked"}}]
        }
        success_resp.raise_for_status.return_value = None
        
        mock_req.side_effect = [Exception("Failed"), success_resp]
        
        result = await llm_client.call_llm([{"role": "user", "content": "hi"}])
        assert result == "Fallback worked"
