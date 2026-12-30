# House Always Wins

[Play House Always Wins](https://short-matthew-f.github.io/house-always-wins/)

A three-stage action roguelike playtest. Cheat at dice and roulette in the Velvet Lobby, then defeat the Doorman to reach The Lucky Seven. No accounts, money or real prizes. Runs and hires stay on this device.

Drag to steer or use WASD or arrow keys. The six-shooter aims automatically. Dodge (Space) rolls in your last direction and Fan (F) fires ten rapid shots. Pause with Escape or the top-right button. Rotating pauses a fight. The game can be installed on the Home Screen after the first online visit. Updates wait for the title or a run report.

Last Call shows your last eight runs and lets you spend souls on permanent upgrades. Each clear pays out at the end of a run, including a defeat. Abandoning the run forfeits its payout.

## Stage II · The Lucky Seven

Choose Stage II on the title screen or continue after a Doorman win. Each stage banks its own payout and has a separate retry. Stage II always starts at full health with the weapon, rank and roulette effect from the latest Stage I win. A new Stage I victory replaces that loadout. Old saves use the most recent Doorman win in history. If the victory has scrolled out of history, the default is Halo and Power.

Get inside the gold lane before the edge meters fill. It clears enemy shots, damages the room and stuns Lady Luck. Use the slots to stack bonuses, hold individual reels and respin the rest. Hire Kit at Last Call for a second respin. Before the boss, keep one shield or bet on the next card for two.

## Stage III · House of Mirrors

Defeat Lady Luck to unlock Mirror Hall. The first update also recognizes Stage II wins in the prior game's eight saved results. Earlier versions discarded older results, so a player whose only victory has left that list will need to beat Lady Luck again. Future wins persist independently of history. Each attempt brings the latest winning Stage II weapon and roulette effect with a full health bar. Reels and shields are local to Stage II.

Aim the line between your gunslinger and the blue reflection across enemies. A hit during the Glass King's red windup cancels the attack and stuns him. Red gunslingers are impostors. At the blackjack table, stand or hit to get as close as possible to 21. Win for three reflections, tie for two or lose and keep one. Iris at Last Call reveals the next card. Follow the queen through five swaps before the boss to earn two shields. Watch Again repeats the same shuffle.

## Build

Run `node test.mjs`, `node update-test.mjs`, then `node build.mjs` with Node 22 or later. Serve `_site/` on localhost or HTTPS. The Pages workflow runs these steps on main. All art, effects and fonts are local. The font licenses are in assets.

## Playtest 0.1 · Velvet Lobby

The first scripted circular path with Fan cleared both routes every time. I added predictive bellhop volleys and a barrage when the Doorman lines up a repeat charge. In the 25-seed regression run, circling with Fan won all 25 Back Bar runs and 11 VIP runs. Staying still without abilities won none. Winning combat lasted 52–60 seconds. These timings exclude the betting screens. A separate stationary test using Fan got through both standard rooms consistently but lost 54 of 60 fights with the Doorman.

Phone-sized Chromium and WebKit checks covered wagering, resuming, changing orientation and retrying. The initial landscape roulette result put the next button below the screen, so short landscape layouts now put choices beside the outcome. Additional Chromium checks covered simultaneous movement and dodge, plus offline resumption.

For the next pass, check when players first move voluntarily, whether they notice a reason to take the VIP door, and whether they can deliberately stun the Doorman on a repeat run.

## Playtest 0.2 · The Lucky Seven · 4521c798b1a76ac9

Scripted continuous circling with Fan won 18 of 72 Mint runs with base weapons. Steering toward the gold lanes and using Fan won 72 of 72. Keep the lanes as the main source of damage against Lady Luck and watch how readily phone players recognize the timing. High Stakes also yielded to that strategy, so test its difficulty on a physical phone before tightening the timing.

The final High Stakes wave initially had more enemies than spawn offsets. The simulation now assigns a distinct offset for each of the twelve gates. Regression tests exercise the largest wave, payout boundaries and old unlocks. A Chromium keyboard run played both stages from a new profile. WebKit started with a prior Doorman victory. Both tested rotation, a reload after holding a reel, buying Kit and retrying the new floor. Stage II combat lasted about one minute in those runs.

## Playtest 0.3 · House of Mirrors · 40c52e7ea2df5476

Desktop Chromium and WebKit in phone layouts ran Stage III with a saved Lady Luck victory, Live wire II and Haste. The automated player circled through the waves and lined up with the boss. Both originally cleared the first room with zero mirror hits. The opening impostor now matches the player's vertical movement briefly, and both retests landed four mirror hits before blackjack. Combat took about 49 seconds with that build. Verified an upgrade from the preceding worker, interrupted hands, rotation, Iris purchase, retries and Chromium offline resumption.

In the regression suite the player held Fan, lined up with the boss and found the queen, winning 15 of 18 Silver runs and 9 of 18 Ruby runs. The test checks each of the 243 possible swap sequences independently of the animation. The automated player knows where to look, so a physical phone playtest should check whether a new player can track the cards and spot the red cast.
