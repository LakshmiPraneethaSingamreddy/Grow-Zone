// Shared runtime configuration for backend API and upstream requests.
export const OPEN_METEO_GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"; // Place search endpoint.
export const ZIP_LOOKUP_API_BASE_URL = "https://api.zippopotam.us/us/"; // ZIP-code fallback endpoint.
export const HARDINESS_ZONE_API_BASE_URL = "https://phzmapi.org/"; // USDA zone lookup endpoint.
export const CLIMATE_ARCHIVE_API_URL = "https://archive-api.open-meteo.com/v1/archive"; // Historical weather endpoint.
export const FLORA_API_BASE_URL = "https://api.floraapi.com"; // Native plant data endpoint.
export const FLORA_SEARCH_PATH = "/v1/search"; // Flora species search path.
export const FLORA_SPECIES_PATH_PREFIX = "/v1/species/"; // Flora species detail path prefix.
export const API_USER_AGENT = "growzone-hackathon"; // User-Agent sent to upstream APIs.

export const DEFAULT_HTTP_TIMEOUT_MS = 8000; // Default timeout for upstream requests.
export const CLIMATE_HTTP_TIMEOUT_MS = 15000; // Timeout for historical weather requests.
export const FLORA_HTTP_TIMEOUT_MS = 20000; // Timeout for Flora API requests.
export const GEOCODING_RESULT_LIMIT = 10; // Maximum place matches requested from Open-Meteo.
export const MIN_SUGGESTION_QUERY_LENGTH = 2; // Minimum characters before searching place suggestions.
export const MAX_QUERY_LENGTH = 80; // Maximum accepted and stored location-query length.
export const HISTORY_LIMIT = 12; // Maximum number of distinct searches returned.
export const NATIVES_CACHE_DURATION_DAYS = 30; // Lifetime of cached native plant results.
export const CLIMATE_CACHE_DURATION_DAYS = 90; // Lifetime of cached climate summaries.
export const CLIMATE_CACHE_COORDINATE_DECIMALS = 2; // Precision used to key climate cache entries.
export const CLIMATE_API_COORDINATE_DECIMALS = 3; // Precision used for weather API coordinates.
export const CLIMATE_HISTORY_YEARS = 10; // Number of complete years requested for climate summaries.
export const CLIMATE_MIN_DAYS_PER_YEAR = 300; // Minimum observations for a year to count as complete.

export const FLORA_PAGE_SIZE = 8; // Number of species requested per Flora search page.
export const FLORA_SAMPLE_PAGE_THRESHOLD = 4; // Sample extra pages when results exceed this many pages.
export const FLORA_FIRST_PAGE_OFFSET = 0; // Starting offset for the initial Flora search.
export const FLORA_SAMPLE_OFFSETS = [0.3, 0.6, 0.85]; // Fractions used to sample later result pages.
export const FLORA_CANDIDATE_LIMIT = 14; // Maximum candidate species enriched with detail requests.
export const FLORA_MIN_IN_ZONE_RESULTS = 6; // Minimum in-zone plants before including no-match plants.
export const FLORA_RESULT_LIMIT = 12; // Maximum native plants returned by the API.
export const FLORA_DESCRIPTION_MAX_LENGTH = 220; // Maximum length of a plant description excerpt.
