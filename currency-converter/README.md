Currency Converter (static)

This is a small static currency converter that fetches live exchange rates from exchangerate.host (no API key required).

Files
- index.html — main UI
- script.js — frontend logic (fetches symbols and conversion data)
- style.css — basic styling

How to run
1. Start a simple static server from the project root (recommended):

   python3 -m http.server 8000

   or (if you have Node installed):

   npx http-server . -p 8000

2. Open the converter in your browser:

   http://localhost:8000/currency-converter/index.html

Notes
- Uses https://api.exchangerate.host which is free and does not require an API key.
- If the currency list fails to load, check network connectivity and CORS restrictions in the browser.
- This is a client-side-only app; you can embed it inside a larger site or add a small Node/Express static server if desired.

License
MIT
