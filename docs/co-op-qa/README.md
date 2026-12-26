# Two-player voyage check

Base 5db5853 (draft #1) includes main 9ecf5d8. Used disposable local Node rooms and two isolated Chromium contexts at 1250 × 850. Playwright used pointer clicks and DOM button clicks where continuous rendering made pointer targeting unreliable. Software WebGL was enabled for the hardware captures and disabled for the faster repeat run, so the Captain map capture has blank 3D panels.

1. Create Voyage Room as Rochelle and enter its five-letter code as Kyle. The first player got Captain and the second got Engineer. Player names are separate from the equipped Kyle and Rochelle models.
2. Voyage → Start Voyage → Begin Challenge → Puzzle. On the draft, RADIO retained R across Manual and back. Completing RADIO and Power Pulse reached resolution. The repeat run used RADIO and Balance Breaker Panel. Harbor Launch awarded 10.
3. Select Treasure Waters, confirm both callouts, claim, then both choose B4. The draft reached Treasure Waters but Begin Challenge produced no map. Its only launch button required an already failed hunt.
4. On the review branch, equip Royal Brass Wheel in Hangar after Harbor. Begin Challenge in Treasure Waters opens a bonus hunt alongside both assignments. Only Captain saw the A3 directions in the UI and their grid was disabled. Engineer saw the partner prompt. Reload Engineer, then double-click B4. Captain retained A in ANCHOR across the remote updates. Complete ANCHOR and all four matching pairs. Both reached resolution with 60 treasure (10 + 28 once + 22). The reward copy previously said 18. The map is optional and closes when the next interlude starts.
5. Reopen with the same storage after closing Engineer. The solved cache, Engineer role and brass wheel persisted. Simulate a dropped stream by ending the first EventSource response with a retry interval, then allow the real local stream. The warning appeared and cleared after reconnection. Originally, Leave cleared only local identity and left the old seat occupied. After the fix, explicit Leave removes the roster entry and releases its seat before clearing local identity. Rejoining by code creates a fresh player in the open seat. Refresh preserved the original identity for both seats.

To repeat the roster check with Python Playwright and Chromium, start a disposable local relay with `PORT=47216 node server.js` and run `PORT=47216 CHROMIUM=/usr/bin/chromium python scripts/check-rejoin.py` in another terminal.

[Harbor and classic hardware](harbor.jpg) · [Captain clue](captain.jpg) · [Engineer result and brass hardware](engineer.jpg)

Only the displayed clue separation was checked. Room data remains shared. No physical phones, sustained network outages, server restart persistence, later chapters or character animation quality were tested. Both models appear arms-out in the stills. Partial puzzle input was tested across tabs and live updates, not across a full page reload.
