# LibraryAI — Smart Library System

A React + Vite smart library platform with AI recommendations, QR issue/return, face recognition login, and automated email notifications.

---

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Demo login: **arun / arun123** or **priya / priya123**

---

## 🤖 AI Librarian Chatbot Setup

The **"Ask AI Librarian"** chatbot (on the AI Books page) uses the Anthropic API.

**Step 1** — Get your API key from https://console.anthropic.com/

**Step 2** — Create a `.env` file in the project root:
```
VITE_ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx
```

**Step 3** — Restart the dev server (`npm run dev`) — the chatbot is now active.

> ⚠️ Note: The API key is exposed in the browser bundle. This is fine for demos/internal tools; for production use a backend proxy.

---

## 📧 Email Setup (EmailJS — free, no backend needed)

**Step 1** — Sign up at https://www.emailjs.com (free tier: 200 emails/month)

**Step 2** — Add an Email Service:
- Dashboard → Email Services → Add New Service → pick Gmail / Outlook
- Note your **Service ID** (e.g. `service_abc123`)

**Step 3** — Create an Email Template:
- Dashboard → Email Templates → Create New Template
- Use these template variables exactly:
  ```
  To:       {{to_email}}
  Subject:  {{subject}}
  Body:     {{message}}
  From:     {{from_name}}
  ```
- Note your **Template ID** (e.g. `template_xyz789`)

**Step 4** — Get your Public Key:
- Dashboard → Account → General → Public Key
- Note your **Public Key** (e.g. `AbCdEfGhIjKl123`)

**Step 5** — Open `src/services/emailService.js` and replace:
```js
const EMAILJS_SERVICE_ID  = "YOUR_SERVICE_ID";   // ← paste here
const EMAILJS_TEMPLATE_ID = "YOUR_TEMPLATE_ID";  // ← paste here
const EMAILJS_PUBLIC_KEY  = "YOUR_PUBLIC_KEY";   // ← paste here
```

Emails are now sent when users:
- Reserve a book
- Issue a book (QR system)
- Return a book
- Sign up (welcome email)

---

## 👤 Face Recognition Setup (face-api.js — runs entirely in the browser)

### Download Model Weights

Download the following model folders from the face-api.js GitHub releases:
**https://github.com/justadudewhohacks/face-api.js/tree/master/weights**

You need these 9 files:
```
tiny_face_detector_model-shard1
tiny_face_detector_model-weights_manifest.json
face_landmark_68_model-shard1
face_landmark_68_model-weights_manifest.json
face_recognition_model-shard1
face_recognition_model-shard2
face_recognition_model-weights_manifest.json
```

Or run this one-liner to download them automatically:
```bash
mkdir -p public/models
cd public/models
BASE="https://github.com/justadudewhohacks/face-api.js/raw/master/weights"
for f in \
  tiny_face_detector_model-shard1 \
  tiny_face_detector_model-weights_manifest.json \
  face_landmark_68_model-shard1 \
  face_landmark_68_model-weights_manifest.json \
  face_recognition_model-shard1 \
  face_recognition_model-shard2 \
  face_recognition_model-weights_manifest.json; do
  curl -L -O "$BASE/$f"
done
```

### How Face Login Works

1. **First time** — Click "Face ID" on the login page → enter your name → click "Register Face". Your face descriptor is saved in browser localStorage.
2. **Next time** — Click "Face ID" → click "Scan My Face". The app compares your live webcam frame to the stored descriptor and logs you in automatically.
3. The face matching runs **100% in the browser** — no data is sent to any server.

### Tips
- Good lighting improves accuracy
- Threshold is set to `0.5` — lower = stricter matching (`src/components/auth/FaceRecognition.jsx`)
- Each face is stored per-browser (localStorage). Clearing browser storage removes registered faces.

---

## 🗂 Project Structure

```
src/
  components/
    auth/FaceRecognition.jsx   ← Real webcam face recognition
    qr/QRCode.jsx
  context/                     ← Auth, Library, AI, Notification contexts
  data/                        ← Books, users, analytics seed data
  services/
    emailService.js            ← EmailJS integration
    recommendationService.js   ← AI scoring algorithm
  utils/dateUtils.js
  App.jsx                      ← Main app shell + all page components
public/
  models/                      ← face-api.js model weights (you add these)
```

---

## ✨ Features

| Feature | Status |
|---|---|
| Password login | ✅ Working |
| Face recognition login | ✅ Working (add models + allow camera) |
| AI book recommendations | ✅ Working |
| QR smart issue / return | ✅ Working |
| Email notifications | ✅ Working (configure EmailJS credentials) |
| Analytics dashboard | ✅ Working |
| Notification bell | ✅ Working |
| Wait queue system | ✅ Working |
