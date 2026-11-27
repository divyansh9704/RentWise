from typing import Optional
from urllib.parse import quote_plus

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", protected_namespaces=("settings_",))

    llm_provider: str = "openrouter"
    llm_model: str = "openrouter/free"
    embedding_model: str = "all-MiniLM-L6-v2"

    openrouter_api_key: str = ""
    openrouter_free_model: str = "openrouter/free"
    openrouter_primary_model: str = "openrouter/free"
    openrouter_fallback_model: str = "dots-studio/dots-3-note-preview:free"
    openrouter_base_url: str = "https://openrouter.ai/api/v1"

    ors_api_key: str = ""
    ors_base_url: str = "https://api.openrouteservice.org"

    database_url: Optional[str] = None

    db_host: str = "localhost"
    db_port: int = 5432
    db_name: str = "homebase"
    db_user: str = "homebase"
    db_password: str = "homebase"

    @model_validator(mode="after")
    def _resolve_database_url(self) -> "Settings":
        if not self.database_url:
            self.database_url = (
                f"postgresql://{quote_plus(self.db_user)}:{quote_plus(self.db_password)}"
                f"@{self.db_host}:{self.db_port}/{self.db_name}"
            )
        return self


settings = Settings()
