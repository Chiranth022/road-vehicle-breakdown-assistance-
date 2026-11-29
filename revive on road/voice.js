/**
 * Revive onRoad - Voice Copilot (voice.js)
 * Standalone Voice Assistant for Stranded Drivers & Roadside Assistance
 * Supports: English (en-IN), Hindi (hi-IN), Kannada (kn-IN)
 * Includes: Web Speech API STT, SpeechSynthesis TTS, Multilingual Bubble,
 *           Demo Mode (keyboard fallback for noisy venues / no mic),
 *           and robust error handling (Mic Blocked, Offline, GPS, Unrecognised Speech).
 */

(function () {
  // Supported Languages & Localization Catalog
  const LANGS = {
    'en-IN': {
      label: 'EN',
      name: 'English (India)',
      prompt: 'Listening... Speak now',
      echoPrefix: 'You said: ',
      noSpeech: 'No speech heard. Tap the mic or type in Demo Mode.',
      denied: 'Microphone permission blocked. Click the lock icon 🔒 next to the URL to allow, or use Demo Mode.',
      unsupported: 'Speech recognition is not supported in this browser. Please use Chrome, Edge, or Brave.',
      idlePrompt: 'Tap mic or click ⌨️ Demo to speak/type',
      offlineMsg: 'No internet connection. Client-side rule parser and offline Demo Mode are ready!',
      gpsFallback: 'GPS unavailable. Using default highway coordinates (Mysuru Highway KM 12).',
      unrecognizedPrompt: "I didn't quite catch that. You can try saying one of these:",
      examples: [
        'Highway puncture, Swift diesel',
        'Car battery is dead, jumpstart needed',
        'Nearest garage for quick service'
      ],
      presets: [
        { label: '🚨 Highway Breakdown', text: 'Highway breakdown, flat tyre, Swift diesel' },
        { label: '🔋 Dead Battery', text: 'My car battery is dead, Creta petrol KA 04 ME 9999' },
        { label: '⛽ Out of Fuel', text: 'Ran out of petrol on highway, Toyota Innova' },
        { label: '🛠️ Nearest Garage', text: 'Nearest garage for quick service' },
        { label: '✅ Confirm Booking', text: 'Confirm booking' },
        { label: '📍 Mechanic Status', text: 'Where is my mechanic?' },
        { label: '💳 Pay with UPI', text: 'Pay with UPI' }
      ]
    },
    'hi-IN': {
      label: 'हिंदी',
      name: 'Hindi',
      prompt: 'सुन रहे हैं... बोलिए',
      echoPrefix: 'आपने कहा: ',
      noSpeech: 'कोई आवाज़ सुनाई नहीं दी। दोबारा बोलने के लिए माइक दबाएं या डेमो मोड में टाइप करें।',
      denied: 'माइक की अनुमति ब्लॉक है। URL के पास लॉक आइकन 🔒 पर क्लिक करके अनुमति दें, या डेमो मोड इस्तेमाल करें।',
      unsupported: 'इस ब्राउज़र में स्पीच रिकग्निशन समर्थित नहीं है। Chrome या Edge का उपयोग करें।',
      idlePrompt: 'माइक दबाएं या ⌨️ डेमो पर क्लिक करें',
      offlineMsg: 'इंटरनेट कनेक्शन नहीं है। ऑफलाइन डेमो मोड और लोकल पार्सर चालू है।',
      gpsFallback: 'जीपीएस नहीं मिला। मैसूरु हाईवे के डिफॉल्ट निर्देशांक उपयोग किए जा रहे हैं।',
      unrecognizedPrompt: 'समझ नहीं आया। आप इनमें से कोई वाक्य बोल सकते हैं:',
      examples: [
        'हाईवे पर टायर पंक्चर, स्विफ्ट डीजल',
        'बैटरी डाउन है, जंपस्टार्ट चाहिए, क्रेटा पेट्रोल',
        'सबसे पास का गैरेज दिखाओ'
      ],
      presets: [
        { label: '🚨 टायर पंक्चर', text: 'हाईवे पर टायर पंक्चर हो गया, स्विफ्ट डीजल' },
        { label: '🔋 बैटरी डाउन', text: 'बैटरी डाउन है, जंपस्टार्ट चाहिए, क्रेटा पेट्रोल' },
        { label: '⛽ पेट्रोल खत्म', text: 'पेट्रोल खत्म हो गया है हाईवे पर, टोयोटा इनोवा' },
        { label: '🛠️ पास का गैरेज', text: 'सबसे पास का गैरेज तुरंत सर्विस के लिए' },
        { label: '✅ कन्फर्म करें', text: 'कन्फर्म' },
        { label: '📍 मैकेनिक कहाँ है?', text: 'मैकेनिक कहाँ है?' },
        { label: '💳 यूपीआई पेमेंट', text: 'यूपीआई' }
      ]
    },
    'kn-IN': {
      label: 'ಕನ್ನಡ',
      name: 'Kannada',
      prompt: 'ಕೇಳುತ್ತಿದ್ದೇವೆ... ಮಾತನಾಡಿ',
      echoPrefix: 'ನೀವು ಹೇಳಿದ್ದು: ',
      noSpeech: 'ಯಾವುದೇ ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲು ಮೈಕ್ ಒತ್ತಿ ಅಥವಾ ಡೆಮೊ ಮೋಡ್ ಬಳಸಿ.',
      denied: 'ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ. URL ಪಕ್ಕದ ಲಾಕ್ ಐಕಾನ್ 🔒 ಒತ್ತಿ ಅನುಮತಿಸಿ, ಅಥವಾ ಡೆಮೊ ಮೋಡ್ ಬಳಸಿ.',
      unsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಬೆಂಬಲಿತವಾಗಿಲ್ಲ. Chrome ಬಳಸಿ.',
      idlePrompt: 'ಮೈಕ್ ಒತ್ತಿ ಅಥವಾ ⌨️ ಡೆಮೊ ಕ್ಲಿಕ್ ಮಾಡಿ',
      offlineMsg: 'ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವಿಲ್ಲ. ಆಫ್‌ಲೈನ್ ಡೆಮೊ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ.',
      gpsFallback: 'ಜಿಪಿಎಸ್ ಅಲಭ್ಯ. ಡೀಫಾಲ್ಟ್ ಹೆದ್ದಾರಿ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಬಳಸಲಾಗುತ್ತಿದೆ.',
      unrecognizedPrompt: 'ಅರ್ಥವಾಗಲಿಲ್ಲ. ನೀವು ಇವುಗಳಲ್ಲಿ ಒಂದನ್ನು ಹೇಳಬಹುದು:',
      examples: [
        'ಟೈರ್ ಪಂಕ್ಚರ್ ಆಗಿದೆ, ಸ್ವಿಫ್ಟ್ ಡೀಸೆಲ್',
        'ಬ್ಯಾಟರಿ ಡೆಡ್ ಆಗಿದೆ, ಜಂಪ್‌ಸ್ಟಾರ್ಟ್ ಬೇಕು',
        'ಹತ್ತಿರದ ಗ್ಯಾರೇಜ್ ತೋರಿಸಿ ಕ್ವಿಕ್ ಸರ್ವಿಸ್'
      ],
      presets: [
        { label: '🚨 ಟೈರ್ ಪಂಕ್ಚರ್', text: 'ಹೆದ್ದಾರಿಯಲ್ಲಿ ಟೈರ್ ಪಂಕ್ಚರ್ ಆಗಿದೆ, ಸ್ವಿಫ್ಟ್ ಡೀಸೆಲ್' },
        { label: '🔋 ಬ್ಯಾಟರಿ ಡೆಡ್', text: 'ಬ್ಯಾಟರಿ ಡೆಡ್ ಆಗಿದೆ, ಜಂಪ್‌ಸ್ಟಾರ್ಟ್ ಬೇಕು, ಕ್ರೆಟಾ ಪೆಟ್ರೋಲ್' },
        { label: '⛽ ಪೆಟ್ರೋಲ್ ಖಾಲಿ', text: 'ಪೆಟ್ರೋಲ್ ಖಾಲಿಯಾಗಿದೆ, ಟೊಯೋಟಾ ಇನ್ನೋವಾ' },
        { label: '🛠️ ಹತ್ತಿರದ ಗ್ಯಾರೇಜ್', text: 'ಹತ್ತಿರದ ಗ್ಯಾರೇಜ್ ತೋರಿಸಿ' },
        { label: '✅ ಖಚಿತಪಡಿಸಿ', text: 'ಖಚಿತಪಡಿಸಿ' },
        { label: '📍 ಮೆಕ್ಯಾನಿಕ್ ಎಲ್ಲಿದ್ದಾರೆ?', text: 'ಮೆಕ್ಯಾನಿಕ್ ಎಲ್ಲಿದ್ದಾರೆ?' },
        { label: '💳 ಯುಪಿಐ ಪಾವತಿ', text: 'ಯುಪಿಐ' }
      ]
    }
  };

  // State
  let currentLang = localStorage.getItem('revive_voice_lang') || 'en-IN';
  if (!LANGS[currentLang]) currentLang = 'en-IN';

  let currentState = 'idle'; // 'idle' | 'listening' | 'thinking' | 'speaking'
  let isDemoOpen = false;
  let recognition = null;
  let activeUtterance = null;
  let silenceTimer = null;
  let activeCommandHandler = null; // Page-specific command handler
  let pendingListenResolve = null;
  let pendingListenReject = null;

  // DOM Elements (injected)
  let containerEl, micBtnEl, bubbleEl, bubbleTextEl, bubbleStatusEl, langSelectorEl, demoPanelEl, demoBtnEl;

  // Inject Styles
  function injectStyles() {
    if (document.getElementById('voice-copilot-styles')) return;
    const style = document.createElement('style');
    style.id = 'voice-copilot-styles';
    style.innerHTML = `
      .voice-copilot-root {
        position: fixed;
        bottom: 25px;
        right: 25px;
        z-index: 99999;
        font-family: 'Segoe UI', Roboto, -apple-system, sans-serif;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 10px;
        pointer-events: none;
      }
      .voice-copilot-root * {
        box-sizing: border-box;
      }

      /* Caption Bubble */
      .voice-bubble {
        pointer-events: auto;
        background: rgba(1, 64, 93, 0.95);
        color: #fff;
        padding: 12px 16px;
        border-radius: 14px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
        max-width: 320px;
        min-width: 220px;
        font-size: 13.5px;
        line-height: 1.4;
        border: 1px solid rgba(255, 215, 0, 0.45);
        backdrop-filter: blur(10px);
        transform-origin: bottom right;
        transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1), transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        display: none;
        position: relative;
      }
      .voice-bubble.visible {
        display: block;
        animation: bubblePop 0.25s ease-out forwards;
      }
      @keyframes bubblePop {
        from { opacity: 0; transform: scale(0.85) translateY(10px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
      }
      .voice-bubble-status {
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #FFD700;
        font-weight: 700;
        margin-bottom: 4px;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .voice-bubble-status-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #FFD700;
        display: inline-block;
      }
      .voice-bubble-text {
        color: #ffffff;
        word-break: break-word;
        font-weight: 500;
      }
      .voice-bubble-action-btn {
        margin-top: 8px;
        background: #FFD700;
        color: #01405d;
        border: none;
        padding: 5px 12px;
        border-radius: 6px;
        font-weight: 700;
        font-size: 11.5px;
        cursor: pointer;
        display: inline-block;
        transition: transform 0.15s;
      }
      .voice-bubble-action-btn:hover {
        transform: scale(1.04);
      }
      .voice-bubble-chips {
        margin-top: 8px;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .voice-example-chip {
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 215, 0, 0.5);
        color: #fef08a;
        padding: 5px 9px;
        border-radius: 6px;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
        text-align: left;
        transition: all 0.15s ease;
      }
      .voice-example-chip:hover {
        background: #FFD700;
        color: #01405d;
      }
      .voice-bubble-close {
        position: absolute;
        top: 6px;
        right: 8px;
        background: transparent;
        border: none;
        color: rgba(255,255,255,0.6);
        cursor: pointer;
        font-size: 16px;
        line-height: 1;
        padding: 2px 4px;
      }
      .voice-bubble-close:hover {
        color: #fff;
      }

      /* Demo Mode Drawer / Panel */
      .voice-demo-panel {
        pointer-events: auto;
        background: #0f172a;
        color: #f8fafc;
        width: 320px;
        border-radius: 16px;
        border: 1px solid rgba(255, 215, 0, 0.5);
        box-shadow: 0 16px 36px rgba(0, 0, 0, 0.45);
        padding: 14px;
        display: none;
        flex-direction: column;
        gap: 10px;
        transform-origin: bottom right;
        animation: bubblePop 0.25s ease-out forwards;
      }
      .voice-demo-panel.active {
        display: flex;
      }
      .voice-demo-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        padding-bottom: 8px;
      }
      .voice-demo-title {
        font-size: 12px;
        font-weight: 700;
        color: #FFD700;
        display: flex;
        align-items: center;
        gap: 6px;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
      .voice-demo-badge {
        font-size: 10px;
        background: rgba(34, 197, 94, 0.2);
        color: #4ade80;
        border: 1px solid #22c55e;
        padding: 2px 6px;
        border-radius: 10px;
      }
      .voice-demo-subtitle {
        font-size: 11px;
        color: #94a3b8;
        margin-top: -4px;
      }
      .voice-demo-presets {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        max-height: 150px;
        overflow-y: auto;
      }
      .voice-demo-preset-btn {
        background: #1e293b;
        color: #e2e8f0;
        border: 1px solid rgba(255, 255, 255, 0.12);
        padding: 5px 8px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
        text-align: left;
      }
      .voice-demo-preset-btn:hover {
        background: #0284c7;
        color: #fff;
        border-color: #38bdf8;
      }
      .voice-demo-input-row {
        display: flex;
        gap: 6px;
      }
      .voice-demo-input {
        flex: 1;
        background: #1e293b;
        border: 1px solid #334155;
        color: #fff;
        padding: 7px 10px;
        border-radius: 8px;
        font-size: 12px;
        outline: none;
      }
      .voice-demo-input:focus {
        border-color: #FFD700;
      }
      .voice-demo-send-btn {
        background: #FFD700;
        color: #01405d;
        border: none;
        padding: 0 12px;
        border-radius: 8px;
        font-weight: 700;
        font-size: 12px;
        cursor: pointer;
      }
      .voice-demo-send-btn:hover {
        background: #ffe242;
      }

      /* Control Bar (Language Toggle + Demo Toggle + Mic Button) */
      .voice-controls {
        display: flex;
        align-items: center;
        gap: 8px;
        pointer-events: auto;
      }

      /* Language Selector Pill */
      .voice-lang-pill {
        display: flex;
        background: #01405d;
        border: 1px solid rgba(255, 215, 0, 0.6);
        border-radius: 30px;
        padding: 3px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }
      .voice-lang-btn {
        background: transparent;
        border: none;
        color: #e2e8f0;
        padding: 5px 9px;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
        border-radius: 20px;
        transition: all 0.2s ease;
      }
      .voice-lang-btn:hover {
        color: #FFD700;
      }
      .voice-lang-btn.active {
        background: #FFD700;
        color: #01405d;
        box-shadow: 0 2px 6px rgba(0,0,0,0.2);
      }

      /* Demo Mode Toggle Button */
      .voice-demo-toggle-btn {
        background: #01405d;
        color: #FFD700;
        border: 1px solid rgba(255, 215, 0, 0.6);
        border-radius: 20px;
        padding: 6px 12px;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 5px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        transition: all 0.2s ease;
      }
      .voice-demo-toggle-btn:hover,
      .voice-demo-toggle-btn.active {
        background: #FFD700;
        color: #01405d;
      }

      /* Floating Mic Button */
      .voice-mic-btn {
        position: relative;
        width: 62px;
        height: 62px;
        border-radius: 50%;
        border: none;
        outline: none;
        cursor: pointer;
        display: flex;
        justify-content: center;
        align-items: center;
        background: linear-gradient(135deg, #00537A 0%, #002d44 100%);
        box-shadow: 0 6px 20px rgba(0, 83, 122, 0.45), 0 0 0 3px rgba(255, 215, 0, 0.5);
        transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      }
      .voice-mic-btn:hover {
        transform: scale(1.06);
        box-shadow: 0 8px 25px rgba(0, 83, 122, 0.6), 0 0 0 4px #FFD700;
      }
      .voice-mic-btn svg {
        width: 27px;
        height: 27px;
        fill: #ffffff;
        transition: fill 0.2s, transform 0.2s;
      }

      /* States */
      /* LISTENING (Pulsing Red/Orange glow) */
      .voice-mic-btn.listening {
        background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%);
        box-shadow: 0 0 0 0 rgba(255, 65, 108, 0.7);
        animation: pulseRing 1.4s cubic-bezier(0.24, 0, 0.38, 1) infinite;
      }
      .voice-mic-btn.listening svg {
        fill: #fff;
        transform: scale(1.1);
      }
      @keyframes pulseRing {
        0% {
          box-shadow: 0 0 0 0 rgba(255, 75, 43, 0.7), 0 0 0 4px #fff;
        }
        70% {
          box-shadow: 0 0 0 18px rgba(255, 75, 43, 0), 0 0 0 4px #fff;
        }
        100% {
          box-shadow: 0 0 0 0 rgba(255, 75, 43, 0), 0 0 0 4px #fff;
        }
      }

      /* THINKING (Spinning Gold Glow) */
      .voice-mic-btn.thinking {
        background: linear-gradient(135deg, #f7971e 0%, #ffd200 100%);
        box-shadow: 0 6px 20px rgba(247, 151, 30, 0.5), 0 0 0 3px #fff;
      }
      .voice-mic-btn.thinking svg {
        animation: rotateIcon 1.5s linear infinite;
        fill: #01405d;
      }
      @keyframes rotateIcon {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }

      /* SPEAKING (Soundwave animation) */
      .voice-mic-btn.speaking {
        background: linear-gradient(135deg, #00b09b 0%, #96c93d 100%);
        box-shadow: 0 6px 20px rgba(0, 176, 155, 0.5), 0 0 0 3px #FFD700;
      }
      .voice-soundwave {
        display: none;
        align-items: center;
        gap: 3px;
        height: 24px;
      }
      .voice-mic-btn.speaking svg {
        display: none;
      }
      .voice-mic-btn.speaking .voice-soundwave {
        display: flex;
      }
      .voice-soundwave-bar {
        width: 4px;
        height: 100%;
        background: #fff;
        border-radius: 2px;
        animation: waveAnim 1s ease-in-out infinite alternate;
      }
      .voice-soundwave-bar:nth-child(1) { animation-delay: 0.1s; height: 10px; }
      .voice-soundwave-bar:nth-child(2) { animation-delay: 0.3s; height: 22px; }
      .voice-soundwave-bar:nth-child(3) { animation-delay: 0.2s; height: 16px; }
      .voice-soundwave-bar:nth-child(4) { animation-delay: 0.4s; height: 24px; }
      @keyframes waveAnim {
        0% { transform: scaleY(0.3); }
        100% { transform: scaleY(1); }
      }

      /* Mobile responsiveness */
      @media (max-width: 600px) {
        .voice-copilot-root {
          bottom: 16px;
          right: 16px;
        }
        .voice-mic-btn {
          width: 54px;
          height: 54px;
        }
        .voice-bubble, .voice-demo-panel {
          max-width: 270px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  // Create & Inject DOM
  function injectDOM() {
    if (document.querySelector('.voice-copilot-root')) return;

    containerEl = document.createElement('div');
    containerEl.className = 'voice-copilot-root';

    // Caption Bubble
    bubbleEl = document.createElement('div');
    bubbleEl.className = 'voice-bubble';
    bubbleEl.innerHTML = `
      <button class="voice-bubble-close" title="Close" aria-label="Close">&times;</button>
      <div class="voice-bubble-status">
        <span class="voice-bubble-status-dot"></span>
        <span class="voice-bubble-status-text">Voice Assistant</span>
      </div>
      <div class="voice-bubble-text">Tap mic to speak</div>
      <div class="voice-bubble-chips" id="voiceBubbleChips" style="display:none;"></div>
      <div id="voiceBubbleActionContainer"></div>
    `;
    bubbleTextEl = bubbleEl.querySelector('.voice-bubble-text');
    bubbleStatusEl = bubbleEl.querySelector('.voice-bubble-status-text');
    bubbleEl.querySelector('.voice-bubble-close').addEventListener('click', (e) => {
      e.stopPropagation();
      hideBubble();
    });

    // Demo Mode Panel
    demoPanelEl = document.createElement('div');
    demoPanelEl.className = 'voice-demo-panel';
    renderDemoPanelContent();

    // Controls Bar
    const controlsEl = document.createElement('div');
    controlsEl.className = 'voice-controls';

    // Language selector
    langSelectorEl = document.createElement('div');
    langSelectorEl.className = 'voice-lang-pill';
    langSelectorEl.innerHTML = `
      <button class="voice-lang-btn ${currentLang === 'en-IN' ? 'active' : ''}" data-lang="en-IN">EN</button>
      <button class="voice-lang-btn ${currentLang === 'hi-IN' ? 'active' : ''}" data-lang="hi-IN">हिंदी</button>
      <button class="voice-lang-btn ${currentLang === 'kn-IN' ? 'active' : ''}" data-lang="kn-IN">ಕನ್ನಡ</button>
    `;

    langSelectorEl.querySelectorAll('.voice-lang-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const newLang = btn.getAttribute('data-lang');
        Voice.setLang(newLang);
      });
    });

    // Demo Mode Button
    demoBtnEl = document.createElement('button');
    demoBtnEl.className = 'voice-demo-toggle-btn';
    demoBtnEl.setAttribute('title', 'Demo Mode (Type instead of speak for noisy rooms)');
    demoBtnEl.innerHTML = `<span>⌨️</span> <span>Demo</span>`;
    demoBtnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      Voice.toggleDemo();
    });

    // Mic button
    micBtnEl = document.createElement('button');
    micBtnEl.className = 'voice-mic-btn';
    micBtnEl.setAttribute('aria-label', 'Voice Assistant Microphone');
    micBtnEl.setAttribute('title', 'Voice Assistant (Speak in English, Hindi, or Kannada)');
    micBtnEl.innerHTML = `
      <svg viewBox="0 0 24 24">
        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
        <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
      </svg>
      <div class="voice-soundwave">
        <div class="voice-soundwave-bar"></div>
        <div class="voice-soundwave-bar"></div>
        <div class="voice-soundwave-bar"></div>
        <div class="voice-soundwave-bar"></div>
      </div>
    `;

    micBtnEl.addEventListener('click', onMicClick);

    controlsEl.appendChild(langSelectorEl);
    controlsEl.appendChild(demoBtnEl);
    controlsEl.appendChild(micBtnEl);

    containerEl.appendChild(demoPanelEl);
    containerEl.appendChild(bubbleEl);
    containerEl.appendChild(controlsEl);

    document.body.appendChild(containerEl);

    // Register Network Status Listeners for clear error reporting
    window.addEventListener('offline', () => {
      showBubble('OFFLINE MODE', LANGS[currentLang].offlineMsg);
      demoBtnEl.classList.add('active');
    });
    window.addEventListener('online', () => {
      showBubble('ONLINE', 'Internet connection active.');
      setTimeout(hideBubble, 2500);
    });
  }

  // Render or refresh Demo Panel content based on active language
  function renderDemoPanelContent() {
    if (!demoPanelEl) return;
    const langData = LANGS[currentLang];
    demoPanelEl.innerHTML = `
      <div class="voice-demo-header">
        <div class="voice-demo-title">
          <span>⌨️ Demo Mode</span>
          <span class="voice-demo-badge">Hackathon Ready</span>
        </div>
        <button class="voice-bubble-close" onclick="Voice.toggleDemo(false)">&times;</button>
      </div>
      <div class="voice-demo-subtitle">Tap a preset or type below (simulates voice input):</div>
      <div class="voice-demo-presets" id="voiceDemoPresetsContainer"></div>
      <div class="voice-demo-input-row">
        <input type="text" class="voice-demo-input" id="voiceDemoTextInput" placeholder="Type command here..." />
        <button class="voice-demo-send-btn" id="voiceDemoSendBtn">Send ↵</button>
      </div>
    `;

    const presetsContainer = demoPanelEl.querySelector('#voiceDemoPresetsContainer');
    langData.presets.forEach(p => {
      const btn = document.createElement('button');
      btn.className = 'voice-demo-preset-btn';
      btn.textContent = p.label;
      btn.setAttribute('title', p.text);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        Voice.submitDemoText(p.text);
      });
      presetsContainer.appendChild(btn);
    });

    const input = demoPanelEl.querySelector('#voiceDemoTextInput');
    const sendBtn = demoPanelEl.querySelector('#voiceDemoSendBtn');

    sendBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const val = input.value.trim();
      if (val) {
        Voice.submitDemoText(val);
        input.value = '';
      }
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const val = input.value.trim();
        if (val) {
          Voice.submitDemoText(val);
          input.value = '';
        }
      }
    });
  }

  // UI State Updater
  function setState(state, statusLabel, text) {
    currentState = state;
    if (!micBtnEl) return;

    micBtnEl.classList.remove('listening', 'thinking', 'speaking');
    if (state !== 'idle') {
      micBtnEl.classList.add(state);
    }

    if (text !== undefined) {
      showBubble(statusLabel || state.toUpperCase(), text);
    }
  }

  function showBubble(status, text) {
    if (!bubbleEl) return;
    bubbleStatusEl.textContent = status;
    bubbleTextEl.textContent = text;
    
    // Clear chips & actions on standard message
    const chipsEl = bubbleEl.querySelector('#voiceBubbleChips');
    if (chipsEl) {
      chipsEl.style.display = 'none';
      chipsEl.innerHTML = '';
    }
    const actionEl = bubbleEl.querySelector('#voiceBubbleActionContainer');
    if (actionEl) actionEl.innerHTML = '';

    bubbleEl.classList.add('visible');

    // Dot color based on state
    const dot = bubbleEl.querySelector('.voice-bubble-status-dot');
    if (dot) {
      if (currentState === 'listening') dot.style.background = '#ff4b2b';
      else if (currentState === 'speaking') dot.style.background = '#00b09b';
      else if (currentState === 'thinking') dot.style.background = '#ffd200';
      else dot.style.background = '#FFD700';
    }
  }

  // Display unrecognised speech error with 3 concrete example phrases
  function showUnrecognizedError() {
    const langData = LANGS[currentLang];
    showBubble('UNRECOGNISED SPEECH', langData.unrecognizedPrompt);

    const chipsEl = bubbleEl.querySelector('#voiceBubbleChips');
    if (chipsEl) {
      chipsEl.innerHTML = '';
      chipsEl.style.display = 'flex';

      langData.examples.forEach(ex => {
        const chip = document.createElement('button');
        chip.className = 'voice-example-chip';
        chip.textContent = `👉 "${ex}"`;
        chip.addEventListener('click', (e) => {
          e.stopPropagation();
          Voice.submitDemoText(ex);
        });
        chipsEl.appendChild(chip);
      });
    }
  }

  // Display error with custom action button (e.g. switch to demo mode)
  function showBubbleWithAction(status, text, btnLabel, onClick) {
    showBubble(status, text);
    const actionEl = bubbleEl.querySelector('#voiceBubbleActionContainer');
    if (actionEl) {
      actionEl.innerHTML = '';
      const btn = document.createElement('button');
      btn.className = 'voice-bubble-action-btn';
      btn.textContent = btnLabel;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onClick();
      });
      actionEl.appendChild(btn);
    }
  }

  function hideBubble() {
    if (bubbleEl) {
      bubbleEl.classList.remove('visible');
    }
  }

  // Text-To-Speech (SpeechSynthesis)
  function speak(text) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) {
        console.warn('SpeechSynthesis is not supported in this browser.');
        showBubble('ASSISTANT', text);
        resolve();
        return;
      }

      window.speechSynthesis.cancel(); // Stop any pending speech
      setState('speaking', 'SPEAKING', text);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = currentLang;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      // Select matching installed voice if available
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        const langPrefix = currentLang.split('-')[0];
        const matchVoice = voices.find(v => v.lang === currentLang) ||
                           voices.find(v => v.lang.startsWith(langPrefix)) ||
                           voices.find(v => v.name.toLowerCase().includes(langPrefix));
        if (matchVoice) {
          utterance.voice = matchVoice;
        }
      }

      utterance.onend = () => {
        activeUtterance = null;
        setState('idle', 'READY', LANGS[currentLang].idlePrompt);
        setTimeout(() => {
          if (currentState === 'idle') hideBubble();
        }, 3500);
        resolve();
      };

      utterance.onerror = (err) => {
        console.warn('SpeechSynthesis error:', err);
        activeUtterance = null;
        setState('idle');
        resolve();
      };

      activeUtterance = utterance;
      window.speechSynthesis.speak(utterance);
    });
  }

  // Speech-To-Text (webkitSpeechRecognition)
  function listen() {
    return new Promise((resolve, reject) => {
      pendingListenResolve = resolve;
      pendingListenReject = reject;

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        const msg = LANGS[currentLang].unsupported;
        showBubbleWithAction('SPEECH NOT SUPPORTED', msg, '👉 Switch to Demo Mode', () => {
          Voice.toggleDemo(true);
        });
        pendingListenResolve = null;
        pendingListenReject = null;
        reject(new Error('Speech recognition not supported'));
        return;
      }

      // Check internet connectivity
      if (!navigator.onLine) {
        showBubbleWithAction('OFFLINE', LANGS[currentLang].offlineMsg, '👉 Use Demo Typing Mode', () => {
          Voice.toggleDemo(true);
        });
      }

      // Stop any active utterance before listening
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }

      try {
        if (recognition) {
          recognition.abort();
        }
      } catch (e) {}

      recognition = new SpeechRecognition();
      recognition.lang = currentLang;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      setState('listening', 'LISTENING', LANGS[currentLang].prompt);

      let finalTranscript = '';
      let speechReceived = false;

      // Silence auto-stop timer (7 seconds if user does not speak)
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => {
        if (!speechReceived && currentState === 'listening') {
          try { recognition.stop(); } catch (e) {}
          setState('idle', 'TIMEOUT', LANGS[currentLang].noSpeech);
          showUnrecognizedError();
          pendingListenResolve = null;
          pendingListenReject = null;
          reject(new Error('No speech detected'));
        }
      }, 7500);

      recognition.onresult = (event) => {
        speechReceived = true;
        clearTimeout(silenceTimer);

        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const displayText = (finalTranscript + ' ' + interimTranscript).trim();
        if (displayText) {
          showBubble('HEARD', `"${displayText}"`);
        }
      };

      recognition.onerror = (event) => {
        clearTimeout(silenceTimer);
        console.warn('SpeechRecognition error:', event.error);

        if (event.error === 'not-allowed') {
          setState('idle', 'MIC BLOCKED', LANGS[currentLang].denied);
          showBubbleWithAction('MIC BLOCKED', LANGS[currentLang].denied, '👉 Use Demo Typing Mode', () => {
            Voice.toggleDemo(true);
          });
          const rej = pendingListenReject;
          pendingListenResolve = null;
          pendingListenReject = null;
          if (rej) rej(new Error('Permission denied'));
        } else if (event.error === 'network') {
          setState('idle', 'NETWORK ERROR', LANGS[currentLang].offlineMsg);
          showBubbleWithAction('NETWORK ERROR', LANGS[currentLang].offlineMsg, '👉 Use Demo Typing Mode', () => {
            Voice.toggleDemo(true);
          });
          const rej = pendingListenReject;
          pendingListenResolve = null;
          pendingListenReject = null;
          if (rej) rej(new Error('Network error'));
        } else if (event.error === 'no-speech') {
          setState('idle', 'NO SPEECH', LANGS[currentLang].noSpeech);
          showUnrecognizedError();
          const rej = pendingListenReject;
          pendingListenResolve = null;
          pendingListenReject = null;
          if (rej) rej(new Error('No speech'));
        } else {
          setState('idle', 'ERROR', `Speech Error: ${event.error}`);
          const rej = pendingListenReject;
          pendingListenResolve = null;
          pendingListenReject = null;
          if (rej) rej(new Error(event.error));
        }
      };

      recognition.onend = () => {
        clearTimeout(silenceTimer);
        const transcript = finalTranscript.trim();
        const res = pendingListenResolve;
        const rej = pendingListenReject;
        pendingListenResolve = null;
        pendingListenReject = null;

        if (transcript) {
          setState('thinking', 'PROCESSING', `"${transcript}"`);
          if (res) res(transcript);
        } else if (currentState === 'listening') {
          setState('idle', 'IDLE', LANGS[currentLang].noSpeech);
          showUnrecognizedError();
          if (rej) rej(new Error('No speech captured'));
        }
      };

      try {
        recognition.start();
      } catch (err) {
        console.error('Failed to start recognition:', err);
        setState('idle');
        const rej = pendingListenReject;
        pendingListenResolve = null;
        pendingListenReject = null;
        if (rej) rej(err);
      }
    });
  }

  // Handle Default Mic Click
  async function onMicClick() {
    if (currentState === 'listening') {
      if (recognition) {
        try { recognition.stop(); } catch (e) {}
      }
      setState('idle', 'CANCELLED', 'Listening stopped');
      setTimeout(hideBubble, 2000);
      return;
    }

    if (currentState === 'speaking') {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setState('idle');
      hideBubble();
      return;
    }

    // If a page-level voice command handler is registered, delegate to it
    if (activeCommandHandler) {
      try {
        const transcript = await listen();
        await activeCommandHandler(transcript);
      } catch (err) {
        console.log('Voice interaction ended:', err.message);
      }
      return;
    }

    // Default action: listen and echo what the user said
    try {
      const transcript = await listen();
      const prefix = LANGS[currentLang].echoPrefix;
      await speak(`${prefix}${transcript}`);
    } catch (err) {
      console.log('Voice interaction ended:', err.message);
    }
  }

  // Global Voice API
  window.Voice = {
    /**
     * Ask a question via voice, listen for the user's answer, and return the transcript.
     * @param {string} question - Question to speak before listening.
     * @returns {Promise<string>} - Transcript of user reply.
     */
    ask: async function (question) {
      if (question) {
        await speak(question);
      }
      return await listen();
    },

    /**
     * Speak text using speech synthesis in the current language.
     * @param {string} text - Text to speak.
     * @returns {Promise<void>}
     */
    say: function (text) {
      return speak(text);
    },

    /**
     * Listen for speech and return the transcript.
     * @returns {Promise<string>}
     */
    listen: function () {
      return listen();
    },

    /**
     * Switch active language ('en-IN', 'hi-IN', 'kn-IN') and save to localStorage.
     * @param {string} langCode
     */
    setLang: function (langCode) {
      if (!LANGS[langCode]) {
        console.warn('Unsupported language code:', langCode);
        return;
      }
      currentLang = langCode;
      localStorage.setItem('revive_voice_lang', langCode);

      // Update active pill UI
      if (langSelectorEl) {
        langSelectorEl.querySelectorAll('.voice-lang-btn').forEach(btn => {
          if (btn.getAttribute('data-lang') === langCode) {
            btn.classList.add('active');
          } else {
            btn.classList.remove('active');
          }
        });
      }

      // Re-render demo panel presets for newly selected language
      renderDemoPanelContent();

      showBubble('LANGUAGE', `Language: ${LANGS[langCode].name}`);
      setTimeout(() => {
        if (currentState === 'idle') hideBubble();
      }, 2500);
    },

    /**
     * Get current active language code.
     * @returns {string}
     */
    getLang: function () {
      return currentLang;
    },

    /**
     * Stop any speech or recognition immediately.
     */
    stop: function () {
      if (recognition) try { recognition.abort(); } catch (e) {}
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      setState('idle');
      hideBubble();
    },

    /**
     * Register a page-level command handler for the mic button.
     * @param {Function} handler - async function(transcript)
     */
    setHandler: function (handler) {
      activeCommandHandler = handler;
    },

    /**
     * Get the active handler.
     */
    getHandler: function () {
      return activeCommandHandler;
    },

    /**
     * Toggle Demo Mode panel (for typing input in noisy venues or without mic).
     * @param {boolean} [forceState]
     */
    toggleDemo: function (forceState) {
      isDemoOpen = (forceState !== undefined) ? forceState : !isDemoOpen;
      if (demoPanelEl) {
        if (isDemoOpen) {
          demoPanelEl.classList.add('active');
          if (demoBtnEl) demoBtnEl.classList.add('active');
          const input = demoPanelEl.querySelector('#voiceDemoTextInput');
          if (input) setTimeout(() => input.focus(), 150);
        } else {
          demoPanelEl.classList.remove('active');
          if (demoBtnEl) demoBtnEl.classList.remove('active');
        }
      }
    },

    /**
     * Open Demo Mode panel directly.
     */
    openDemo: function () {
      this.toggleDemo(true);
    },

    /**
     * Submit simulated speech text via Demo Mode (resolves pending listen() or triggers active handler).
     * @param {string} text
     */
    submitDemoText: async function (text) {
      if (!text || !text.trim()) return;
      const cleanText = text.trim();
      console.log('[Demo Mode Submitted]', cleanText);

      // Close Demo panel on mobile if desired, or keep open
      showBubble('DEMO INPUT', `"${cleanText}"`);

      // 1. If Voice.listen() is actively waiting for an answer, resolve it directly!
      if (pendingListenResolve) {
        if (recognition) {
          try { recognition.abort(); } catch (e) {}
        }
        clearTimeout(silenceTimer);
        const res = pendingListenResolve;
        pendingListenResolve = null;
        pendingListenReject = null;
        setState('thinking', 'DEMO PROCESSING', `"${cleanText}"`);
        res(cleanText);
        return;
      }

      // 2. If a page-level voice command handler is registered, delegate to it
      if (activeCommandHandler) {
        setState('thinking', 'DEMO PROCESSING', `"${cleanText}"`);
        try {
          await activeCommandHandler(cleanText);
        } catch (err) {
          console.error('Demo handler error:', err);
        }
        return;
      }

      // 3. Fallback echo
      const prefix = LANGS[currentLang].echoPrefix;
      await speak(`${prefix}${cleanText}`);
    },

    /**
     * Show unrecognised speech error with 3 clickable examples in active language.
     */
    showUnrecognizedHelp: function () {
      showUnrecognizedError();
    }
  };

  // Pre-load voices if supported
  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }

  // Auto-init on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      injectStyles();
      injectDOM();
    });
  } else {
    injectStyles();
    injectDOM();
  }
})();
