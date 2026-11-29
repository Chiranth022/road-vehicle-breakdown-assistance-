/**
 * Revive onRoad - Intent Parser (intent.js)
 * Converts natural speech (English, Hindi, Kannada, Hinglish) into structured booking data:
 * {
 *   service: string | null,
 *   brand: string | null,
 *   model: string | null,
 *   vehicleNumber: string | null,
 *   fuel: string | null,
 *   garagePreference: string | null,
 *   bookingType: string | null,
 *   confirm: boolean | null
 * }
 */

(function () {
  // Exact services present on reviveservice.html
  const VALID_SERVICES = [
    "Battery Jumpstart",
    "Car Repair Service",
    "Tyre Puncture Repair",
    "Key Lockout Service",
    "Towing Service",
    "Fuel Service",
    "Vehicle Custody",
    "Book Service",
    "PMS",
    "Vehicle Repair",
    "Accessory Fitment",
    "Engine Decarbonization",
    "ECU Repair",
    "AC Repair Service",
    "Auto Electrical Service",
    "Body Repair Service",
    "Vehicle Detailing",
    "Vehicle Washing and Cleaning Service",
    "Vehicle Inspection",
    "Alloy Wheel Repair Service",
    "CNG Conversion Service",
    "Key Making Service",
    "OBD Scan"
  ];

  // Exact priority-ordered service keyword rules
  // More specific services checked before generic ones
  const SERVICE_PATTERNS = [
    {
      service: "Battery Jumpstart",
      match: (t) => {
        return /battery|बैटरी|ಬ್ಯಾಟರಿ/i.test(t) ||
               /jumpstart|jump\s*start|जंप\s*स्टार्ट|ಜಂಪ್\s*ಸ್ಟಾರ್ಟ್/i.test(t);
      }
    },
    {
      service: "Tyre Puncture Repair",
      match: (t) => {
        return /puncture|pancher|panchar|flat\s*t[yi]re|stepney|spare\s*t[yi]re|पंचर|पंक्चर|टायर|ಪಂಕ್ಚರ್|ಟೈರ್|ಸ್ಟೆಪ್ನಿ/i.test(t);
      }
    },
    {
      service: "Fuel Service",
      match: (t) => {
        // Needs fuel or out of petrol/diesel
        if (/petrol\s*(khatam|delivery|chahiye|empty|out|beku)|diesel\s*(khatam|delivery|chahiye|empty|out|beku)/i.test(t)) return true;
        if (/पेट्रोल\s*(खत्म|चाहिए|डिलीवरी)|डीजल\s*(खत्म|चाहिए|डिलीवरी)/i.test(t)) return true;
        if (/ಪೆಟ್ರೋಲ್\s*(ಖಾಲಿ|ಬೇಕು|ಡೆಲಿವರಿ)|ಡೀಸೆಲ್\s*(ಖಾಲಿ|ಬೇಕು|ಡೆಲಿವರಿ)/i.test(t)) return true;
        if (/empty\s*tank|out\s*of\s*(fuel|petrol|diesel|gas)|fuel\s*(support|delivery|empty)/i.test(t)) return true;
        return false;
      }
    },
    {
      service: "Key Lockout Service",
      match: (t) => {
        return /lockout|locked\s*out|keys?\s*(in|inside)\s*car|locked\s*keys?|lock\s*open/i.test(t) ||
               /चाबी\s*अंदर|गाड़ी\s*लॉक|लॉक\s*खुलवाना|ताला/i.test(t) ||
               /ಕೀ\s*ಒಳಗೆ|ಕಾರು\s*ಲಾಕ್|ಕೀಲಿ/i.test(t);
      }
    },
    {
      service: "Key Making Service",
      match: (t) => {
        return /key\s*maker|lost\s*(my\s*)?keys?|duplicate\s*key|spare\s*key|make\s*key/i.test(t) ||
               /चाबी\s*(खो|बनाना|डुप्लीकेट)/i.test(t) ||
               /ಕೀ\s*(ಕಳೆದು|ಮಾಡಿಸ)/i.test(t);
      }
    },
    {
      service: "Towing Service",
      match: (t) => {
        // Standalone towing / tow truck / crane
        // Ensure "टो" is NOT part of "टोयोटा" (Toyota)
        if (/towing|tow\s*truck|crane|pull\s*car|ಟೋಯಿಂಗ್|ಟೋ\s*ಟ್ರಕ್/i.test(t)) return true;
        if (/टोइंग|टो\s*ट्रक|क्रेन/i.test(t)) return true;
        if (/(^|[^\u0900-\u097F])टो\s*(चाहिए|करो|गाड़ी)/i.test(t)) return true;
        return false;
      }
    },
    {
      service: "AC Repair Service",
      match: (t) => {
        return /\bac\b|air\s*conditioner|एसी|ಎಸಿ/i.test(t) && /repair|cooling|working|काम|ಕೆಲಸ/i.test(t);
      }
    },
    {
      service: "Vehicle Washing and Cleaning Service",
      match: (t) => {
        return /car\s*wash|washing|doorstep\s*wash|कार\s*धोना|धुलाई|ವಾಷಿಂಗ್|ತೊಳೆಯುವುದು/i.test(t);
      }
    },
    {
      service: "PMS",
      match: (t) => {
        return /\bpms\b|periodic\s*maintenance|general\s*service|full\s*service|सर्विसिंग|ನಿರ್ವಹಣೆ/i.test(t);
      }
    },
    {
      service: "CNG Conversion Service",
      match: (t) => {
        return /cng\s*(kit|conversion|fitment)|सीएनजी\s*(किट|लगाना)|ಸಿಎನ್‌ಜಿ\s*ಕಿಟ್/i.test(t);
      }
    },
    {
      service: "Body Repair Service",
      match: (t) => {
        return /dent|denting|scratch|bumper\s*damage|body\s*repair|डेंटिंग|ಡೆಂಟ್/i.test(t);
      }
    },
    {
      service: "Vehicle Detailing",
      match: (t) => {
        return /detailing|car\s*polish|interior\s*clean|ceramic\s*coating|डिटेलिंग|ಡಿಟೇಲಿಂಗ್/i.test(t);
      }
    },
    {
      service: "Vehicle Custody",
      match: (t) => {
        return /custody|vehicle\s*custody|safe\s*keeping|store\s*car|कस्टडी/i.test(t);
      }
    },
    {
      service: "Car Repair Service",
      match: (t) => {
        return /minor\s*repair|car\s*repair|breakdown|mechanic|not\s*starting|won't\s*start/i.test(t) ||
               /गाड़ी\s*खराब|मैकेनिक|कार\s*रिपेयर|रिपेयर|स्टार्ट\s*नहीं/i.test(t) ||
               /ಕಾರು\s*ಕೆಟ್ಟು|ಬ್ರೇಕ್‌ಡೌನ್|ಮೆಕ್ಯಾನಿಕ್|ಸ್ಟಾರ್ಟ್\s*ಆಗ್ತಿಲ್ಲ/i.test(t);
      }
    }
  ];

  // Popular Indian Brands & Models (Model -> Brand mapping)
  const MODEL_BRAND_MAP = {
    // Maruti Suzuki
    swift: "Maruti Suzuki",
    dzire: "Maruti Suzuki",
    baleno: "Maruti Suzuki",
    brezza: "Maruti Suzuki",
    ertiga: "Maruti Suzuki",
    wagonr: "Maruti Suzuki",
    alto: "Maruti Suzuki",
    celerio: "Maruti Suzuki",
    ignis: "Maruti Suzuki",
    fronx: "Maruti Suzuki",
    jimny: "Maruti Suzuki",
    ritz: "Maruti Suzuki",
    zen: "Maruti Suzuki",
    omni: "Maruti Suzuki",
    eeco: "Maruti Suzuki",
    "grand vitara": "Maruti Suzuki",
    spresso: "Maruti Suzuki",

    // Hyundai
    creta: "Hyundai",
    i20: "Hyundai",
    i10: "Hyundai",
    "grand i10": "Hyundai",
    venue: "Hyundai",
    verna: "Hyundai",
    tucson: "Hyundai",
    aura: "Hyundai",
    exter: "Hyundai",
    santro: "Hyundai",
    alcazar: "Hyundai",

    // Tata
    nexon: "Tata",
    punch: "Tata",
    harrier: "Tata",
    safari: "Tata",
    tiago: "Tata",
    tigor: "Tata",
    altroz: "Tata",
    curvv: "Tata",
    indica: "Tata",
    indigo: "Tata",
    nano: "Tata",

    // Mahindra
    thar: "Mahindra",
    scorpio: "Mahindra",
    "scorpio n": "Mahindra",
    xuv700: "Mahindra",
    xuv300: "Mahindra",
    xuv3xo: "Mahindra",
    bolero: "Mahindra",
    xuv400: "Mahindra",

    // Toyota
    innova: "Toyota",
    "innova crysta": "Toyota",
    "innova hycross": "Toyota",
    fortuner: "Toyota",
    glanza: "Toyota",
    hyryder: "Toyota",
    etios: "Toyota",
    camry: "Toyota",
    corolla: "Toyota",

    // Honda
    city: "Honda",
    amaze: "Honda",
    elevate: "Honda",
    civic: "Honda",
    jazz: "Honda",
    brio: "Honda",

    // Kia
    seltos: "Kia",
    sonet: "Kia",
    carens: "Kia",
    carnival: "Kia",

    // Volkswagen & Skoda
    polo: "Volkswagen",
    vento: "Volkswagen",
    taigun: "Volkswagen",
    virtus: "Volkswagen",
    kushaq: "Skoda",
    slavia: "Skoda",
    rapid: "Skoda",
    octavia: "Skoda",

    // Two-wheelers
    splendor: "Hero",
    activa: "Honda",
    pulsar: "Bajaj",
    jupiter: "TVS",
    bullet: "Royal Enfield",
    classic: "Royal Enfield",
    hunter: "Royal Enfield"
  };

  const BRANDS = [
    "Maruti Suzuki", "Maruti", "Suzuki", "Hyundai", "Tata", "Mahindra", "Toyota", "Honda",
    "Kia", "Volkswagen", "Skoda", "Renault", "Nissan", "Ford", "MG", "BMW", "Audi",
    "Mercedes", "Hero", "Bajaj", "TVS", "Royal Enfield", "Yamaha"
  ];

  // Number words -> digits
  const WORD_TO_DIGIT = {
    // English
    zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5',
    six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
    eleven: '11', twelve: '12', thirteen: '13', fourteen: '14', fifteen: '15',
    sixteen: '16', seventeen: '17', eighteen: '18', nineteen: '19',
    twenty: '20', thirty: '30', forty: '40', fifty: '50', sixty: '60',
    seventy: '70', eighty: '80', ninety: '90',

    // Hindi (Devanagari)
    'शून्य': '0', 'एक': '1', 'दो': '2', 'तीन': '3', 'चार': '4',
    'पांच': '5', 'पाँच': '5', 'छह': '6', 'सात': '7', 'आठ': '8', 'नौ': '9',
    'दस': '10', 'ग्यारह': '11', 'बारह': '12', 'तेरह': '13', 'चौदह': '14',
    'पंद्रह': '15', 'सोलह': '16', 'सत्रह': '17', 'अठारह': '18', 'उन्नीस': '19',
    'बीस': '20', 'तीस': '30', 'चौंतीस': '34', 'चालीस': '40', 'पचास': '50',
    'साठ': '60', 'सत्तर': '70', 'अस्सी': '80', 'नब्बे': '90', 'निन्यानवे': '99',

    // Kannada (Kannada script numerals & words)
    '೦': '0', '೧': '1', '೨': '2', '೩': '3', '೪': '4',
    '೫': '5', '೬': '6', '೭': '7', '೮': '8', '೯': '9',
    'ಸೊನ್ನೆ': '0', 'ಒಂದು': '1', 'ಎರಡು': '2', 'ಮೂರು': '3', 'ನಾಲ್ಕು': '4',
    'ಐದು': '5', 'ಆರು': '6', 'ಏಳು': '7', 'ಎಂಟು': '8', 'ಒಂಬತ್ತು': '9',
    'ಹತ್ತು': '10', 'ಹನ್ನೊಂದು': '11', 'ಹನ್ನೆರಡು': '12', 'ಹದಿಮೂರು': '13',
    'ಇಪ್ಪತ್ತು': '20', 'ಮೂವತ್ತು': '30', 'ನಲವತ್ತು': '40', 'ಐವತ್ತು': '50'
  };

  // Indian RTO state code phonetic aliases
  const STATE_PHONETICS = {
    'के ए': 'KA', 'केए': 'KA', 'ಕೆ ಎ': 'KA', 'ಕೆಎ': 'KA', 'ka': 'KA',
    'डी एल': 'DL', 'डीएल': 'DL', 'ಡಿ ಎಲ್': 'DL', 'dl': 'DL',
    'एम एच': 'MH', 'एमएच': 'MH', 'ಎಂ ಎಚ್': 'MH', 'mh': 'MH',
    'टी एन': 'TN', 'टीएन': 'TN', 'ಟಿ ಎನ್': 'TN', 'tn': 'TN',
    'एच आर': 'HR', 'एचआर': 'HR', 'hr': 'HR',
    'यू पी': 'UP', 'यूपी': 'UP', 'up': 'UP',
    'ए पी': 'AP', 'एपी': 'AP', 'ap': 'AP',
    'टी एस': 'TS', 'टीएस': 'TS', 'ts': 'TS',
    'के एल': 'KL', 'केएल': 'KL', 'kl': 'KL',
    'जी जे': 'GJ', 'जीजे': 'GJ', 'gj': 'GJ',
    'आर जे': 'RJ', 'आरजे': 'RJ', 'rj': 'RJ',
    'डब्ल्यू बी': 'WB', 'wb': 'WB',
    'एम पी': 'MP', 'एमपी': 'MP', 'mp': 'MP'
  };

  // Common Hindi / Kannada letter words -> English letters
  const LETTER_MAP = {
    'एबी': 'AB', 'ए बी': 'AB', 'ಎಬಿ': 'AB', 'ಎ ಬಿ': 'AB',
    'सीडी': 'CD', 'सी डी': 'CD', 'ಸಿಡಿ': 'CD', 'ಸಿ ಡಿ': 'CD',
    'एमई': 'ME', 'एम ई': 'ME', 'ಎಂಇ': 'ME', 'ಎಂ ಈ': 'ME',
    'एक्सवाई': 'XY', 'एक्स वाई': 'XY', 'ಎಕ್ಸ್‌ವೈ': 'XY',
    'एमएन': 'MN', 'एम एन': 'MN', 'ಎಂಎನ್': 'MN'
  };

  /**
   * Normalise spoken vehicle number string into standard Indian license plate format.
   * e.g. "KA zero nine AB twelve thirty four" -> "KA09AB1234"
   * e.g. "केए शून्य नौ एबी बारह चौंतीस" -> "KA09AB1234"
   * e.g. "ಕೆಎ ೦೯ ಎಬಿ ೧೨೩೪" -> "KA09AB1234"
   */
  function parseVehicleNumber(rawText) {
    if (!rawText) return null;

    let text = rawText;

    // 1. Replace phonetic state codes
    for (const [phonetic, code] of Object.entries(STATE_PHONETICS)) {
      text = text.split(phonetic).join(` ${code} `);
    }

    // 2. Replace phonetic series letters (AB, CD, ME, XY, MN)
    for (const [phLetter, engLetter] of Object.entries(LETTER_MAP)) {
      text = text.split(phLetter).join(` ${engLetter} `);
    }

    // 3. Replace number words with digits (longest words first)
    const numKeys = Object.keys(WORD_TO_DIGIT).sort((a, b) => b.length - a.length);
    for (const word of numKeys) {
      text = text.split(word).join(` ${WORD_TO_DIGIT[word]} `);
    }

    // 4. Tokenize
    const cleaned = text.replace(/[^a-zA-Z0-9\s]/g, ' ').toUpperCase();
    const tokens = cleaned.split(/\s+/).filter(Boolean);

    const validStates = ["KA", "DL", "MH", "TN", "HR", "UP", "AP", "TS", "KL", "GJ", "RJ", "WB", "MP", "PB", "BR", "OD", "CH", "GA", "JK", "JH", "UK", "TR"];

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];

      // Direct continuous match like "KA01AB1234"
      const directMatch = token.match(/^([A-Z]{2})([0-9]{1,2})([A-Z]{1,3})([0-9]{1,4})$/);
      if (directMatch && validStates.includes(directMatch[1])) {
        const district = directMatch[2].padStart(2, '0');
        const num = directMatch[4].padStart(4, '0');
        return `${directMatch[1]}${district}${directMatch[3]}${num}`;
      }

      // Check if token is state code
      if (validStates.includes(token)) {
        // Collect following tokens up to 4 segments
        const state = token;
        let district = null;
        let series = null;
        let numParts = [];

        let cursor = i + 1;

        // Next should be district (1-2 digits)
        if (cursor < tokens.length && /^[0-9]{1,2}$/.test(tokens[cursor])) {
          district = tokens[cursor].padStart(2, '0');
          cursor++;
        }

        // Next should be series letters (1-3 letters)
        if (cursor < tokens.length && /^[A-Z]{1,3}$/.test(tokens[cursor])) {
          series = tokens[cursor];
          cursor++;
        }

        // Collect remaining digit tokens for number (e.g. ["12", "34"] -> "1234")
        while (cursor < tokens.length && /^[0-9]+$/.test(tokens[cursor]) && numParts.join('').length < 4) {
          numParts.push(tokens[cursor]);
          cursor++;
        }

        if (district && series && numParts.length > 0) {
          const num = numParts.join('').padStart(4, '0');
          return `${state}${district}${series}${num}`;
        }
      }
    }

    // Generic fallback regex
    const noSpaces = cleaned.replace(/\s+/g, '');
    const genericMatch = noSpaces.match(/([A-Z]{2})([0-9]{1,2})([A-Z]{1,3})([0-9]{1,4})/);
    if (genericMatch && validStates.includes(genericMatch[1])) {
      const district = genericMatch[2].padStart(2, '0');
      const num = genericMatch[4].padStart(4, '0');
      return `${genericMatch[1]}${district}${genericMatch[3]}${num}`;
    }

    return null;
  }

  /**
   * Normalise fuel type to "Petrol" | "Diesel" | "Electric" | "CNG" | null
   */
  function parseFuel(text) {
    if (!text) return null;

    // Electric
    if (/electric|\bev\b|battery\s*car|इलेक्ट्रिक|ईवी|ಎಲೆಕ್ಟ್ರಿಕ್|ಇವಿ|ವಿದ್ಯುತ್/i.test(text)) {
      return "Electric";
    }
    // CNG
    if (/\bcng\b|सीएनजी|सी\s*एन\s*जी|ಸಿಎನ್‌ಜಿ/i.test(text)) {
      return "CNG";
    }
    // Diesel
    if (/diesel|डीजल|ಡೀಸೆಲ್/i.test(text)) {
      return "Diesel";
    }
    // Petrol (matches English, Devanagari पेट्रोल, Kannada ಪೆಟ್ರೋಲ್)
    if (/petrol|gasoline|पेट्रोल|ಪೆಟ್ರೋಲ್/i.test(text)) {
      return "Petrol";
    }

    return null;
  }

  /**
   * Extract Brand and Model
   */
  function parseVehicleBrandModel(text) {
    if (!text) return { brand: null, model: null };
    const lower = text.toLowerCase();

    let detectedModel = null;
    let detectedBrand = null;

    // Check models first (longest names first)
    const models = Object.keys(MODEL_BRAND_MAP).sort((a, b) => b.length - a.length);
    for (const model of models) {
      const regex = new RegExp(`\\b${model}\\b`, 'i');
      if (regex.test(lower)) {
        detectedModel = model.charAt(0).toUpperCase() + model.slice(1);
        detectedBrand = MODEL_BRAND_MAP[model];
        break;
      }
    }

    // If model not found or brand still null, check explicit brands
    if (!detectedBrand) {
      for (const brand of BRANDS) {
        const regex = new RegExp(`\\b${brand}\\b`, 'i');
        if (regex.test(text)) {
          detectedBrand = brand;
          break;
        }
      }
    }

    // Transliterated Hindi/Kannada brand/model names
    if (!detectedBrand || !detectedModel) {
      if (lower.includes("स्विफ्ट") || lower.includes("ಸ್ವಿಫ್ಟ್")) {
        detectedModel = "Swift";
        detectedBrand = "Maruti Suzuki";
      } else if (lower.includes("क्रेटा") || lower.includes("ಕ್ರೆಟಾ")) {
        detectedModel = "Creta";
        detectedBrand = "Hyundai";
      } else if (lower.includes("नेक्सन") || lower.includes("ನೆಕ್ಸನ್")) {
        detectedModel = "Nexon";
        detectedBrand = "Tata";
      } else if (lower.includes("इनोवा") || lower.includes("ಇನ್ನೋವಾ")) {
        detectedModel = "Innova";
        detectedBrand = "Toyota";
      } else if (lower.includes("सिटी") || lower.includes("ಸಿಟಿ")) {
        detectedModel = "City";
        detectedBrand = "Honda";
      } else if (lower.includes("महिंद्रा") || lower.includes("ಮಹೀಂದ್ರಾ")) {
        detectedBrand = "Mahindra";
      } else if (lower.includes("टाटा") || lower.includes("ಟಾಟಾ")) {
        detectedBrand = "Tata";
      } else if (lower.includes("ह्युंडई") || lower.includes("ಹ್ಯುಂಡೈ")) {
        detectedBrand = "Hyundai";
      } else if (lower.includes("टोयोटा") || lower.includes("ಟೊಯೋಟಾ")) {
        detectedBrand = "Toyota";
      }
    }

    return { brand: detectedBrand, model: detectedModel };
  }

  /**
   * Extract Service matching exact buttons on reviveservice.html
   */
  function parseService(text) {
    if (!text) return null;

    for (const pattern of SERVICE_PATTERNS) {
      if (pattern.match(text)) {
        return pattern.service;
      }
    }

    return null;
  }

  /**
   * Extract Garage Preference ("nearest", "cheapest", or garage name)
   */
  function parseGaragePreference(text) {
    if (!text) return null;
    const lower = text.toLowerCase();

    if (/nearest|closest|near\s*by|close\s*by|paas\s*wala|pass\s*wala|hathira|sabse\s*pass|ಹತ್ತಿರದ/i.test(lower)) {
      return "nearest";
    }
    if (/cheapest|lowest\s*cost|low\s*cost|sasta|kam\s*rate|kam\s*kharcha|ಕಡಿಮೆ\s*ಬೆಲೆ|सस्ता/i.test(lower)) {
      return "cheapest";
    }
    if (lower.includes("speed garage") || lower.includes("स्पीड गैरेज") || lower.includes("ಸ್ಪೀಡ್ ಗ್ಯಾರೇಜ್")) {
      return "Speed Garage";
    }
    if (lower.includes("go mechanic") || lower.includes("गो मैकेनिक")) {
      return "Go Mechanic";
    }
    if (lower.includes("tippu") || lower.includes("टिप्पु") || lower.includes("ಟಿಪ್ಪು")) {
      return "Tippu's Garage";
    }

    return null;
  }

  /**
   * Extract Booking Type ("Quick Service Booking" | "Schedule a Service" | null)
   */
  function parseBookingType(text) {
    if (!text) return null;

    if (/quick\s*service|quick|immediate|urgent|emergency|jaldi|turant|fast|ತುರ್ತು|ಬೇಗ|जल्दी|तुरंत/i.test(text)) {
      return "Quick Service Booking";
    }
    if (/schedule|later|tomorrow|kal|baad\s*me|afternoon|morning|ಪ್ಲಾನ್|ನಾಳೆ|ನಂತರ|बाद\s*में|कल/i.test(text)) {
      return "Schedule a Service";
    }

    return null;
  }

  /**
   * Extract Confirmation boolean (true | false | null)
   */
  function parseConfirm(text) {
    if (!text) return null;
    const lower = text.toLowerCase().trim();

    // Affirmative confirmation: "confirm", "yes", "haan", "theek hai", "houdu", "sari", "pakka"
    if (/(^|\s)(confirm|yes|proceed|ok|okay|book\s*it|sure|haan|ha|theek\s*hai|sahi\s*hai|pakka|bilkul|houdu|haudu|sari|maadi|ಖಚಿತಪಡಿಸಿ|ಹೌದು|ಸರಿ|हाँ|हां|ठीक\s*है|कन्फर्म)(\s|$)/i.test(lower)) {
      return true;
    }

    // Direct negative command only at start/end or explicit cancellation
    if (/^(cancel|no|stop|don't|nahin|nahi|ruk\s*jao|mat\s*karo|beda|illa|ಬೇಡ|ಇಲ್ಲ|ನಿಲ್ಲಿಸಿ|नहीं|रुक\s*जाओ|कैंसल)\b/i.test(lower) ||
        /\b(cancel\s*booking|don't\s*book|mat\s*karo|कैंसल\s*करो)\b/i.test(lower)) {
      return false;
    }

    return null;
  }

  /**
   * Layer (a): Fast Rule-based parser
   */
  function parseRulesOnly(text) {
    if (!text || typeof text !== 'string') {
      return {
        service: null,
        brand: null,
        model: null,
        vehicleNumber: null,
        fuel: null,
        garagePreference: null,
        bookingType: null,
        confirm: null
      };
    }

    const service = parseService(text);
    const { brand, model } = parseVehicleBrandModel(text);
    const vehicleNumber = parseVehicleNumber(text);
    const fuel = parseFuel(text);
    const garagePreference = parseGaragePreference(text);
    const bookingType = parseBookingType(text);
    const confirm = parseConfirm(text);

    return {
      service,
      brand,
      model,
      vehicleNumber,
      fuel,
      garagePreference,
      bookingType,
      confirm
    };
  }

  /**
   * Layer (b): Optional LLM Proxy parser
   */
  async function parseWithLLM(text, lang) {
    const endpoint = window.REVIVE_CONFIG && window.REVIVE_CONFIG.LLM_ENDPOINT;
    if (!endpoint) return null;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000); // 4-sec max timeout

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!res.ok) return null;

      const data = await res.json();
      if (data && data.success && data.intent) {
        return data.intent;
      }
      return null;
    } catch (err) {
      console.warn('[IntentParser] LLM call skipped/failed, using rules:', err.message);
      return null;
    }
  }

  /**
   * Main Hybrid Parser
   * @param {string} text - Spoken utterance
   * @param {string} [lang] - Optional language code ('en-IN', 'hi-IN', 'kn-IN')
   * @returns {Promise<Object>}
   */
  async function parseIntent(text, lang = 'en-IN') {
    // 1. Run fast rule-based parser first
    const ruleResult = parseRulesOnly(text);

    // 2. If LLM endpoint is enabled AND rule-based parser missed critical fields in a long sentence, try LLM
    const endpoint = window.REVIVE_CONFIG && window.REVIVE_CONFIG.LLM_ENDPOINT;
    if (endpoint && text && text.trim().length > 15 && (!ruleResult.service || !ruleResult.model)) {
      const llmResult = await parseWithLLM(text, lang);
      if (llmResult) {
        // Merge results: keep verified rule matches, fill blanks from LLM
        return {
          service: ruleResult.service || (VALID_SERVICES.includes(llmResult.service) ? llmResult.service : null),
          brand: ruleResult.brand || llmResult.brand || null,
          model: ruleResult.model || llmResult.model || null,
          vehicleNumber: ruleResult.vehicleNumber || llmResult.vehicleNumber || null,
          fuel: ruleResult.fuel || llmResult.fuel || null,
          garagePreference: ruleResult.garagePreference || llmResult.garagePreference || null,
          bookingType: ruleResult.bookingType || llmResult.bookingType || null,
          confirm: ruleResult.confirm !== null ? ruleResult.confirm : (llmResult.confirm !== undefined ? llmResult.confirm : null)
        };
      }
    }

    return ruleResult;
  }

  // Export to window
  window.IntentParser = {
    parse: parseIntent,
    parseRulesOnly: parseRulesOnly,
    VALID_SERVICES: VALID_SERVICES
  };
})();
