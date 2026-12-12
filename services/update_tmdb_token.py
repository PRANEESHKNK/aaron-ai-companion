
from pathlib import Path
from getpass import getpass

# Locate the exact project .env file
env_path = Path(__file__).resolve().parent.parent / ".env"

print("Updating:", env_path)

# Ask for token without displaying it
token = getpass("Paste your NEW TMDB API Read Access Token: ").strip()

# Validate token format
parts = token.split(".")

if not token.startswith("eyJ") or len(parts) != 3:
    print("Invalid format!")
    print("You may have copied the API Key instead.")
    raise SystemExit(1)

# Read existing .env content
lines = []

if env_path.exists():
    lines = env_path.read_text(encoding="utf-8").splitlines()

# Replace existing entry, including duplicates
new_lines = []
updated = False

for line in lines:
    if line.strip().startswith("TMDB_API_READ_ACCESS_TOKEN="):
        if not updated:
            new_lines.append(
                f"TMDB_API_READ_ACCESS_TOKEN={token}"
            )
            updated = True
    else:
        new_lines.append(line)

# Add entry if it doesn't exist
if not updated:
    new_lines.append(
        f"TMDB_API_READ_ACCESS_TOKEN={token}"
    )

# Save without displaying the token
env_path.write_text(
    "\n".join(new_lines) + "\n",
    encoding="utf-8"
)

print("\nTMDB token updated successfully!")
print("Token length:", len(token))
print("JWT format:", True)
