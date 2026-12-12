# Number System Converter

A simple web UI for the number-system converter in `main.cpp`.

## Run

Open `index.html` in a browser (double-click it), or run `run_ui.bat`.
No server or install needed.

## Features

- Decimal, Binary, Octal, Hexadecimal, Gray Code, and BCD
- Convert in both directions, swap From/To, copy the result
- Result appears after pressing Convert (no live updates)
- Shows the result in all six formats
- Input validation and helpful error messages
- BCD inputs can include spaces for readability

The conversion logic matches the C++ version (checked against `main.exe` on 27 cases).
The web version uses BigInt, so it can handle larger numbers than the C++ `long long`.

## Files

- `index.html`, `styles.css`, `script.js` — the UI
- `main.cpp`, `main.exe` — original console project, unchanged