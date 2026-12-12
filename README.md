# ☕ V60 Brew Guide

A simple, static V60 pour-over coffee brew guide based on [James Hoffmann's Ultimate V60 Technique](https://www.youtube.com/watch?v=1oB1oDrDkHM). It is a step-by-step guide, not just a number cruncher — pick a recipe, follow the timed pours, and adjust the ratio to taste.

## 🔗 Live Site

**[v60.ravensberg.org](https://v60.ravensberg.org/)**

## What It Does

- Displays a reference table with V60 recipes scaled from 100g to 500g in 10g increments
- Shows coffee dose, bloom water, and pour targets for each brew size
- Highlights the classic 250ml recipe (15g coffee → 250g water)
- Includes an adjustable ratio slider (1:14 – 1:18) that recalculates all values in real time
- Mobile-friendly — designed to be checked on your phone while brewing
- Supports any scale, with dedicated Maestri House K112 manual and automatic setup guidance
- Offers app-guided timing or a scale-timed reference without a competing app clock
- Shows the current cumulative target, amount for this pour, elapsed time, and next step
- Calculates custom recipes from the coffee dose you actually weighed; shares and favorites preserve that dose
- Keeps drawdown running until you confirm it has finished, rather than declaring completion at three minutes
- Saves local brew history with actual dose, water, time, beans, grind, taste, and K112 behavior notes

## Brewing with a scale

The single-page journey follows six numbered stages:

1. **New to V60?** introduces the equipment, without making you configure a scale first.
2. **Choose your recipe** by picking a water amount, reviewing the coffee dose,
   and choosing _Continue to scale setup_. Saved recipes appear as selectable
   horizontal bars beneath the three water presets. Ratio/dose adjustments and
   the full reference table are optional, collapsed sections.
   A highlighted _Your selected recipe_ card groups the resulting water, coffee
   and ratio with the Continue action.
3. **Prepare your scale and coffee** using one equipment-specific checklist.
4. **Prepare your water**, optionally using the boil-based cooling timer.
5. **Brew** with a focused current action; expand _All brew steps_ only when needed.
6. **Record the result** or explicitly skip saving.

Setup appears after _Continue_, water after setup confirmation, and brewing
after water confirmation. Buttons move focus to the next stage rather than jumping
to the page top. The introductory dropdown remembers whether you left it open.
Returning users can continue with their restored recipe or repeat a history entry;
reloads still require fresh preparation confirmation and never resume an old clock.

Choose **Any scale** or **Maestri House K112** in stage 3. The default
remains any scale with app-guided timing. K112 owners can choose **Manual** or
**Automatic (try it out)** independently of which device supplies the clock.
The setup and timer-start preference are remembered on this browser.

- **App timing:** choose an immediate start or the existing three-second countdown.
  Begin pouring when the clock starts. Steps follow absolute times from that first
  pour, including after returning from the background. Advancing a step early
  does not move the remaining recipe deadlines. Audio cues require browser support;
  keeping the app visible is best.
- **Scale timing:** start the scale timer manually with the first pour, or let the
  K112 trigger in automatic mode. Tap _Begin scale-timed brew_ to keep the guide
  active, then follow the static cumulative timeline. This button does not start
  or synchronize the hardware clock.
- **Finish:** tap _Drawdown finished_ when drainage actually finishes. In app mode,
  the finish step remains active past the approximate three-minute target. In
  scale mode, manually enter the timer reading.

The [supplied K112 manual](https://cdn.shopify.com/s/files/1/0596/5335/7750/files/K112_EN_DE_Manual.pdf?v=1750065226)
(printed pages 3, 5-10) describes flow-triggered automatic timing with possible
start delay and stopping when flow stops. Its behavior during pulse pours should
be tested on your own unit. Manual mode is the more predictable starting point;
automatic mode is available for comparison, not treated as a verified full-brew
timer. History distinguishes app elapsed time from reported automatic scale time,
which may exclude pauses or drawdown. There is no Bluetooth connection, weight
import, or automatic detection in the app.

Use grams, tare the brewing equipment before weighing coffee, then tare again
before the first pour. **Do not tare between pours.** Targets mean cumulative
water poured, not beverage yield. Fold, fit and rinse the filter before switching
on the scale. Follow the K112 manual's silicone-pad, dry-port and
no-use-while-charging guidance.

## Dose recipes and history

Open _Adjust ratio or use weighed coffee_ in step 2, enter coffee in 0.1g
increments and choose _Use this dose_. Selecting or calculating a recipe keeps
you in step 2 so you can review it before continuing. No default recipe is
silently selected; 250 g is a recommended water amount, not finished drink volume.
Water rounds to whole grams and must remain within the existing 100-500g brew
range. For example, 15.2g at 1:16.7 produces a 254g water target. Changing the ratio
keeps the dose fixed. Table-selected recipes instead keep water fixed.
Ratio-only adjustments before brewing preserve completed water preparation.
_Saved recipes_ shows your favorite count and supports keyboard selection.
Choose _Manage_ to edit/remove favorites or reorder with Move up / Move down
or drag; _Done_ returns to compact bars. Restored shared or
last-brew recipes show a compact confirmation without changing custom quantities.
Selecting from a long list scrolls the confirmation into view without moving
keyboard focus. Re-selecting an unchanged recipe keeps completed preparation.

After brewing, confirm the dose, enter actual water poured, and confirm or enter
the finish time as `m:ss`. Notes are optional. Choose _Save brew_ or _Skip saving_
before brewing again. Recipe/setup changes are locked during an active brew or
while results await saving; _Reset_ explicitly discards the current session.
Reset and _Brew another one_ return to water preparation, keeping the chosen
recipe and equipment. Change a recipe or equipment to revisit scale setup.
Saved history can repeat the original recipe/setup or delete an individual brew.
No automatic extraction or taste diagnosis is inferred from these measurements.

History, favorites, and preferences stay in local browser storage and work offline
after the app has been cached. They do not sync between devices. Storage failures
are displayed, and a failed history save leaves the result form available to retry.
Clearing browser data removes saved information.
Unreadable history is not automatically overwritten. _Clear unreadable history_
offers a confirmed, history-only reset that preserves favorites, setup and an
unsaved result. Malformed favorite entries are excluded with a warning so they
cannot prevent the app from starting.

## Bean Book

[Bean Book](https://coffee.ravensberg.org/) is the companion site for rating
beans. After a brew, _Log this brew in Bean Book_ in step 6 (or _Log in Bean
Book_ on a saved brew) opens a new Bean Review on GitHub with the brew method
(V60 / Pour-over), the ratio you actually brewed, the beans and your grind
notes filled in. Following the link sends those values to GitHub as part of
the address; the review is only published when you submit it on GitHub, which
needs a GitHub account.

Bean Book can also open the guide with a bean's ratio already set, using the
same format as the Share button:

```text
https://v60.ravensberg.org/?ratio=1:16&bean=Kenya%20AA&roaster=Friedhats
```

`ratio` is `1:N` or `N` with N from 14 to 18 and at most one decimal; other
values are ignored with a notice. `bean` and optional `roaster` appear as plain
text in step 2 (up to 80 characters each), stay in the address and Share link
until you choose _Clear_, and prefill _Beans / roast_ after the brew. A linked
ratio replaces the restored last-brew ratio but keeps its water amount.

In step 2, _Brew a bean from Bean Book_ lists the beans from your published V60
reviews with their rating, ratio and grind. Choose one and tap _Use 1:N_ to
brew at that ratio; the bean then shows in step 2 and in the brew log. The
list is only requested from coffee.ravensberg.org when you open that section.
The last list that loaded is kept in this browser, so it still works offline;
if Bean Book can't be reached and nothing is saved, the rest of the guide works
as usual.

## Tech

- **Zero runtime dependencies** — a single `index.html` file with inline CSS and JavaScript
- Hosted via GitHub Pages with automated deployment
- No frameworks and no build step — static files are served as-is

## Contributing

Features follow [GitHub Spec Kit](https://github.com/github/spec-kit)
(v0.12.7): `/speckit.specify`, `/speckit.clarify`, `/speckit.plan`,
`/speckit.tasks`, then `/speckit.implement`. Each feature keeps its
`specs/NNN-*` artifacts in the pull request that implements it. The project
principles live in [`.specify/memory/constitution.md`](.specify/memory/constitution.md).

Run the same checks as CI before opening a pull request:

```bash
npm ci
npx playwright install webkit --with-deps
npm run test:unit && npm run test:html && npm run test:a11y && npm run test:e2e
```

## Gotchas

- **Treat the service worker cache version as a cache-schema version.**
  `CACHE_NAME` in `sw.js` only needs to change when the cache layout or
  contents scheme changes. Normal deployed asset updates self-heal:
  navigation/HTML and `manifest.json` are network-first, while same-origin
  static assets are stale-while-revalidate.
- **iOS PWA wake lock requires a user gesture.** The Screen Wake Lock API
  cannot be granted on iOS / iPadOS standalone PWAs without an explicit user
  interaction (tap, scroll, keypress). The app therefore acquires the lock
  on the first gesture rather than on app open, and re-acquires it on the
  next gesture after returning from the background. In practice the screen
  stays on from your very first interaction, but a freshly-launched app
  sitting idle on the table will still dim and lock as usual.

## Credits

- Recipe by **James Hoffmann** — [The Ultimate V60 Technique](https://www.youtube.com/watch?v=1oB1oDrDkHM)
- Built by [DevSecNinja](https://github.com/DevSecNinja)
