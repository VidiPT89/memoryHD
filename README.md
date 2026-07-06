# 🧠 Memory HD — Card Matching Memory Game

> A polished, animated remake of the classic memory card game — flip, match, and race the clock across three difficulty levels.

**🎮 [Live Demo](https://vidipt89.github.io/memoryHD/)**

"Memory HD" is a browser-based memory matching game built with vanilla HTML, CSS and JavaScript — no frameworks, no build step. A grid of face-down cards hides food-themed pairs; flip two at a time and try to remember where each symbol is. Every game opens with a brief peek at the whole board before the cards flip back down, then it's down to memory, moves and the clock. A live stat row tracks moves, elapsed time and pairs found, while a modal with confetti celebrates the win and recaps your score against your personal best. The whole interface is fully bilingual, switching instantly between European Portuguese and English.

## 📦 What's Inside

- 🎚️ Three difficulty levels — Easy (6 pairs), Normal (8 pairs), Hard (12 pairs) — each with its own grid size
- 👀 Opening "peek" phase — the full board flips face-up briefly at the start of every game before play begins
- 🔄 Real 3D card-flip animation built with CSS transforms, no image swapping
- 📊 Live stats — move counter, running timer (mm:ss) and pairs-found tracker
- 🏆 Best-score tracking per difficulty (fewest moves, then fastest time), saved locally with a "new record" callout
- 🎉 Canvas confetti burst and stats modal on completing the board
- ❌ Mismatch feedback with a card-shake animation instead of intrusive alerts
- 🔊 Optional sound effects generated live with the Web Audio API — no audio files
- 🇵🇹 🇬🇧 One-click language toggle between European Portuguese and English, remembered between visits
- 🌌 Animated ambient background — drifting particles and soft gradient glows, fully canvas-based
- 📱 Fully responsive, keyboard-friendly (Enter/Space to flip), accessible result announcements
- 🃏 Twelve food-themed symbols with no external image assets — pure emoji, crisp at any size

## 🛠️ Tech Stack

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## 🏗️ Project Structure

```
memoryHD/
├── index.html      # Page structure, difficulty picker, board, win modal
├── style.css       # Theme, layout, card-flip animations, transitions
├── script.js       # Shuffle, match detection, timer, i18n, sound, confetti
├── LICENSE         # MIT License
└── README.md
```

## ⚙️ Game Mechanics

```
New Game:
  deck = pairs of symbols for the selected difficulty, Fisher-Yates shuffled
  board flips face-up for a short "peek" window, then flips back down
  moves = 0, matchesFound = 0

Each Turn:
  1. Flip first card → wait for second pick (input locked once two are up)
  2. Flip second card → increment moves
  3. symbols match      → both cards lock face-up, matchesFound++
     symbols differ     → brief shake, then both flip back down
  4. matchesFound == totalPairs → stop timer, compare to best, show win modal + confetti
```

## 🚀 How to Run

```bash
# 1. Clone the repository
git clone https://github.com/VidiPT89/memoryHD.git

# 2. Open index.html in your browser
cd memoryHD
open index.html    # macOS
# or: start index.html (Windows) / xdg-open index.html (Linux)

# 3. Pick a difficulty, memorize the peek, and start matching pairs
```

No build step, no dependencies — it's static HTML/CSS/JS and can also be served with any static file server (e.g. `python3 -m http.server`).

## 📝 Notes

- This is the "HD" remake of [memoria](https://github.com/VidiPT89/memoria), the original minimal version of the game — same core idea, rebuilt from scratch with a real interface, animations and extra features
- Language and sound preferences are stored in `localStorage`, so they persist between visits
- The active symbol set for the current game is logged to the browser console for quick manual testing

---

Developed by **David Arsénio Martins** — *"Vidi"*
