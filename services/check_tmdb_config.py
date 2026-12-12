
import os
from pathlib import Path
from dotenv import load_dotenv, dotenv_values

# Locate the project root .env explicitly
env_path = Path(__file__).resolve().parent.parent / ".env"

print("ENV file exists:", env_path.exists())

# Read the .env file directly
config = dotenv_values(env_path)

file_token = config.get("TMDB_API_READ_ACCESS_TOKEN", "")
file_token = (file_token or "").strip()

print("\nChecking .env file:")
print("Token found:", bool(file_token))
print("Token length:", len(file_token))
print("JWT format:", len(file_token.split(".")) == 3)
print("Starts with eyJ:", file_token.startswith("eyJ"))

# Force Python to load the updated .env value
load_dotenv(env_path, override=True)

token = os.getenv("TMDB_API_READ_ACCESS_TOKEN", "").strip()

print("\nChecking loaded environment:")
print("Token found:", bool(token))
print("Token length:", len(token))
print("JWT format:", len(token.split(".")) == 3)
print("Starts with eyJ:", token.startswith("eyJ"))
