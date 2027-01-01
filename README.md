# 🕵️ SNITCH DOMINO 3D — Dedo-Duro do Dominó 3D

**Play your tiles. Guard your secrets!** · *Jogue suas pedras. Proteja seus segredos!*

▶️ **Play free:** https://ludwil-agent.github.io/dedo-duro-do-domino-3d/

A real domino game against the computer — with a twist. Tiny royal-blue stick
snitches (more colors later, red ones are faster!) sneak in from both sides of your hands, climb up,
and **photograph your tiles one by one** 📸. Then they run up the staircase
to deliver the photos to the computer, and only then does the computer learn
those tiles and start blocking you.

Your defense: a bow with **infinite arrows** 🏹. Aim fast like a sniper and
drop each snitch with **3 hits** before it delivers your secrets — without
ever stopping the domino match.

## How it plays

- 🎲 **Real dominoes:** double-six set, 28 tiles, 7 for you, 7 for the
  computer, 14 in the boneyard. Draw, pass, blocked games, pip counting.
  Opening by coin toss or highest double. Easy / Normal / Hard computer.
- 🕵️ **The snitches:** tall stick figures with a big round light head,
  hair, a simple hoodie or suit in royal light blue (teal, purple and
  orange mix in later; red ones are faster and dodge), half-closed
  malicious eyes, thought bubbles, 15 facial expressions, tiptoeing,
  hiding, jumping. They appear one at a time, from both sides of your
  hands, in a fair amount you can eliminate while you keep playing.
- 📸 **The camera:** every peeked tile gets a click and a flash — the photo
  is the espionage record. Eliminated before delivery, the secret dies
  with the snitch.
- 🐌 **One continuous path:** the tiles on the table draw a single
  anchored snail path — every tile butts against the previous one with
  the matching half touching, doubles crossed, rows turning back under
  the end of the row before, green markers on the two open ends. All
  28 tiles fit on the felt.
- 🔍 **Top-view zoom:** tap the TOP button for a wide top image of the
  whole table of tiles — the game **pauses** while you look (snitches
  frozen), and the ✕ button jumps you back in to shoot.
- 🂠 **Draw button:** when you have no move, a small translucent red
  blinking button in the corner beside the table (never over your tiles)
  draws from the boneyard.
- 💬 **Speech bubbles, no centre banners:** turn/action messages are
  conversation bubbles anchored to the right character — the computer
  speaks from a translucent bubble by its mouth (your turn, draw, pass,
  delivery), your messages sit by your hand/bow, and each snitch talks
  from its own bubble. White fill at 30% opacity, border and tail.
- 🏹 **Infinite arrows:** tap/click anywhere (or the SHOOT ∞ button) to
  fire. 1st hit startles, 2nd slows, 3rd eliminates.
- 🌈 **10 chapters**, each with its own room theme: from 1 slow spy to
  5 snitches at once, reds mixed in from chapter 4. Earn up to 3 stars
  per chapter (win + no leaks + eliminations).
- 🇺🇸🇧🇷 English first, flag buttons switch everything to Portuguese.
- 🎵 Original synthesized music and sound effects, tension rising when a
  snitch is on the stairs.
- 📱 Free in the browser, phone and computer, portrait or landscape,
  no download. Adaptive quality for weak phones.

## Honest tech notes

Own lightweight 3D renderer (canvas, painter-sorted) + pure logic module —
no dependencies, so it stays fluid on a modest phone. Cinematic polish
(01/01/2027): warm key/cool fill/rim lighting, soft radial contact shadows,
polished tiles with rounded corners, bevel and gloss, wood-grain rim with
reflection streaks, felt texture, brass lamp with volumetric cone and dust,
night window, and more natural hands/rival (knuckles, nails, ears, nose,
hoodie, cap). The hands are articulated 3D hands modeled in code, not
photographic hands; the domino
rules, the espionage bookkeeping and the arrow hits are fully real:
the computer's brain never reads your hand, it only receives what a spy
photographed **and** delivered.

## Tests

```bash
node tests/logic.test.cjs   # 746 rule/AI/spy/arrow/board-path checks
# browser: open index.html?autotest=1  (29/29 in headless Chromium, incl. continuous table path, zoom pause/resume and anchored speech bubbles)
```

## Support

💚 Voluntary tip jar, no reward promised, just thanks:
https://ko-fi.com/ludwilunity

Designed and directed by **Wilson de Jesus (Ludwil Unity)**, built with AI
assistance. Code under PolyForm Noncommercial 1.0.0 (see LICENSE / NOTICE).
