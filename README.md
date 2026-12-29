# House Always Wins

[Play The Velvet Lobby](https://short-matthew-f.github.io/house-always-wins/)

A one-floor action roguelike playtest. Survive two rooms, cheat at dice and roulette, then get past the Doorman. No accounts, money or real prizes. Runs and hires stay on this device.

Drag to steer or use WASD or arrow keys. The six-shooter aims automatically. Dodge (Space) rolls in your last direction and Fan (F) fires ten rapid shots. Pause with Escape or the top-right button. Rotating pauses a fight. The game can be installed on the Home Screen after the first online visit. Updates wait for the title or a run report.

Last Call shows your last eight runs and lets you spend souls on permanent upgrades. Each clear pays out at the end of a run, including a defeat. Abandoning the run forfeits its payout.

## Build

Run `node test.mjs`, `node update-test.mjs`, then `node build.mjs` with Node 22 or later. Serve `_site/` on localhost or HTTPS. The Pages workflow runs these steps on main. All art, effects and fonts are local. The font licenses are in assets.

## Playtest 0.1 · Velvet Lobby

The first scripted circular path with Fan cleared both routes every time. I added predictive bellhop volleys and a barrage when the Doorman lines up a repeat charge. In the 25-seed regression run, circling with Fan won all 25 Back Bar runs and 11 VIP runs. Staying still without abilities won none. Winning combat lasted 52–60 seconds. These timings exclude the betting screens. A separate stationary test using Fan got through both standard rooms consistently but lost 54 of 60 fights with the Doorman.

Phone-sized Chromium and WebKit checks covered wagering, resuming, changing orientation and retrying. The initial landscape roulette result put the next button below the screen, so short landscape layouts now put choices beside the outcome. Additional Chromium checks covered simultaneous movement and dodge, plus offline resumption.

For the next pass, check when players first move voluntarily, whether they notice a reason to take the VIP door, and whether they can deliberately stun the Doorman on a repeat run.
