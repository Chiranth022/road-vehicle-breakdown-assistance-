/**
 * Revive onRoad - Emergency Voice SOS Mode (emergency-sos.js)
 * Zero-touch, end-to-end voice dispatch for stranded drivers.
 * Flow: One Tap -> Speak -> Parse -> Auto-pick nearest garage -> Read summary -> Voice Confirm -> Booking Dispatched.
 * Includes visual 4-step progress strip (Heard -> Understood -> Garage found -> Confirmed) for judges.
 */

(function () {
  // Hardcoded garage network
  const DEFAULT_GARAGES = [
    { id: "garage1", name: "Speed Garage", owner: "Ravi Kumar", rating: "★★★★☆", lat: 12.2993, lng: 76.6153, cost: 200 },
    { id: "garage2", name: "Go Mechanic", owner: "Harsha", rating: "★★★☆☆", lat: 12.3069, lng: 76.6153, cost: 250 },
    { id: "garage3", name: "Tippu's Garage", owner: "Prakash Rao", rating: "★★★★★", lat: 12.2986, lng: 76.6147, cost: 180 }
  ];

  let modalEl = null;
  let isRunning = false;
  let pendingDispatchFn = null;

  // Inject Styles
  function injectStyles() {
    if (document.getElementById('emergency-sos-styles')) return;
    const style = document.createElement('style');
    style.id = 'emergency-sos-styles';
    style.innerHTML = `
      /* Big Red SOS Button */
      .sos-emergency-btn {
        background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%);
        color: #ffffff !important;
        font-weight: 800;
        font-size: 1.15rem;
        padding: 14px 28px;
        border-radius: 50px;
        border: 2px solid #fee2e2;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7), 0 6px 20px rgba(185, 28, 28, 0.4);
        animation: sosPulse 1.8s infinite;
        transition: transform 0.2s, box-shadow 0.2s;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        z-index: 100;
      }
      .sos-emergency-btn:hover {
        transform: scale(1.04);
        box-shadow: 0 0 25px rgba(239, 68, 68, 0.9);
      }
      @keyframes sosPulse {
        0% {
          box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7), 0 4px 15px rgba(0,0,0,0.3);
        }
        70% {
          box-shadow: 0 0 0 16px rgba(239, 68, 68, 0), 0 4px 15px rgba(0,0,0,0.3);
        }
        100% {
          box-shadow: 0 0 0 0 rgba(239, 68, 68, 0), 0 4px 15px rgba(0,0,0,0.3);
        }
      }

      /* Fullscreen / Modal HUD Overlay for Judges */
      .sos-hud-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(3, 14, 28, 0.88);
        backdrop-filter: blur(10px);
        z-index: 100000;
        display: none;
        justify-content: center;
        align-items: center;
        padding: 20px;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      }
      .sos-hud-overlay.active {
        display: flex;
        animation: hudFadeIn 0.3s ease-out;
      }
      @keyframes hudFadeIn {
        from { opacity: 0; transform: scale(0.97); }
        to { opacity: 1; transform: scale(1); }
      }

      .sos-hud-card {
        background: #0f172a;
        color: #f8fafc;
        width: 100%;
        max-width: 680px;
        border-radius: 20px;
        border: 1px solid rgba(239, 68, 68, 0.4);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(239, 68, 68, 0.2);
        padding: 28px;
        position: relative;
        overflow: hidden;
      }

      .sos-hud-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid rgba(255,255,255,0.1);
        padding-bottom: 16px;
        margin-bottom: 22px;
      }
      .sos-hud-title {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 1.3rem;
        font-weight: 800;
        color: #f87171;
        letter-spacing: 0.05em;
      }
      .sos-hud-badge {
        background: rgba(239, 68, 68, 0.2);
        color: #fca5a5;
        border: 1px solid #ef4444;
        padding: 4px 10px;
        border-radius: 20px;
        font-size: 0.75rem;
        font-weight: 700;
      }
      .sos-hud-type-btn {
        background: rgba(255, 215, 0, 0.15);
        border: 1px solid #FFD700;
        color: #FFD700;
        padding: 4px 10px;
        border-radius: 16px;
        font-size: 0.75rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .sos-hud-type-btn:hover {
        background: #FFD700;
        color: #0f172a;
      }

      /* Step Progress Strip */
      .sos-steps-strip {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 10px;
        margin-bottom: 24px;
      }
      .sos-step-item {
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 10px;
        padding: 10px 8px;
        text-align: center;
        transition: all 0.3s ease;
      }
      .sos-step-item.active {
        background: rgba(239, 68, 68, 0.15);
        border-color: #ef4444;
        box-shadow: 0 0 12px rgba(239, 68, 68, 0.3);
      }
      .sos-step-item.completed {
        background: rgba(34, 197, 94, 0.15);
        border-color: #22c55e;
      }
      .sos-step-num {
        font-size: 0.75rem;
        text-transform: uppercase;
        font-weight: 700;
        color: #94a3b8;
        margin-bottom: 4px;
      }
      .sos-step-item.active .sos-step-num { color: #f87171; }
      .sos-step-item.completed .sos-step-num { color: #4ade80; }
      .sos-step-label {
        font-size: 0.85rem;
        font-weight: 700;
        color: #f1f5f9;
      }

      /* Live Activity Feed */
      .sos-feed-box {
        background: rgba(0, 0, 0, 0.35);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 18px;
        min-height: 110px;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      .sos-feed-label {
        font-size: 0.75rem;
        color: #94a3b8;
        text-transform: uppercase;
        font-weight: 700;
        letter-spacing: 0.08em;
        margin-bottom: 6px;
      }
      .sos-feed-transcript {
        font-size: 1.15rem;
        font-weight: 600;
        color: #fef08a;
        line-height: 1.4;
      }

      /* Parsed Slots Chip Area */
      .sos-chips-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 10px;
      }
      .sos-chip {
        padding: 4px 10px;
        border-radius: 6px;
        font-size: 0.8rem;
        font-weight: 600;
        background: #1e293b;
        color: #cbd5e1;
        border: 1px solid #334155;
      }
      .sos-chip.highlight {
        background: #0284c7;
        color: #fff;
        border-color: #38bdf8;
      }
      .sos-chip.garage {
        background: #15803d;
        color: #fff;
        border-color: #4ade80;
      }

      /* Assistant Speech Display */
      .sos-assistant-bubble {
        display: flex;
        align-items: center;
        gap: 12px;
        background: rgba(14, 165, 233, 0.12);
        border-left: 4px solid #38bdf8;
        padding: 12px 16px;
        border-radius: 8px;
        margin-top: 12px;
        font-size: 0.95rem;
        color: #e0f2fe;
      }
      .sos-assistant-avatar {
        font-size: 1.3rem;
      }

      /* Step 4 Action Buttons */
      .sos-hud-actions {
        display: flex;
        gap: 12px;
        margin-top: 14px;
      }
      .sos-action-btn {
        flex: 1;
        padding: 12px 18px;
        border-radius: 10px;
        font-weight: 700;
        font-size: 0.95rem;
        cursor: pointer;
        border: none;
        transition: transform 0.15s, box-shadow 0.15s;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }
      .sos-action-btn.confirm {
        background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
        color: #ffffff;
        box-shadow: 0 4px 15px rgba(34, 197, 94, 0.4);
      }
      .sos-action-btn.confirm:hover {
        transform: scale(1.02);
        box-shadow: 0 6px 20px rgba(34, 197, 94, 0.6);
      }
      .sos-action-btn.cancel {
        background: rgba(255, 255, 255, 0.08);
        color: #cbd5e1;
        border: 1px solid rgba(255, 255, 255, 0.18);
        flex: 0 0 110px;
      }
      .sos-action-btn.cancel:hover {
        background: rgba(239, 68, 68, 0.2);
        color: #f87171;
      }

      /* Close / Abort */
      .sos-hud-close {
        position: absolute;
        top: 20px;
        right: 20px;
        background: transparent;
        border: none;
        color: #94a3b8;
        font-size: 1.4rem;
        cursor: pointer;
        padding: 4px;
        line-height: 1;
      }
      .sos-hud-close:hover { color: #f87171; }
    `;
    document.head.appendChild(style);
  }

  // Inject Modal DOM
  function injectHUD() {
    if (document.getElementById('sosModalOverlay')) return;

    modalEl = document.createElement('div');
    modalEl.id = 'sosModalOverlay';
    modalEl.className = 'sos-hud-overlay';
    modalEl.innerHTML = `
      <div class="sos-hud-card">
        <button class="sos-hud-close" title="Cancel SOS" onclick="EmergencySOS.cancel()">&times;</button>
        <div class="sos-hud-header">
          <div class="sos-hud-title">
            <span>🚨</span>
            <span>Emergency Voice Dispatch</span>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <button class="sos-hud-type-btn" onclick="Voice.openDemo()" title="Open Demo Typing Fallback">⌨️ Type Instead</button>
            <span class="sos-hud-badge" id="sosLangBadge">AI COPILOT</span>
          </div>
        </div>

        <!-- 4-Step Progress Strip -->
        <div class="sos-steps-strip">
          <div class="sos-step-item" id="sosStep1">
            <div class="sos-step-num">Step 1</div>
            <div class="sos-step-label">Heard</div>
          </div>
          <div class="sos-step-item" id="sosStep2">
            <div class="sos-step-num">Step 2</div>
            <div class="sos-step-label">Understood</div>
          </div>
          <div class="sos-step-item" id="sosStep3">
            <div class="sos-step-num">Step 3</div>
            <div class="sos-step-label">Garage Found</div>
          </div>
          <div class="sos-step-item" id="sosStep4">
            <div class="sos-step-num">Step 4</div>
            <div class="sos-step-label">Confirmed</div>
          </div>
        </div>

        <!-- Live Activity Display -->
        <div class="sos-feed-box">
          <div class="sos-feed-label" id="sosFeedStatus">Voice Stream</div>
          <div class="sos-feed-transcript" id="sosTranscript">Listening... Speak in English, Hindi, or Kannada</div>
          <div class="sos-chips-row" id="sosChipsRow"></div>
        </div>

        <!-- Assistant Voice Readout Bubble -->
        <div class="sos-assistant-bubble" id="sosAssistantBubble" style="display:none;">
          <span class="sos-assistant-avatar">🤖</span>
          <span id="sosAssistantText">Processing emergency request...</span>
        </div>

        <!-- Step 4 Confirmation Action Buttons -->
        <div class="sos-hud-actions" id="sosHudActions" style="display:none;">
          <button class="sos-action-btn confirm" id="sosConfirmBtn" onclick="EmergencySOS.confirmNow()">✅ Confirm & Dispatch Now</button>
          <button class="sos-action-btn cancel" id="sosCancelBtn" onclick="EmergencySOS.cancel()">Cancel</button>
        </div>
      </div>
    `;

    document.body.appendChild(modalEl);
  }

  // Update visual steps in the progress strip
  function setStep(stepNum, statusText, transcriptText) {
    for (let i = 1; i <= 4; i++) {
      const el = document.getElementById(`sosStep${i}`);
      if (!el) continue;
      el.classList.remove('active', 'completed');
      if (i < stepNum) el.classList.add('completed');
      else if (i === stepNum) el.classList.add('active');
    }

    if (statusText) {
      const statusEl = document.getElementById('sosFeedStatus');
      if (statusEl) statusEl.textContent = statusText;
    }
    if (transcriptText) {
      const transEl = document.getElementById('sosTranscript');
      if (transEl) transEl.textContent = transcriptText;
    }
  }

  function showAssistantSpeech(text) {
    const bubble = document.getElementById('sosAssistantBubble');
    const textEl = document.getElementById('sosAssistantText');
    if (bubble && textEl) {
      textEl.textContent = text;
      bubble.style.display = 'flex';
    }
  }

  function addChip(label, value, type = 'normal') {
    const row = document.getElementById('sosChipsRow');
    if (!row) return;
    const chip = document.createElement('div');
    chip.className = `sos-chip ${type}`;
    chip.innerHTML = `<strong>${label}:</strong> ${value}`;
    row.appendChild(chip);
  }

  // Get User GPS Coordinates with clean fallback
  function getUserCoordinates() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        addChip("GPS", "Using fallback Mysuru Hwy (KM 12)", "normal");
        resolve({ lat: 12.2993, lng: 76.6153 });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => {
          console.warn("Geolocation fallback:", err.message);
          addChip("GPS", "Fallback Mysuru Hwy (KM 12)", "normal");
          resolve({ lat: 12.2993, lng: 76.6153 });
        },
        { timeout: 3500 }
      );
    });
  }

  // Calculate Nearest Garage
  function findNearestGarage(userCoords) {
    const approved = (JSON.parse(localStorage.getItem("pendingGarages")) || [])
      .filter(g => g.status === "approved" && g.lat && g.lng)
      .map((g, index) => ({
        id: `approved_${index}`,
        name: g.garageName,
        owner: g.ownerName,
        rating: g.rating || "★★★☆☆",
        lat: parseFloat(g.lat),
        lng: parseFloat(g.lng),
        cost: g.minCharge || 200
      }));

    const all = [...DEFAULT_GARAGES, ...approved];

    // Distance calculation helper (Haversine approx in km)
    function calcDist(lat1, lon1, lat2, lon2) {
      const R = 6371;
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      return (R * c).toFixed(2);
    }

    const withDist = all.map(g => ({
      ...g,
      dist: calcDist(userCoords.lat, userCoords.lng, g.lat, g.lng)
    }));

    withDist.sort((a, b) => parseFloat(a.dist) - parseFloat(b.dist));
    return withDist[0];
  }

  /**
   * Main Autonomous SOS Controller
   */
  async function startSOS() {
    if (isRunning) return;
    isRunning = true;

    injectStyles();
    injectHUD();

    modalEl.classList.add('active');
    document.getElementById('sosChipsRow').innerHTML = '';
    document.getElementById('sosAssistantBubble').style.display = 'none';

    const lang = (window.Voice && Voice.getLang()) || localStorage.getItem('revive_voice_lang') || 'en-IN';
    document.getElementById('sosLangBadge').textContent = lang.toUpperCase();

    // STEP 1: HEARD
    setStep(1, "Step 1: Listening for Emergency", "Listening now... Speak your breakdown situation");

    // Audio initial greeting
    let greeting = "Emergency mode active. What is your breakdown problem and vehicle?";
    if (lang === "hi-IN") {
      greeting = "इमरजेंसी मोड चालू है। अपनी गाड़ी और परेशानी बताएं।";
    } else if (lang === "kn-IN") {
      greeting = "ತುರ್ತು ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ. ನಿಮ್ಮ ವಾಹನ ಮತ್ತು ಸಮಸ್ಯೆಯನ್ನು ತಿಳಿಸಿ.";
    }

    showAssistantSpeech(greeting);
    await Voice.say(greeting);

    // Capture User Speech
    let spokenSentence = "";
    try {
      spokenSentence = await Voice.listen();
      setStep(1, "Step 1: Heard User", `"${spokenSentence}"`);
    } catch (e) {
      setStep(1, "Step 1: Timed Out", "No speech heard. Please tap SOS button to retry.");
      isRunning = false;
      return;
    }

    // STEP 2: UNDERSTOOD (Intent Parsing + Slot-filling + Remembered Vehicle)
    setStep(2, "Step 2: Parsing Intent & Vehicle Details", "Analyzing breakdown details...");

    const parsed = await window.IntentParser.parse(spokenSentence, lang);
    console.log("[SOS Parsed]", parsed);

    // Retrieve or merge remembered vehicle
    const rememberedVehicle = JSON.parse(localStorage.getItem("revive_remembered_vehicle") || "null");

    let finalService = parsed.service || "Car Repair Service";
    let finalBrand = parsed.brand || (rememberedVehicle ? rememberedVehicle.brand : "Maruti Suzuki");
    let finalModel = parsed.model || (rememberedVehicle ? rememberedVehicle.model : "Swift");
    let finalFuel = parsed.fuel || (rememberedVehicle ? rememberedVehicle.fuel : "Diesel");
    let finalPlate = parsed.vehicleNumber || (rememberedVehicle ? rememberedVehicle.number : "KA01AB1234");

    addChip("Service", finalService, "highlight");
    addChip("Vehicle", `${finalBrand} ${finalModel}`);
    addChip("Fuel", finalFuel);
    addChip("Number", finalPlate);

    if (rememberedVehicle && !parsed.model) {
      addChip("Memory", "Auto-filled from saved profile", "highlight");
    }

    setStep(2, "Step 2: Understood", `Service: ${finalService} | Vehicle: ${finalBrand} ${finalModel} (${finalFuel})`);

    // STEP 3: GARAGE FOUND (Auto-locate nearest partner garage)
    setStep(3, "Step 3: Finding Nearest Garage", "Querying GPS and roadside dispatch network...");
    const userCoords = await getUserCoordinates();
    const nearest = findNearestGarage(userCoords);

    addChip("Nearest Garage", `${nearest.name} (${nearest.dist} km, ₹${nearest.cost})`, "garage");
    setStep(3, "Step 3: Nearest Garage Located", `Found ${nearest.name} • ${nearest.dist} km away • Min Cost: ₹${nearest.cost}`);

    // Helper function to finalize and dispatch the booking
    async function executeDispatch() {
      if (!isRunning) return;
      pendingDispatchFn = null;
      const actionsEl = document.getElementById('sosHudActions');
      if (actionsEl) actionsEl.style.display = 'none';

      // Step 4 Completed: Dispatched!
      setStep(4, "Step 4: Dispatched!", "Emergency Mechanic Assigned! Redirecting to live tracking...");

      // Check if vehicle should be remembered for future zero-touch bookings
      if (!rememberedVehicle && (parsed.model || parsed.brand)) {
        const vehicleToSave = {
          brand: finalBrand,
          model: finalModel,
          number: finalPlate,
          fuel: finalFuel
        };
        localStorage.setItem("revive_remembered_vehicle", JSON.stringify(vehicleToSave));
      }

      // Directly place the booking in localStorage and sessionStorage
      const bookingId = 'SOS-' + Math.random().toString(36).substr(2, 7).toUpperCase();
      const bookingRecord = {
        bookingId,
        customerName: sessionStorage.getItem('loggedInUsername') || 'SOS Driver',
        vehicle: finalModel,
        fuel: finalFuel,
        service: finalService,
        bookingType: "Quick Service Booking",
        userLat: userCoords.lat,
        userLng: userCoords.lng,
        status: "Accepted",
        timestamp: new Date().toISOString(),
        vehicleNumber: finalPlate,
        vehicleBrand: finalBrand,
        garageName: nearest.name,
        garageOwner: nearest.owner,
        minCost: nearest.cost,
        garageLat: nearest.lat,
        garageLng: nearest.lng
      };

      localStorage.setItem("garageBookings", JSON.stringify([bookingRecord]));
      localStorage.setItem("currentBookingId", bookingId);
      localStorage.setItem("currentBooking", JSON.stringify(bookingRecord));
      localStorage.setItem("bookingStatus", "worker_on_way");

      sessionStorage.setItem("bookingDetails", JSON.stringify({
        garageName: nearest.name,
        owner: nearest.owner,
        cost: nearest.cost,
        serviceType: finalService,
        distance: nearest.dist
      }));
      sessionStorage.setItem("selectedGarage", JSON.stringify(nearest));
      sessionStorage.setItem("bookingType", "Quick Service Booking");
      sessionStorage.setItem("vehicleDetails", JSON.stringify({
        brand: finalBrand,
        model: finalModel,
        number: finalPlate,
        fuel: finalFuel,
        location: "Live Highway GPS"
      }));
      sessionStorage.setItem("selectedService", finalService);
      sessionStorage.setItem("voiceMode", "true");

      let dispatchAnnouncement = "Emergency mechanic is dispatched and on the way to you! Opening live status tracking now.";
      if (lang === "hi-IN") {
        dispatchAnnouncement = "मैकेनिक रवाना कर दिया गया है और आपके पास आ रहा है! लाइव ट्रैकिंग खोली जा रही है।";
      } else if (lang === "kn-IN") {
        dispatchAnnouncement = "ಮೆಕ್ಯಾನಿಕ್ ಕಳುಹಿಸಲಾಗಿದೆ ಮತ್ತು ದಾರಿಯಲ್ಲಿದ್ದಾರೆ! ಲೈವ್ ಟ್ರ್ಯಾಕಿಂಗ್ ತೆರೆಯಲಾಗುತ್ತಿದೆ.";
      }

      showAssistantSpeech(dispatchAnnouncement);
      await Voice.say(dispatchAnnouncement);

      // Redirect to live status tracking
      setTimeout(() => {
        window.location.href = "revivestatus.html?voice=1";
      }, 1200);
    }

    // STEP 4: CONFIRMATION (Voice + Instant Button Fallback)
    pendingDispatchFn = executeDispatch;
    setStep(4, "Step 4: Confirm Booking", "Say 'Confirm' or click 'Confirm & Dispatch Now' below");

    // Display confirmation buttons
    const actionsEl = document.getElementById('sosHudActions');
    if (actionsEl) actionsEl.style.display = 'flex';

    let confirmationPrompt = "";
    if (lang === "hi-IN") {
      confirmationPrompt = `${nearest.name} से आपकी ${finalModel} के लिए ${finalService} की व्यवस्था की गई है, न्यूनतम खर्च ₹${nearest.cost}। तुरंत बुक करने के लिए बोलें 'कन्फर्म'।`;
    } else if (lang === "kn-IN") {
      confirmationPrompt = `${nearest.name} ನಿಂದ ನಿಮ್ಮ ${finalModel} ಗೆ ${finalService} ಸಿದ್ಧವಾಗಿದೆ, ಕನಿಷ್ಠ ವೆಚ್ಚ ₹${nearest.cost}. ತಕ್ಷಣ ಖಚಿತಪಡಿಸಲು 'ಖಚಿತಪಡಿಸಿ' ಎಂದು ಹೇಳಿ.`;
    } else {
      confirmationPrompt = `I found ${nearest.name}, ${nearest.dist} km away for your ${finalModel} ${finalService}. Estimated cost ₹${nearest.cost}. Say Confirm to book immediately.`;
    }

    showAssistantSpeech(confirmationPrompt);

    // If initial breakdown sentence ALREADY had confirmation intent (e.g. "Swift puncture confirm book karo")
    if (parsed.confirm === true) {
      await Voice.say(confirmationPrompt);
      await executeDispatch();
      return;
    }

    // Speak prompt aloud
    await Voice.say(confirmationPrompt);

    // Listen for Confirmation (Broad affirmative keywords covering EN, HI, KN & transliterations)
    const affirmativeRegex = /confirm|yes|yep|yeah|sure|ok|okay|proceed|book|dispatch|done|accept|haan|ha|haa|haanji|theek|sahi|pakka|kardo|houdu|sari|maadi|banni|ಖಚಿತಪಡಿಸಿ|ಖಚಿತ|ಹೌದು|ಸರಿ|ಮಾಡಿ|ಕನ್फर्म|हाँ|हां|हा|हाँजी|ठीक|कर\s*दो|करो|भेजो/i;
    const cancelRegex = /cancel|no|nahin|nahi|beda|illa|रद्द|नहीं|ಬೇಡ|ಇಲ್ಲ/i;

    try {
      const confirmSpeech = await Voice.listen();
      console.log("[SOS Confirm Speech]", confirmSpeech);

      if (cancelRegex.test(confirmSpeech)) {
        cancelSOS();
        return;
      }

      const confirmParsed = await window.IntentParser.parse(confirmSpeech, lang);
      if (confirmParsed.confirm === true || affirmativeRegex.test(confirmSpeech)) {
        await executeDispatch();
        return;
      }
    } catch (e) {
      console.log("Confirmation listen ended or timed out:", e.message);
    }

    // If voice timed out, DO NOT abort! Leave the screen active with the Confirm button so the user can tap!
    setStep(4, "Step 4: Awaiting Confirmation", "Click 'Confirm & Dispatch Now' below or tap mic to confirm");
    showAssistantSpeech("Please tap Confirm & Dispatch Now to complete your emergency booking.");
  }

  function cancelSOS() {
    isRunning = false;
    pendingDispatchFn = null;
    const actionsEl = document.getElementById('sosHudActions');
    if (actionsEl) actionsEl.style.display = 'none';
    if (modalEl) modalEl.classList.remove('active');
    if (window.Voice) Voice.stop();
  }

  // Export
  window.EmergencySOS = {
    start: startSOS,
    cancel: cancelSOS,
    confirmNow: function () {
      if (pendingDispatchFn) {
        pendingDispatchFn();
      }
    }
  };

  // Auto-init styles & DOM on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      injectStyles();
      injectHUD();
    });
  } else {
    injectStyles();
    injectHUD();
  }
})();
