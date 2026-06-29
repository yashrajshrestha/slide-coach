from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Prod uses Postgres (docker-compose service `db`); tests override via DATABASE_URL.
    database_url: str = "postgresql+psycopg://slidecoach:slidecoach@db:5432/slidecoach"
    # Server-side only — never shipped to the browser. Used in Phase 3 (AI analysis).
    anthropic_api_key: str = ""


settings = Settings()
