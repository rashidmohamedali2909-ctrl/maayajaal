import os
from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    PROJECT_NAME: str = "Maayajaal AI Supervisor Console"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = Field(default="super-secret-key-for-jwt-token-authentication-12345", env="SECRET_KEY")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8  # 8 days
    
    # DB configuration (will fallback to SQLite if PostgreSQL is not available)
    DATABASE_URL: str = Field(default="postgresql://postgres:postgres@localhost:5432/supervisor", env="DATABASE_URL")
    SQLITE_DATABASE_URL: str = "sqlite:///./supervisor.db"
    
    # Redis configuration for Celery
    REDIS_URL: str = Field(default="redis://localhost:6379/0", env="REDIS_URL")
    
    # LLM API Keys (optional; if empty, simulated engines are triggered)
    OPENAI_API_KEY: str = Field(default="", env="OPENAI_API_KEY")
    ANTHROPIC_API_KEY: str = Field(default="", env="ANTHROPIC_API_KEY")
    GEMINI_API_KEY: str = Field(default="", env="GEMINI_API_KEY")
    DEEPSEEK_API_KEY: str = Field(default="", env="DEEPSEEK_API_KEY")
    OPENROUTER_API_KEY: str = Field(default="", env="OPENROUTER_API_KEY")

    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()
