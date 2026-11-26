# Live Face Recognition Web App

A real-time face recognition system that works directly in your web browser using laptop camera. No server setup required - just open in any modern browser!

## Features
- Real-time face detection and recognition
- Register new people with one click
- Persists faces in browser localStorage
- Works completely offline after initial model load
- Clean, modern UI

## How to Run

### Option 1: Open Directly (Recommended for quick testing)
1. Clone this repository
2. Double-click on `index.html` to open it in your default browser
3. ALLOW camera permissions when prompted
4. Wait for models to load (takes 10-15 seconds)
5. Type a name and click "Capture & Register" to add a person

### Option 2: Local Server (More reliable)
```bash
# If you have Python installed
python -m http.server 8000

# Then open http://localhost:8000 in your browser
# Or use VS Code Live Server extension
```

### Option 3: GitHub Pages (For permanent hosting)
1. Create a new GitHub repository
2. Upload all files: `index.html`, `script.js`, `README.md`
3. Go to repository Settings > Pages
4. Select main branch and save
5. Your app will be live at `https://yourusername.github.io/repo-name`

## How It Works
This app uses [face-api.js](https://github.com/justadudewhohacks/face-api.js) - a browser-based face detection and recognition library. It processes everything in your browser using WebGL, so no data leaves your computer!

## To Add More Pictures for a Person
Currently, this app detects faces from live video. To add multiple reference images for a person, you would need to capture multiple images while their name is in the input field. Each capture adds another face descriptor to their profile, making recognition more accurate.

## Browser Support
- Chrome 70+
- Firefox 65+
- Edge 79+ (Chromium)
- Safari 12+

## Notes for Windows Users
If you're having trouble opening `index.html` by double-clicking:
- Try right-clicking and selecting "Open with" -> "Choose another app" -> Chrome/Firefox
- Or use: `python -m http.server 8000` in the project folder then visit `http://localhost:8000`