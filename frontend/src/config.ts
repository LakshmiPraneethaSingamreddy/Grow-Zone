// Shared runtime configuration for the frontend application.
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? ""; // Optional backend origin.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true"; // Enable local demo data.
export const API_LOOKUP_PATH = "/api/lookup"; // Location lookup API route.
export const API_SUGGEST_PATH = "/api/suggest"; // Place suggestion API route.
export const API_NATIVES_PATH = "/api/natives"; // Native plant API route.
export const API_HISTORY_PATH = "/api/history"; // Search history API route.
export const API_CHAT_PATH = "/api/chat"; // Gardening chat API route.
export const API_GARDEN_PLAN_PATH = "/api/garden-plan"; // One-shot garden planning API route.

export const DEFAULT_LOCATION_QUERY = "55401"; // Location searched on initial page load.
export const SESSION_STORAGE_KEY = "growzone-session-id"; // Browser key for the visitor session ID.
export const HISTORY_STORAGE_KEY = "growzone-history"; // Browser key for locally cached history.
export const HISTORY_LIMIT = 12; // Maximum locally retained searches.
export const RECENT_SEARCH_LIMIT = 3; // Number of recent searches shown in the search header.
export const RESULTS_SCROLL_DELAY_MS = 80; // Delay before scrolling to newly loaded results.
export const MIN_SUGGESTION_QUERY_LENGTH = 2; // Minimum characters before requesting suggestions.
export const SUGGESTION_DEBOUNCE_MS = 300; // Delay before requesting suggestions as the user types.
export const CHAT_MAX_MESSAGES = 10; // Conversation messages sent to the backend.
export const CHAT_MAX_CONTEXT_PLANTS = 24; // Visible plants sent as gardening context.
export const CHAT_MAX_MESSAGE_CHARS = 4000; // Maximum characters in one chat message.
export const CHAT_MAX_INPUT_CHARS = 8000; // Combined chat text limit enforced by the backend.

export const MOCK_LOOKUP_DELAY_MS = 700; // Simulated response delay for mock location searches.
export const MOCK_NATIVES_DELAY_MS = 1300; // Simulated response delay for mock native plants.
export const MOCK_HISTORY_DELAY_MS = 250; // Simulated response delay for mock history requests.
export const MOCK_CHAT_DELAY_MS = 500; // Simulated response delay for chat requests.
export const MOCK_PLAN_DELAY_MS = 700; // Simulated garden plan response delay.
