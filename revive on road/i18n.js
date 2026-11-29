/**
 * Revive onRoad - Multilingual Translations (i18n.js)
 * Central translation catalog for English (en-IN), Hindi (hi-IN), and Kannada (kn-IN)
 */

window.I18N = {
  'en-IN': {
    // Confirmation Page
    confirmSummary: (service, vehicle, garage, cost, address) =>
      `Here is your booking summary: ${service} for your ${vehicle} with ${garage}. Estimated minimum cost is ₹${cost} at ${address}. Would you like to confirm this booking? Say Confirm, or say Change to go back.`,
    bookingConfirmedWait: "Booking request submitted. Waiting for garage to accept...",
    goingBack: "Going back to garage selection.",

    // Status Page - Status Transition Announcements
    statusUpdates: {
      booking_confirmed: (garage) => `Your booking with ${garage} is confirmed. A technician is being assigned.`,
      worker_on_way: (garage) => `Your technician from ${garage} is now on the way to your location.`,
      service_started: (garage) => `Your technician from ${garage} has reached your location. Repair work has started.`,
      service_completed: (garage) => `Great news! Service has been completed by ${garage}.`
    },

    // Status Page - Response to "Where is my mechanic?"
    mechanicStatus: {
      booking_confirmed: (garage) => `Your booking is confirmed with ${garage}. The technician will depart shortly.`,
      worker_on_way: (garage) => `Your technician from ${garage} is currently traveling to your location.`,
      service_started: (garage) => `Your technician from ${garage} is at your vehicle and service is underway.`,
      service_completed: (garage) => `Service has already been completed by ${garage}.`
    },

    // Status Page - Payment flow
    askPayment: "Service is completed. Would you like to pay now? You can say UPI, Card, or Wallet.",
    payingWith: (method) => `Processing payment via ${method.toUpperCase()}...`,
    paymentSuccess: "Payment successful! Thank you for choosing Revive on Road.",
    unrecognized: "I didn't quite catch that. Please repeat."
  },

  'hi-IN': {
    // Confirmation Page
    confirmSummary: (service, vehicle, garage, cost, address) =>
      `आपकी बुकिंग का सारांश: ${garage} के साथ आपकी ${vehicle} के लिए ${service}। न्यूनतम खर्च ₹${cost} है, स्थान: ${address}। क्या आप इस बुकिंग को कन्फर्म करना चाहते हैं? बोलें 'कन्फर्म', या वापस जाने के लिए बोलें 'बदलो'।`,
    bookingConfirmedWait: "बुकिंग भेज दी गई है। गैरेज द्वारा स्वीकार किए जाने की प्रतीक्षा है...",
    goingBack: "गैरेज चयन पर वापस जा रहे हैं।",

    // Status Page - Status Transition Announcements
    statusUpdates: {
      booking_confirmed: (garage) => `${garage} के साथ आपकी बुकिंग कन्फर्म हो गई है। तकनीशियन असाइन किया जा रहा है।`,
      worker_on_way: (garage) => `अच्छी खबर! ${garage} से आपका मैकेनिक आपके स्थान के लिए निकल चुका है।`,
      service_started: (garage) => `${garage} से आपका मैकेनिक आपके पास पहुंच चुका है। रिपेयरिंग शुरू हो गई है।`,
      service_completed: (garage) => `${garage} द्वारा गाड़ी की सर्विस सफलतापूर्वक पूरी हो गई है।`
    },

    // Status Page - Response to "Where is my mechanic?"
    mechanicStatus: {
      booking_confirmed: (garage) => `${garage} के साथ बुकिंग कन्फर्म है। मैकेनिक जल्द ही रवाना होगा।`,
      worker_on_way: (garage) => `${garage} से आपका मैकेनिक रास्ते में है और जल्द पहुंचेगा।`,
      service_started: (garage) => `मैकेनिक आपकी गाड़ी के पास मौजूद है और काम चल रहा है।`,
      service_completed: (garage) => `${garage} द्वारा काम पूरा हो चुका है।`
    },

    // Status Page - Payment flow
    askPayment: "सर्विस पूरी हो गई है। क्या आप अभी पेमेंट करना चाहते हैं? आप बोल सकते हैं यूपीआई, कार्ड, या वॉलेट।",
    payingWith: (method) => `${method.toUpperCase()} द्वारा भुगतान किया जा रहा है...`,
    paymentSuccess: "भुगतान सफल रहा! Revive on Road चुनने के लिए धन्यवाद।",
    unrecognized: "समझ नहीं आया। कृपया दोबारा बोलें।"
  },

  'kn-IN': {
    // Confirmation Page
    confirmSummary: (service, vehicle, garage, cost, address) =>
      `ನಿಮ್ಮ ಬುಕಿಂಗ್ ವಿವರ: ${garage} ನೊಂದಿಗೆ ನಿಮ್ಮ ${vehicle} ಗಾಗಿ ${service}. ಅಂದಾಜು ಕನಿಷ್ಠ ವೆಚ್ಚ ₹${cost}, ಸ್ಥಳ: ${address}. ಈ ಬುಕಿಂಗ್ ಖಚಿತಪಡಿಸಲು ಬಯಸುವಿರಾ? 'ಖಚಿತಪಡಿಸಿ' ಎಂದು ಹೇಳಿ, ಅಥವಾ ಬದಲಾಯಿಸಲು 'ಬದಲಾಯಿಸಿ' ಎಂದು ಹೇಳಿ.`,
    bookingConfirmedWait: "ಬುಕಿಂಗ್ ವಿನಂತಿ ಸಲ್ಲಿಸಲಾಗಿದೆ. ಗ್ಯಾರೇಜ್ ಒಪ್ಪಿಗೆಗಾಗಿ ಕಾಯಲಾಗುತ್ತಿದೆ...",
    goingBack: "ಹಿಂದಿನ ಗ್ಯಾರೇಜ್ ಪಟ್ಟಿಗೆ ಹಿಂತಿರುಗಲಾಗುತ್ತಿದೆ.",

    // Status Page - Status Transition Announcements
    statusUpdates: {
      booking_confirmed: (garage) => `${garage} ನೊಂದಿಗೆ ನಿಮ್ಮ ಬುಕಿಂಗ್ ಖಚಿತವಾಗಿದೆ. ತಂತ್ರಜ್ಞರನ್ನು ನಿಯೋಜಿಸಲಾಗುತ್ತಿದೆ.`,
      worker_on_way: (garage) => `ಶುಭ ಸುದ್ದಿ! ${garage} ನಿಂದ ಮೆಕ್ಯಾನಿಕ್ ನಿಮ್ಮ ಸ್ಥಳಕ್ಕೆ ಹೊರಟಿದ್ದಾರೆ.`,
      service_started: (garage) => `${garage} ನಿಂದ ಮೆಕ್ಯಾನಿಕ್ ನಿಮ್ಮ ಸ್ಥಳ ತಲುಪಿದ್ದಾರೆ. ಕೆಲಸ ಪ್ರಾರಂಭವಾಗಿದೆ.`,
      service_completed: (garage) => `${garage} ನಿಂದ ಸೇವೆ ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಂಡಿದೆ.`
    },

    // Status Page - Response to "Where is my mechanic?"
    mechanicStatus: {
      booking_confirmed: (garage) => `${garage} ನೊಂದಿಗೆ ಬುಕಿಂಗ್ ಖಚಿತವಾಗಿದೆ. ಮೆಕ್ಯಾನಿಕ್ ಶೀಘ್ರದಲ್ಲೇ ಹೊರಡಲಿದ್ದಾರೆ.`,
      worker_on_way: (garage) => `${garage} ನಿಂದ ನಿಮ್ಮ ಮೆಕ್ಯಾನಿಕ್ ದಾರಿಯಲ್ಲಿದ್ದಾರೆ.`,
      service_started: (garage) => `ಮೆಕ್ಯಾನಿಕ್ ನಿಮ್ಮ ಸ್ಥಳದಲ್ಲಿದ್ದಾರೆ ಮತ್ತು ದುರಸ್ತಿ ಕೆಲಸ ನಡೆಯುತ್ತಿದೆ.`,
      service_completed: (garage) => `${garage} ನಿಂದ ಸೇವೆ ಈಗಾಗಲೇ ಪೂರ್ಣಗೊಂಡಿದೆ.`
    },

    // Status Page - Payment flow
    askPayment: "ಸೇವೆ ಪೂರ್ಣಗೊಂಡಿದೆ. ನೀವು ಈಗ ಪಾವತಿಸಲು ಬಯಸುವಿರಾ? ಯುಪಿಐ, ಕಾರ್ಡ್, ಅಥವಾ ವಾಲೆಟ್ ಎಂದು ಹೇಳಿ.",
    payingWith: (method) => `${method.toUpperCase()} ಮೂಲಕ ಪಾವತಿ ಪ್ರಕ್ರಿಯೆ ನಡೆಯುತ್ತಿದೆ...`,
    paymentSuccess: "ಪಾವತಿ ಯಶಸ್ವಿಯಾಗಿದೆ! Revive on Road ಆಯ್ಕೆ ಮಾಡಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು.",
    unrecognized: "ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಪುನರಾವರ್ತಿಸಿ."
  }
};

/**
 * Helper to fetch localized string/function safely
 */
window.t = function (key, ...args) {
  const currentLang = (window.Voice && window.Voice.getLang()) || localStorage.getItem('revive_voice_lang') || 'en-IN';
  const langDict = window.I18N[currentLang] || window.I18N['en-IN'];

  // Handle nested keys like "statusUpdates.worker_on_way"
  const keys = key.split('.');
  let val = langDict;
  for (const k of keys) {
    if (val && val[k] !== undefined) {
      val = val[k];
    } else {
      // Fallback to English
      let fallback = window.I18N['en-IN'];
      for (const fk of keys) {
        if (fallback && fallback[fk] !== undefined) fallback = fallback[fk];
        else fallback = null;
      }
      val = fallback;
      break;
    }
  }

  if (typeof val === 'function') {
    return val(...args);
  }
  return val || key;
};
