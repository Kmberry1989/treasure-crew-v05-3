# Treasure Crew — casual voyage plan (V1.1 onward)

## Design goal
Two people cooperate for short, satisfying rounds, rather than maintaining a dashboard indefinitely. The boat is a toy-like home base, and a shared voyage is the reward. Keep every existing seat, model ID and chapter. Proposed timings and rewards below are tuning targets, not implemented features.

## A 4–6 minute voyage
| Beat | Time | Captain | Engineer | Payoff |
|---|---:|---|---|---|
| Cast off | 15s | Pick destination, listen to radio | Flip indicated breakers | Boat departs; show equipped crew |
| Cruise | 60–90s | Word search or letter bank | Liquid sort, matching or circuit | Manual clue and repaired equipment |
| Team moment | 30–60s | Read private clue or pirate signal | Tap matching GPS tile or defense control | Shared success and animation |
| Landfall | 30–45s | Choose the landing point | Find matching supplies | 3D island reveal, treasure chest |
| Dock | 15–30s | Choose route together | Confirm route | Unlock progress, optional seat swap |

## Island personalities
- Bigleaf Bluff: fruit cargo sorting and a palm-tree coordinate hunt.
- Gemshine Cay: jewel matching and a treasure chest reward.
- Lava Lump: coolant sorting and timed breaker restoration.
- Sandy Steps Isle: connect-the-dots map route.
- Skullbone Bay: pirate symbol relay and playful arcade defense.
- Snowcap Nook: frozen pipe repair and matching.
- Castleberry Cove: finale with berry-stamped treasure and crew celebration.

Use the existing manifest island IDs; do not rename user files. Treat pirate defense as foam shields, matching symbols and repair tasks, not a complex combat simulation.

## Reward rhythm
Award one manual page for the chapter's language/communication milestone; engineering earns repair progress and bonus treasure. Keep existing manual thresholds until migration is tested. Add cosmetic rewards (wheel and seat variants) as cosmetic-only, not pay-to-win; allow separate seat equipment and show it immediately in the 3D hardware display. Proposed next milestone: collections, replayable challenges, and room-local or persistent saved rewards. No forced timer in relaxed mode; optional timed Arcade mode.

## Implementation priorities
1. Fix blockers and test two phones; ship V1.1 with non-destructive placeholder filtering, scene hardware, puzzle fixes.
2. Role-private clue payloads and synchronized treasure/pirate mini-rounds (current UI separation is not network secrecy).
3. Add landfall/reward animation and use existing islands for distinct destinations.
4. Add radio voice playback with captions, short sound effects and optional haptics.
5. Save progression across rooms and add difficulty/accessibility options. Add a true cockpit composition once transforms/pivots of the actual GLBs can be inspected.

## Acceptance
Both devices can complete their puzzle while the room ticks; a seat swap never awards another role's work; equipped real art appears in the game; missing art does not prevent play; every challenge has a valid solution; both players always know the next action. Keep tasks touch-friendly and use symbols and labels, not color alone.
