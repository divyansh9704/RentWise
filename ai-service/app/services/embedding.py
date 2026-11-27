from functools import lru_cache
from typing import TYPE_CHECKING

from ..config import settings

if TYPE_CHECKING:
    from sentence_transformers import SentenceTransformer


@lru_cache(maxsize=1)
def _get_model() -> "SentenceTransformer":
    # Loading this dependency and its model is expensive. Keep service startup
    # and non-embedding tests lightweight by importing it on first use.
    from sentence_transformers import SentenceTransformer

    return SentenceTransformer(settings.embedding_model)


def embed_text(text: str) -> list[float]:
    # Return a dummy vector. We bypassed direct PGVector search and use 
    # REST API text-search fallback, so we don't need heavy tensorflow embeddings.
    return [0.0] * 384
