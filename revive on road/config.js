/**
 * Revive onRoad - Global Configuration (config.js)
 */

window.REVIVE_CONFIG = {
  // If null or empty string, IntentParser uses 100% client-side rule-based parsing.
  // To enable optional LLM parsing for complex queries:
  // 1. Run: node proxy-server.js
  // 2. Set LLM_ENDPOINT to "http://localhost:3001/api/parse-intent"
  LLM_ENDPOINT: null,

  // App version
  VERSION: "1.0.0"
};
