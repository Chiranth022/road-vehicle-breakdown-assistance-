# Revive Voice — Voice-First Roadside Assistance 🚗🎙️

> **Scaler x Wispr Flow Hackathon — Round 2**  
> **Team Name:** Tech Titans  
> **Project:** Revive Voice — Multilingual Voice-First Roadside Assistance & Garage Dispatch  
> **Key Highlight:** ⚡ **Zero API Keys Required** — Runs 100% out of the box with browser-native Web APIs & client-side intent parsing!

---

## 1. The Problem

Vehicle breakdowns in India are sudden, high-stress, and dangerous emergencies:
- **Hazardous Highway Conditions:** Stranded on busy unlit expressways or rural bypasses, often in heavy rain or pitch darkness, where fumbling with a phone creates severe traffic safety hazards.
- **Dirty, Greasy Hands:** Drivers who pop the hood to check a smoking radiator, inspect a flat tyre, or fix a loose battery terminal end up with greasy, dirty, or wet hands—making touchscreens and mobile keyboards difficult or impossible to operate.
- **Form-Filling Fatigue Under Panic:** Typical roadside assistance apps force users to tap through 8–10 cumbersome fields (Service category, Car make, Model, RTO Plate number like `KA 04 ME 9999`, Fuel type, GPS address, Garage choice, Service tier, Confirmation). In a panic, drivers shouldn't have to type.
- **The Vernacular Language Barrier:** Millions of Indian vehicle owners, taxi operators, and commercial truck drivers are comfortable speaking in **Hindi, Kannada, or regional dialects**, but struggle with typing technical automotive English terms into standard app forms.
- **Mechanics with Greasy Hands:** Mechanics working underneath a chassis cannot easily tap screens to log progress updates like "Arrived at vehicle" or "Work finished".

---

## 2. How Voice Solves It

**Revive Voice** transforms roadside assistance into a hands-free, conversational, zero-touch copilot:

1. **One-Tap Emergency SOS Mode:**  
   The stranded driver taps one big red button and speaks naturally in one single sentence:  
   > *"Highway pe Swift diesel ka tyre puncture ho gaya hai, jaldi paas wala garage bhejo."*  
   The app extracts the breakdown intent, normalizes vehicle details, queries GPS, selects the closest vetted garage, announces the summary aloud, and confirms dispatch—**with zero form fields to type**.

2. **Multilingual Entity & Plate Normalizer:**  
   Indian drivers mix languages and speak registration numbers in colloquial phrasing. Revive Voice normalizes spoken digits in English, Hindi (Devanagari), and Kannada into official RTO formats (e.g. *"केए 09 एबी बारह चौंतीस"* &rarr; `KA09AB1234`).

3. **Mechanic "Greasy Hands" Dashboard Mode:**  
   Mechanics on duty update job progression hands-free by speaking: *"Reached the location"*, *"Starting work"*, or *"Work completed"*. Updates immediately sync across tabs in real-time.

4. **100% Non-Blocking Tap & Demo Fallback:**  
   Every voice action has a normal tap/click fallback. A built-in `⌨️ Demo` panel allows instant keyboard testing in noisy hackathon halls or environments without a microphone.

---

## 3. Supported Languages

Revive Voice provides complete end-to-end voice support across 3 Indian languages:

| Language | Code | Spoken Voice Example |
| :--- | :--- | :--- |
| **English (India)** | `en-IN` | *"My car battery is dead, need jumpstart for Creta petrol KA 04 ME 9999."* |
| **Hindi (हिंदी / Hinglish)** | `hi-IN` | *"हाईवे पर गाड़ी का टायर पंक्चर हो गया है, स्विफ्ट डीजल, पास का गैरेज भेजो।"* |
| **Kannada (ಕನ್ನಡ / Kanglish)** | `kn-IN` | *"ಹೆದ್ದಾರಿಯಲ್ಲಿ ಕಾರು ಟೈರ್ ಪಂಕ್ಚರ್ ಆಗಿದೆ, ಸ್ವಿಫ್ಟ್ ಡೀಸೆಲ್, ಹತ್ತಿರದ ಗ್ಯಾರೇಜ್ ತೋರಿಸಿ."* |

---

## 4. How to Run Locally

> 💡 **No API keys or external accounts are required.**  
> The system runs entirely on client-side logic and browser-native Web APIs (`webkitSpeechRecognition` & `speechSynthesis`).

### Prerequisites
- Python 3 installed (standard on macOS/Windows/Linux).
- **Google Chrome** or **Microsoft Edge** (recommended for full Web Speech API audio support).

### Step-by-Step Instructions

1. **Open your terminal or command prompt** and navigate to the project root:
   ```bash
   cd "C:\Users\chira\Desktop\revive on road\revive on road"
   ```

2. **Start the local static HTTP server:**
   ```bash
   python -m http.server 8000
   ```

3. **Open Google Chrome** and navigate to:
   ```
   http://localhost:8000/reviveonroad.html
   ```

4. **Browser Permissions:**
   - When prompted by the browser, click **Allow** for **Microphone** access.
   - Click **Allow** for **Location / Geolocation** access (so the app can locate nearby roadside garages).

5. **Test the Multilingual Intent Benchmark (Optional):**  
   Open `http://localhost:8000/intent-test.html` in Chrome to inspect the 15-sentence test suite across English, Hindi, and Kannada.

---

## 5. 90-Second Demo Script & Example Sentences

Follow this script for live hackathon evaluations and jury presentations:

