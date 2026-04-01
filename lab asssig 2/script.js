/**
 * ASYNC WEATHER TRACKER - JAVASCRIPT
 * 
 * This application demonstrates asynchronous JavaScript patterns:
 * - async/await for cleaner promise handling
 * - Try/catch for error management
 * - Event loop visualization with console logs
 * - Local Storage for data persistence
 * 
 * No external libraries used - pure vanilla JavaScript
 */

// ============================================
// STEP 1: DOM ELEMENT REFERENCES
// ============================================
// Storing references to DOM elements for easy access throughout the app

const domElements = {
    // Input and Button
    cityInput: document.getElementById('cityInput'),
    searchBtn: document.getElementById('searchBtn'),

    // Display Areas
    weatherDisplay: document.getElementById('weatherDisplay'),
    cityName: document.getElementById('cityName'),
    temperature: document.getElementById('temperature'),
    weatherCondition: document.getElementById('weatherCondition'),
    humidity: document.getElementById('humidity'),

    // Messages
    errorMessage: document.getElementById('errorMessage'),
    successMessage: document.getElementById('successMessage'),

    // History
    historyList: document.getElementById('historyList'),

    // Console Output
    consoleOutput: document.getElementById('consoleOutput')
};

// ============================================
// STEP 2: CONFIGURATION & CONSTANTS
// ============================================
// All constant values in one place for easy modification

const CONFIG = {
    // Local Storage key for saving search history
    storageKey: 'weatherTrackerHistory',

    // Maximum number of searches to keep in history
    maxHistoryItems: 10,

    // Auto-hide notification timings (in milliseconds)
    errorMessageDuration: 5000,
    successMessageDuration: 3000,

    // API Endpoints
    apis: {
        geocoding: 'https://geocoding-api.open-meteo.com/v1/search',
        weather: 'https://api.open-meteo.com/v1/forecast'
    }
};

// Weather code to condition mapping
// Source: WMO Weather interpretation codes
const weatherCodes = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Foggy",
    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Heavy Drizzle",
    61: "Slight Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    71: "Slight Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",
    77: "Snow Grains",
    80: "Slight Rain Showers",
    81: "Moderate Rain Showers",
    82: "Violent Rain Showers",
    85: "Slight Snow Showers",
    86: "Heavy Snow Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Thunderstorm with Hail"
};

// ============================================
// STEP 3: LOGGING SYSTEM
// ============================================
// Custom logger that shows console logs both in browser console & on page

const logger = {
    // Stores all logs for display
    logs: [],

    /**
     * Log message to console and page
     * @param {string} message - The message to log
     * @param {string} type - Type of message: 'info', 'warn', 'error'
     */
    log(message, type = 'info') {
        console.log(`[${type.toUpperCase()}] ${message}`);
        this.logs.push({ message, type });
        this.updateDisplay();
    },

    /**
     * Update the console output display on the page
     */
    updateDisplay() {
        const htmlContent = this.logs
            .map(log => {
                const className = `console-log console-${log.type}`;
                return `<div class="${className}">${this.escapeHtml(log.message)}</div>`;
            })
            .join('');

        domElements.consoleOutput.innerHTML = htmlContent;
        // Auto-scroll to bottom to show latest logs
        domElements.consoleOutput.scrollTop = domElements.consoleOutput.scrollHeight;
    },

    /**
     * Prevent HTML injection in log messages
     * @param {string} text - The text to escape
     * @returns {string} - Escaped HTML-safe text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// ============================================
// STEP 4: LOCAL STORAGE FUNCTIONS
// ============================================
// Handle saving and loading search history

const storageFunctions = {
    /**
     * Load search history from browser's Local Storage
     * This is a SYNCHRONOUS operation
     * @returns {Array} - Array of previously searched cities
     */
    loadHistory() {
        logger.log('📂 loadHistory() - Loading search history from Local Storage', 'info');

        try {
            const savedData = localStorage.getItem(CONFIG.storageKey);
            const history = savedData ? JSON.parse(savedData) : [];

            logger.log(`✓ Found ${history.length} cities in Local Storage: ${history.join(', ')}`, 'info');
            return history;

        } catch (error) {
            logger.log(`❌ Error loading history: ${error.message}`, 'error');
            return [];
        }
    },

    /**
     * Save a city to search history
     * This is a SYNCHRONOUS operation
     * @param {string} cityName - Name of the city to save
     */
    saveCity(cityName) {
        logger.log(`💾 saveCity() - Saving "${cityName}" to Local Storage`, 'info');

        try {
            let history = this.loadHistory();

            // Only add if not already in history (avoid duplicates)
            if (!history.includes(cityName)) {
                history.unshift(cityName); // Add to beginning
                history = history.slice(0, CONFIG.maxHistoryItems); // Keep only latest 10

                localStorage.setItem(CONFIG.storageKey, JSON.stringify(history));
                logger.log(`✓ City saved! Updated history: ${history.join(', ')}`, 'info');
            } else {
                logger.log(`⚠️  City already in history, skipping duplicate`, 'warn');
            }

            return history;

        } catch (error) {
            logger.log(`❌ Error saving to Local Storage: ${error.message}`, 'error');
            return [];
        }
    },

    /**
     * Display history as clickable buttons
     * This is a SYNCHRONOUS UI update
     * @param {Array} history - Array of cities
     */
    displayHistory(history) {
        logger.log(`🎨 displayHistory() - Rendering ${history.length} cities as buttons`, 'info');

        if (history.length === 0) {
            domElements.historyList.innerHTML = '<span class="history-empty">No searches yet</span>';
            return;
        }

        domElements.historyList.innerHTML = history
            .map(city => `
                <div class="history-item" onclick="uiController.searchFromHistory('${city}')">
                    ${city}
                </div>
            `)
            .join('');
    }
};

