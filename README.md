# 🕵️ SNITCH DOMINO 3D — Dedo-Duro do Dominó 3D

**Play your tiles. Guard your secrets!** · *Jogue suas pedras. Proteja seus segredos!*

▶️ **Play free:** https://ludwil-agent.github.io/dedo-duro-do-domino-3d/

A real domino game against the computer — with a twist. Tiny black snitch
spies (and red ones later!) sneak in from both sides of your hands, climb up,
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
- 🕵️ **The snitches:** stick-figure spies with white eyes and a malicious
  grin, thought bubbles, 15 facial expressions, tiptoeing, hiding, jumping,
  dodging your aim. They appear one at a time, from both sides of your
  hands, in a fair amount you can eliminate while you keep playing.
- 📸 **The camera:** every peeked tile gets a click and a flash — the photo
  is the espionage record. Eliminated before delivery, the secret dies
  with the snitch.
- 🔍 **Top-view zoom:** tap the TOP button to zoom over the table and see
  every tile from above — the game **pauses** while you look (snitches
  frozen), and the ✕ button jumps you back in to shoot.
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
node tests/logic.test.cjs   # 588 rule/AI/spy/arrow checks
# browser: open index.html?autotest=1  (15/15 in headless Chromium, incl. zoom pause/resume)
```

## Support

💚 Voluntary tip jar, no reward promised, just thanks:
https://ko-fi.com/ludwilunity

Designed and directed by **Wilson de Jesus (Ludwil Unity)**, built with AI
assistance. Code under PolyForm Noncommercial 1.0.0 (see LICENSE / NOTICE).