### Act 1: The Stranded Driver (Emergency SOS)
- **Screen:** Open `http://localhost:8000/reviveonroad.html`
- **Action:** Tap the pulsing red button: **`🚨 Speak Now — Emergency`**
- **Speak one sentence (choose your language):**
  - **Hindi:** *"हाईवे पर गाड़ी का टायर पंक्चर हो गया है, स्विफ्ट डीजल, जल्दी मैकेनिक भेजो।"*
  - **English:** *"Highway breakdown, flat tyre, Swift diesel, find nearest garage."*
  - **Kannada:** *"ಹೆದ್ದಾರಿಯಲ್ಲಿ ಟೈರ್ ಪಂಕ್ಚರ್ ಆಗಿದೆ, ಸ್ವಿಫ್ಟ್ ಡೀಸೆಲ್, ಹತ್ತಿರದ ಗ್ಯಾರೇಜ್ ತೋರಿಸಿ."*
- **What happens:**  
  1. **Heard:** Captures live audio stream.  
  2. **Understood:** Automatically extracts Service (`Tyre Puncture Repair`), Vehicle (`Maruti Suzuki Swift`), Fuel (`Diesel`).  
  3. **Garage Found:** Queries GPS coordinates and selects the closest garage (*Speed Garage*, 0.42 km away, ₹200).  
  4. **Confirmed:** Assistant speaks aloud: *"I found Speed Garage for your Swift... Say Confirm to book."*
- **Confirm Voice Action:** Say *"Confirm"* (or *"हाँ कन्फर्म"*, *"ಖಚಿತಪಡಿಸಿ"*, or tap the green **Confirm & Dispatch Now** button).

### Act 2: Live Tracking & Audio Status Updates
- **Screen:** Automatically redirects to `revivestatus.html`.
- **Speak:** *"Where is my mechanic?"* (or *"मैकेनिक कहाँ है?"*)
- **Assistant answers aloud:** *"Your technician from Speed Garage is now on the way to your location."*

### Act 3: Mechanic Dashboard ("Greasy Hands" Hands-Free Update)
- **Screen:** Open `http://localhost:8000/rgaragemap.html` in a second tab.
- **Action:** Tap the mic (or speak):
  - 🗣️ *"Work completed"* (or *"काम पूरा हो गया"*, *"ಕೆಲಸ ಮುಗಿಯಿತು"*)
- **What happens:** Garage dashboard updates job status to `service_completed`. The customer tab immediately updates and asks: *"Service completed. Would you like to pay now? Say UPI, Card, or Wallet."*

### Act 4: Voice Payment
- **Screen:** On `revivestatus.html`, speak:
  - 🗣️ *"UPI"* (or *"Pay with UPI"*)
- **What happens:** Automatically selects UPI, confirms payment receipt, and closes the emergency ticket!

---

## 6. Project Structure

```text
revive on road/
├── reviveonroad.html         # Landing page with One-Tap Emergency Voice SOS
├── reviveservice.html        # Service catalog with voice card selection
├── revivebooking.html        # Leaflet GPS map with spoken garage suggestions & route
├── revivefinaluserinfo.html  # Spoken summary readback & voice confirmation
├── revivestatus.html         # Live tracking, audio progress alerts & voice payment
├── rgaragemap.html           # Mechanic dashboard with "Greasy Hands" voice control
├── intent-test.html          # Benchmark suite running 15 multilingual test sentences
│
├── voice.js                  # Shared Voice Engine (STT, TTS, floating mic, demo drawer)
├── intent.js                 # 2-layer multilingual intent parser & plate normalizer
├── i18n.js                   # Multilingual translation dictionary (EN, HI, KN)
├── emergency-sos.js          # Zero-touch SOS modal with 4-step progress HUD strip
├── config.js                 # Configuration settings (zero-key fallback by default)
├── proxy-server.js           # Optional zero-dependency Node proxy for secondary LLM calls
└── README.md                 # Project documentation
```

---

## 7. Known Limitations

1. **No Central Backend Server:**  
   The prototype uses HTML5 `sessionStorage` and `localStorage` to pass booking state across pages. A production rollout would replace local storage with WebSockets or a real-time database (e.g. Firebase, PostgreSQL).
2. **Browser Speech Recognition Dependency:**  
   Chrome and Edge utilize Google's cloud speech recognition backend for the Web Speech API (`webkitSpeechRecognition`). In a noisy room or with unstable Wi-Fi, recognition can experience brief latency. *(Mitigated by our built-in `⌨️ Demo` keyboard panel and clickable example chips).*
3. **Voice Availability Varies by Device / OS:**  
   Native SpeechSynthesis voices differ across Windows, macOS, Android, and iOS. If a specific regional Indian voice pack is not installed on the host OS, the assistant falls back to the default available voice while displaying complete visual subtitles in the caption bubble.
4. **Public Geocoding Rate Limits:**  
   Reverse address lookups query the public OpenStreetMap Nominatim endpoint. If network rate limits occur, the app gracefully falls back to GPS coordinates without interrupting dispatch.

---

## 8. Next Steps & Roadmap

- **Production Backend & Real-time WebSockets:** Replace `localStorage` with a fast Node.js/Go backend for live bidirectional driver-mechanic tracking and push notifications.
- **On-Device Whisper / Small Voice Models:** Integrate a local lightweight speech engine (WebAssembly/ONNX) to provide true 100% offline speech recognition without cloud connectivity.
- **Automated Telephony / IVR Gateway (Twilio / Exotel):** Allow non-smartphone drivers on simple feature phones to call a toll-free number and use the exact same vernacular voice agent to book roadside towing via standard phone calls.
- **Multi-City Garage Partner Onboarding:** Expand automated garage bidding and real-time roadside dispatch across Indian national highways and metropolitan expressways.

---

**Made with ❤️ by Team Tech Titans for Scaler x Wispr Flow Hackathon (Round 2)**
#   r e v i v e - v o i c e  
 