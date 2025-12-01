# 🎯➡️1️⃣2️⃣3️⃣4️⃣ Emoji Describer

This is a tiny emoji-only web app. Pick a target emoji (🎯) and describe it with four other emojis (1️⃣ 2️⃣ 3️⃣ 4️⃣). All UI is emoji-only; no text is shown in the interface. State is shareable via URL hash.

## Run with Docker (Chainguard)

Requirements: Docker installed.

Build image:

```bash
docker build -t emoji-describer .
```

Run container:

```bash
docker run --rm -p 8080:8080 emoji-describer
```

Open in browser:

- http://localhost:8080

## How it works (UI, emoji-only)

- 🎯 selects the target slot
- 1️⃣ 2️⃣ 3️⃣ 4️⃣ select descriptor slots
- ⬅️ removes the emoji from the active slot
- 🔄 clears everything
- Pick any emoji from the grid to fill the active slot

Share your creation by copying the page URL (uses the hash to encode picks).

## Files

- index.html — structure
- styles.css — styling
- app.js — behavior and URL-state
- Dockerfile — serves via cgr.dev/chainguard/nginx on port 8080
