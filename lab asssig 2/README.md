# Async Weather Tracker - Lab Assignment 2

## 📋 Overview
This is a Vanilla JavaScript weather application that demonstrates asynchronous programming concepts including async/await, promises, error handling, and the JavaScript event loop.

---

## ⚙️ Setup & Running the Application

### **IMPORTANT: Do NOT open the file directly!**

Opening `index.html` directly from your file system (file:// protocol) will cause **"failed to fetch" errors** due to browser CORS security restrictions.

### ✅ Correct Ways to Run:

#### **Option 1: Using VS Code Live Server (Recommended for beginners)**
1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"
4. Browser opens automatically at `http://localhost:5500`

#### **Option 2: Using Python (if you have Python installed)**
```
# Navigate to the project folder, then run:
python -m http.server 8000

# Then open: http://localhost:8000
```

#### **Option 3: Using Node.js (if you have Node installed)**
```
# Install http-server globally
npm install -g http-server

# Then run in project folder:
http-server

# Open the provided URL (usually http://localhost:8080)
```

#### **Option 4: Using any other local server**
- **PHP**: `php -S localhost:8000`
- **Ruby**: `ruby -run -ehttpd . -p8000`

---

## 🐛 Troubleshooting "Failed to Fetch" Error

### **Problem**: "Failed to fetch" appears when searching for a city

### **Solutions**:

1. **✓ Check Your Internet Connection**
   - Make sure your device is connected to the internet
   - The app uses free APIs from Open-Meteo (no API key needed)

2. **✓ Run with a Local Server (Most Important!)**
   - The app WILL NOT work if you open the file directly
   - Use one of the methods above to run it on localhost
   - Check the browser address bar - it should show `http://localhost:xxxx`, not `file:///...`

3. **✓ Check Browser Console**
   - Press `F12` or `Ctrl+Shift+I` to open Developer Tools
   - Go to "Console" tab
   - Look for detailed error messages that explain the exact problem
   - The app logs all API calls for debugging

4. **✓ Check Firewall/Network**
   - Some corporate networks or WiFi may block API requests
   - Try using a different network if available
   - If behind a proxy, you may need to configure it

5. **✓ Verify APIs are Up**
   - Test the APIs manually:
   - Try visiting: `https://geocoding-api.open-meteo.com/v1/search?name=London&count=1&format=json`
   - If you see JSON data, the APIs are working
   - Copy this URL in browser to verify

---

## 📂 Project Files

```
lab asssig 2/
├── index.html      # HTML structure
├── style.css       # Styling (no external libraries)
├── script.js       # JavaScript logic (async/await demo)
└── README.md       # This file
```

**No additional dependencies needed!** Pure Vanilla JS.

---

## 🎯 Features Implemented

### ✅ Asynchronous Programming
- `async/await` syntax for clean promise handling
- Multiple async steps orchestrated together
- Console logs showing execution flow

### ✅ Error Handling
- Try/catch blocks for all async operations
- User-friendly error messages
- Network error detection

### ✅ Local Storage
- Saves search history automatically
- Persists across page refreshes
- Click previous searches to re-fetch

### ✅ Event Loop Visualization
- Detailed console logs showing call stack
- Synchronous vs asynchronous operations marked
- Helps understand JavaScript runtime behavior

### ✅ Clean Code
- Organized into logical sections
- Well-commented and documented
- No external libraries or frameworks

---

## 🧪 Testing the App

### Test Case 1: Valid City
1. Enter "London" in the input field
2. Click "Search" or press Enter
3. Should show temperature, weather, humidity

### Test Case 2: Invalid City
1. Enter "InvalidCityXYZ123"
2. Click Search
3. Should show error message: "City not found"

### Test Case 3: Search History
1. Search for "Paris"
2. Refresh the page (F5)
3. Previous searches still appear below
4. Click to re-search

### Test Case 4: Console Logging
1. Press F12 to open Developer Tools
2. Go to Console tab
3. Search for a city
4. Watch the async execution steps:
   - Input validation
   - API call to Geocoding
   - API call to Weather
   - UI Update

---

## 📊 Console Output Explained

When you search for a city, you'll see logs like:

```
🔎 WEATHER SEARCH INITIATED
🌐 getCityCoordinates() - ASYNC function called
⏳ Waiting for Geocoding API response...
✅ API Response received (promise resolved)
📦 JSON parsed successfully
✓ City found: London, United Kingdom
🌤️ getWeatherData() - ASYNC function called
✅ Weather API response received
✓ Weather Data: 15°C, 65% humidity
🎨 showWeather() - SYNCHRONOUS UI update
✅ ALL ASYNC OPERATIONS COMPLETED SUCCESSFULLY
```

This shows the **event loop** in action:
- Synchronous code runs first
- Fetch requests are sent (async)
- Event loop waits for promise resolution
- .then() callbacks execute when promises resolve
- Finally block always runs

---

## 🔗 APIs Used

**All APIs are free and require no authentication:**

1. **Open-Meteo Geocoding API**
   - Converts city name to latitude/longitude
   - URL: `https://geocoding-api.open-meteo.com/v1/search`
   - Status: ✅ Always free and available

2. **Open-Meteo Weather API**
   - Gets current weather data for coordinates
   - URL: `https://api.open-meteo.com/v1/forecast`
   - Status: ✅ Always free and available

---

## 📝 Code Structure

### `index.html`
- Semantic HTML structure
- Accessible form inputs
- Responsive design

### `style.css`
- Modern gradient background
- Smooth animations
- Mobile-responsive layout
- No external CSS libraries

### `script.js` (organized in sections)
```javascript
// 1. DOM element references
// 2. Configuration & constants
// 3. Logging system
// 4. Local Storage functions
// 5. API functions (async)
// 6. UI display functions
// 7. Main search function
// 8. UI controller
// 9. Event listeners
// 10. Initialization
```

---

## ✨ Learning Outcomes

After completing this lab, students will understand:

1. **Asynchronous JavaScript**
   - What async/await does
   - How promises work
   - Promise states (pending, resolved, rejected)

2. **Error Handling**
   - Try/catch blocks
   - .then()/.catch() chains
   - Error propagation

3. **Event Loop**
   - Call stack
   - Task queue
   - Microtasks vs macrotasks

4. **DOM Manipulation**
   - Event listeners
   - DOM updates
   - State management

5. **Web APIs**
   - Fetch API
   - Local Storage API
   - JSON parsing

---

## 🎓 Assignment Rubric

| Criteria | Marks |
|----------|-------|
| **Functionality** | 1.5 |
| **UI/UX** | 0.5 |
| **Clean Code** | 0.5 |
| **Total** | 2.5 |

---

## ❓ FAQ

**Q: Do I need to install anything?**
A: No! Just need a browser and a local server (or use Live Server extension).

**Q: Why can't I open the file directly?**
A: Browser security prevents fetch requests from `file://` URLs. Use `http://` or `https://`.

**Q: Will this work offline?**
A: No, you need internet to fetch weather data. Local Storage features work offline though.

**Q: Can I use this code elsewhere?**
A: Yes! This is pure Vanilla JS with no dependencies. It's portable and reusable.

---

## 📧 Support

If you encounter issues:
1. Check the browser console (F12) for error details
2. Verify internet connection
3. Make sure you're using a local server
4. Check the troubleshooting section above

Happy coding! 🎯
