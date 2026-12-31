# Gear Warriors: Spin & Fight

Spin the Gear. Summon the Warrior. Conquer the Battle!

A 3D browser game for phones and computers. Link gears to the crank to call fighters, and stop the raiders before they reach your house.

## Play it on your computer

There is nothing to install or build. From this folder, run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## How to play

1. Drag gears next to the golden crank, or next to another linked gear.
2. Drop a gear on a matching one to merge them into a stronger gear.
3. Press **Start fight**. The gears turn by themselves and call your fighters.
4. Win levels to unlock new fighters and more places for gears.

## Files

- `index.html`: the page
- `css/`: the look of the menus and buttons
- `js/`: the game (`boot.js` loads the other files in order)
- `lib/`: Three.js (MIT licence, see `lib/LICENSE-three.txt`) and fonts

Progress is saved in the player's own browser.
