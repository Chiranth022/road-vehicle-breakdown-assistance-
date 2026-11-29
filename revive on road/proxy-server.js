/**
 * Revive onRoad - LLM Intent Proxy Server (proxy-server.js)
 * Lightweight Node.js server using ONLY native standard libraries (zero npm packages required).
 * Keeps API keys securely in environment variables, never exposing them to the frontend.
 *
 * Usage:
 *   $env:GEMINI_API_KEY="your-key-here"  (PowerShell)
 *   node proxy-server.js
 */

const http = require('http');
const https = require('https');
const url = require('url');

const PORT = process.env.PORT || 3001;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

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

const SYSTEM_PROMPT = `You are a vehicle roadside assistance intent parser for Revive onRoad in India.
Convert user utterances in English, Hindi, Kannada, or Hinglish into a single valid JSON object.
Return ONLY raw JSON with no markdown backticks or explanation:
{
  "service": <one of ${JSON.stringify(VALID_SERVICES)} or null>,
  "brand": <string or null, e.g. "Maruti Suzuki", "Hyundai", "Tata", "Toyota", "Honda">,
  "model": <string or null, e.g. "Swift", "Creta", "Nexon", "Innova", "City">,
  "vehicleNumber": <string or null in standardized Indian format like "KA01AB1234", "MH12DE4567">,
  "fuel": <"Petrol" | "Diesel" | "Electric" | "CNG" | null>,
  "garagePreference": <"nearest" | "cheapest" | <garage name string> | null>,
  "bookingType": <"Quick Service Booking" | "Schedule a Service" | null>,
  "confirm": <true | false | null>
}
Crucial rules:
1. Return null for any field not explicitly or clearly implied in the sentence.
2. Standardize Indian vehicle numbers (e.g. "KA zero nine AB twelve thirty four" -> "KA09AB1234").
3. Map fuel strictly to: "Petrol", "Diesel", "Electric", "CNG" or null.`;

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

// Call Gemini API
function callGemini(text, apiKey) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { text: `${SYSTEM_PROMPT}\n\nParse this sentence:\n"${text}"` }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.1
      }
    });

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: `/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (parsed.candidates && parsed.candidates[0] && parsed.candidates[0].content) {
            const rawText = parsed.candidates[0].content.parts[0].text;
            const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
            resolve(JSON.parse(cleaned));
          } else {
            reject(new Error(body));
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

const server = http.createServer((req, res) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  const reqUrl = url.parse(req.url, true);

  if (req.method === 'GET' && reqUrl.pathname === '/health') {
    sendJSON(res, 200, { status: 'ok', server: 'Revive onRoad Intent Proxy' });
    return;
  }

  if (req.method === 'POST' && reqUrl.pathname === '/api/parse-intent') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const text = payload.text || '';

        if (!text) {
          sendJSON(res, 400, { error: 'Text query parameter is required' });
          return;
        }

        if (GEMINI_API_KEY) {
          const parsedIntent = await callGemini(text, GEMINI_API_KEY);
          sendJSON(res, 200, { success: true, source: 'gemini', intent: parsedIntent });
        } else {
          // If no API key configured on server, let caller know to use client rules
          sendJSON(res, 200, {
            success: false,
            message: 'No LLM API key configured in environment. Fallback to rule-based parser.',
            source: 'none'
          });
        }
      } catch (err) {
        console.error('LLM Proxy Error:', err);
        sendJSON(res, 500, { error: 'Failed to process intent via LLM', details: err.message });
      }
    });
    return;
  }

  sendJSON(res, 404, { error: 'Not Found' });
});

server.listen(PORT, () => {
  console.log(`[Revive onRoad] LLM Proxy Server running at http://localhost:${PORT}`);
  console.log(`Gemini Key configured: ${GEMINI_API_KEY ? 'YES' : 'NO (set GEMINI_API_KEY env var)'}`);
});