// ============================================
// STEP 5: API FUNCTIONS (ASYNC)
// ============================================
// These are ASYNCHRONOUS functions using async/await

const apiFunctions = {
    /**
     * ASYNC: Get city coordinates from city name using Geocoding API
     * @param {string} cityName - Name of the city to search
     * @returns {Promise<Object>} - Object with lat, lon, name, country
     */
    async getCityCoordinates(cityName) {
        logger.log(`🌐 getCityCoordinates() - ASYNC function called for "${cityName}"`, 'info');
        logger.log(`⏳ Waiting for Geocoding API response...`, 'info');

        try {
            // Step 1: Make the API request with CORS mode
            const url = `${CONFIG.apis.geocoding}?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
            logger.log(`📨 Fetching from: ${url}`, 'info');

            const response = await fetch(url, {
                method: 'GET',
                mode: 'cors',
                headers: {
                    'Accept': 'application/json'
                }
            });

            logger.log(`✅ API Response received (promise resolved)`, 'info');
            logger.log(`📊 Response Status: ${response.status}`, 'info');

            // Step 2: Check if response is successful
            if (!response.ok) {
                throw new Error(`API returned status ${response.status} - ${response.statusText}`);
            }

            // Step 3: Parse JSON from response
            const data = await response.json();
            logger.log(`📦 JSON parsed successfully`, 'info');

            // Step 4: Check if city was found
            if (!data.results || data.results.length === 0) {
                throw new Error(`City "${cityName}" not found in database`);
            }

            // Step 5: Extract first result
            const city = data.results[0];
            const result = {
                lat: city.latitude,
                lon: city.longitude,
                name: city.name,
                country: city.country
            };

            logger.log(`✓ City found: ${result.name}, ${result.country} (${result.lat}, ${result.lon})`, 'info');
            return result;

        } catch (error) {
            logger.log(`❌ Error in getCityCoordinates(): ${error.message}`, 'error');
            
            // Check for common fetch errors
            if (error instanceof TypeError) {
                logger.log(`⚠️  Network error detected - check internet connection and allow popups`, 'warn');
                throw new Error('Network error: Unable to reach API. Check your internet connection.');
            }
            
            throw error; // Re-throw to be caught by caller
        }
    },

    /**
     * ASYNC: Get weather data for given coordinates
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     * @returns {Promise<Object>} - Object with temperature, humidity, condition
     */
    async getWeatherData(lat, lon) {
        logger.log(`🌤️  getWeatherData() - ASYNC function called for (${lat}, ${lon})`, 'info');
        logger.log(`⏳ Waiting for Weather API response...`, 'info');

        try {
            // Step 1: Make the API request with CORS mode
            const url = `${CONFIG.apis.weather}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code&timezone=auto`;
            logger.log(`📨 Fetching from: ${url}`, 'info');

            const response = await fetch(url, {
                method: 'GET',
                mode: 'cors',
                headers: {
                    'Accept': 'application/json'
                }
            });

            logger.log(`✅ Weather API response received (promise resolved)`, 'info');
            logger.log(`📊 Response Status: ${response.status}`, 'info');

            // Step 2: Check if response is successful
            if (!response.ok) {
                throw new Error(`API returned status ${response.status} - ${response.statusText}`);
            }

            // Step 3: Parse JSON
            const data = await response.json();
            logger.log(`📦 JSON parsed successfully`, 'info');

            // Step 4: Extract weather data
            const current = data.current;
            const result = {
                temperature: current.temperature_2m,
                humidity: current.relative_humidity_2m,
                weatherCode: current.weather_code,
                condition: this.getWeatherCondition(current.weather_code)
            };

            logger.log(`✓ Weather Data: ${result.temperature}°C, ${result.humidity}% humidity, Code: ${result.weatherCode}`, 'info');
            return result;

        } catch (error) {
            logger.log(`❌ Error in getWeatherData(): ${error.message}`, 'error');
            
            // Check for common fetch errors
            if (error instanceof TypeError) {
                logger.log(`⚠️  Network error detected - check internet connection`, 'warn');
                throw new Error('Network error: Unable to reach Weather API. Check your internet connection.');
            }
            
            throw error;
        }
    },

    /**
     * Convert WMO weather code to readable condition
     * This is a SYNCHRONOUS helper function
     * @param {number} code - WMO weather code
     * @returns {string} - Human-readable weather condition
     */
    getWeatherCondition(code) {
        logger.log(`🔍 getWeatherCondition() - SYNC function converting code ${code} to description`, 'info');

        const condition = weatherCodes[code] || "Unknown Weather";
        logger.log(`✓ Code ${code} = "${condition}"`, 'info');
        return condition;
    }
};

// ============================================
// STEP 6: UI DISPLAY FUNCTIONS
// ============================================
// Update the page display with data

const uiDisplay = {
    /**
     * Show weather information on the page
     * This is a SYNCHRONOUS UI update
     */
    showWeather(weatherData, cityName) {
        logger.log(`🎨 showWeather() - SYNCHRONOUS UI update`, 'info');

        domElements.weatherDisplay.classList.add('show');
        domElements.cityName.textContent = cityName;
        domElements.temperature.textContent = `${weatherData.temperature}°C`;
        domElements.weatherCondition.textContent = weatherData.condition;
        domElements.humidity.textContent = `${weatherData.humidity}%`;

        logger.log(`✓ Weather information displayed on page`, 'info');
    },

    /**
     * Show error message to user
     */
    showError(message) {
        logger.log(`🚨 showError() - Displaying error to user: ${message}`, 'error');

        domElements.errorMessage.textContent = message;
        domElements.errorMessage.classList.add('show');
        domElements.successMessage.classList.remove('show');
        domElements.weatherDisplay.classList.remove('show');

        // Auto-hide error after timeout
        setTimeout(() => {
            domElements.errorMessage.classList.remove('show');
        }, CONFIG.errorMessageDuration);

        logger.log(`⚠️  Error message will auto-hide in ${CONFIG.errorMessageDuration}ms`, 'info');
    },

    /**
     * Show success message to user
     */
    showSuccess(message) {
        logger.log(`✅ showSuccess() - Displaying success message: ${message}`, 'info');

        domElements.successMessage.textContent = message;
        domElements.successMessage.classList.add('show');
        domElements.errorMessage.classList.remove('show');

        // Auto-hide success after timeout
        setTimeout(() => {
            domElements.successMessage.classList.remove('show');
        }, CONFIG.successMessageDuration);

        logger.log(`✓ Success message will auto-hide in ${CONFIG.successMessageDuration}ms`, 'info');
    },

    /**
     * Update button to show loading state
     */
    setButtonLoading(isLoading) {
        domElements.searchBtn.disabled = isLoading;
        domElements.searchBtn.textContent = isLoading ? 'Searching...' : 'Search';
        logger.log(`🔒 Search button ${isLoading ? 'disabled' : 'enabled'}`, 'info');
    }
};

// ============================================
// STEP 7: MAIN ASYNC SEARCH FUNCTION
// ============================================
// This is the heart of the application - orchestrates async operations

const weatherSearch = {
    /**
     * ASYNC: Main function to search for weather
     * This demonstrates the event loop and async/await pattern
     * @param {string} cityName - Name of city to search
     */
    async search(cityName) {
        logger.log('\n', 'info');
        logger.log('═══════════════════════════════════════════════', 'info');
        logger.log('🔎 WEATHER SEARCH INITIATED', 'info');
        logger.log('═══════════════════════════════════════════════', 'info');
        logger.log(`📝 Input: "${cityName}"`, 'info');

        // Validation: Check if input is empty
        if (!cityName.trim()) {
            logger.log(`⚠️  Validation failed: Empty input`, 'warn');
            this.handleError('Please enter a city name');
            return;
        }

        // Disable button and show loading state
        uiDisplay.setButtonLoading(true);

        try {
            // PHASE 1: Get city coordinates
            logger.log('\n--- PHASE 1: Get City Coordinates ---', 'info');
            const cityData = await apiFunctions.getCityCoordinates(cityName);
            logger.log(`✅ Phase 1 Complete`, 'info');

            // PHASE 2: Get weather data
            logger.log('\n--- PHASE 2: Get Weather Data ---', 'info');
            const weatherData = await apiFunctions.getWeatherData(cityData.lat, cityData.lon);
            logger.log(`✅ Phase 2 Complete`, 'info');

            // PHASE 3: Display results and save to history
            logger.log('\n--- PHASE 3: Update UI and Save History ---', 'info');
            const displayName = `${cityData.name}, ${cityData.country}`;
            uiDisplay.showWeather(weatherData, displayName);
            storageFunctions.saveCity(cityData.name);
            storageFunctions.displayHistory(storageFunctions.loadHistory());
            uiDisplay.showSuccess(`✓ Weather loaded for ${cityData.name}!`);
            logger.log(`✅ Phase 3 Complete`, 'info');

            logger.log('\n═════════════════════════════════════════════', 'info');
            logger.log('✅ ALL ASYNC OPERATIONS COMPLETED SUCCESSFULLY', 'info');
            logger.log('═════════════════════════════════════════════\n', 'info');

        } catch (error) {
            // Handle any errors that occur during async operations
            logger.log('\n═════════════════════════════════════════════', 'error');
            logger.log('❌ ASYNC OPERATION FAILED WITH ERROR', 'error');
            logger.log('═════════════════════════════════════════════\n', 'error');
            this.handleError(error);

        } finally {
            // Always run this - reset button state
            logger.log('🔓 Finally block executing - cleaning up...', 'info');
            uiDisplay.setButtonLoading(false);
            domElements.cityInput.value = '';
            domElements.cityInput.focus();
            logger.log('✓ Button reset, input cleared, ready for next search', 'info');
        }
    },

    /**
     * Handle errors with user-friendly messages
     */
    handleError(error) {
        let userMessage = 'Unable to fetch weather data. ';

        if (error.message && error.message.includes('not found')) {
            userMessage = '❌ City not found. Please check the spelling and try again.';
        } else if (error.message && error.message.includes('Network error')) {
            userMessage = '❌ Network connection failed. Please check your internet connection and try again.';
        } else if (error.message && error.message.includes('Unable to reach')) {
            userMessage = '❌ Cannot reach weather API. Check internet connection and try again.';
        } else if (error.message && error.message.includes('API returned status')) {
            userMessage = '❌ Weather service temporarily unavailable. Please try again later.';
        } else if (error instanceof TypeError) {
            userMessage = '❌ Network error. Please ensure you have an active internet connection.';
        } else {
            userMessage += (error.message || 'Unknown error occurred.');
        }

        logger.log(`❌ Error Details: ${error.message || error}`, 'error');
        uiDisplay.showError(userMessage);
    }
};

// ============================================
// STEP 8: USER INTERFACE CONTROLLER
// ============================================
// Handle user interactions and events

const uiController = {
    /**
     * Handle search button click or Enter key
     */
    performSearch() {
        const cityName = domElements.cityInput.value.trim();
        logger.log('\n🖱️  === USER CLICKED SEARCH BUTTON ===', 'info');
        weatherSearch.search(cityName);
    },

    /**
     * Handle clicking a previous search from history
     */
    searchFromHistory(cityName) {
        logger.log('\n🔙 === USER CLICKED HISTORY ITEM ===', 'info');
        logger.log(`📍 Selected from history: "${cityName}"`, 'info');
        domElements.cityInput.value = cityName;
        weatherSearch.search(cityName);
    }
};

// ============================================
// STEP 9: EVENT LISTENERS
// ============================================
// Set up user interaction handlers

// Search button click
domElements.searchBtn.addEventListener('click', () => {
    console.log('🖱️  Search button clicked');
    uiController.performSearch();
});

// Enter key in input field
domElements.cityInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        console.log('⌨️  Enter key pressed');
        uiController.performSearch();
    }
});

// Focus on input when page loads
domElements.cityInput.addEventListener('focus', () => {
    domElements.errorMessage.classList.remove('show');
});

// ============================================
// STEP 10: INITIALIZATION
// ============================================
// Run when page loads

console.log('═══════════════════════════════════════════════');
console.log('⏳ PAGE LOADING - SYNCHRONOUS STAGE');
console.log('═══════════════════════════════════════════════\n');
console.log('💡 IMPORTANT: If "failed to fetch" error occurs:');
console.log('   1. Make sure you have an active internet connection');
console.log('   2. Run the app using a local server (not file:// protocol)');
console.log('   3. Recommended: Use "Live Server" VS Code extension');
console.log('   4. Or use: python -m http.server 8000');
console.log('═══════════════════════════════════════════════\n');

function initializeApp() {
    logger.log('🚀 Initializing Weather Tracker Application...', 'info');
    logger.log('📂 Loading search history from Local Storage...', 'info');

    const history = storageFunctions.loadHistory();
    storageFunctions.displayHistory(history);

    logger.log('✓ App initialization complete!', 'info');
    logger.log('✅ Page ready - waiting for user input...', 'info');
    logger.log('💡 Tip: Open browser DevTools console to see detailed execution logs\n', 'info');

    console.log('✅ PAGE LOAD COMPLETE - App ready for user interaction\n');
}

// Run initialization when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    // DOM already loaded (script tag at end of body)
    initializeApp();
}
