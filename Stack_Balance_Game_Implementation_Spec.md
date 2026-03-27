# Stack Balance Game — Implementation Spec (Claude Code)

## Purpose
Build App #3 in the studio portfolio: a fast, satisfying stack / balance game that plugs into the shared base template while remaining clearly distinct from Rage Smash and the Slice Game.

This app must feel different in:
- core verb
- emotional tension
- reward loop
- audio identity
- visual identity
- App Store positioning
- first-session experience

This is NOT a reskin of an existing app in the portfolio.
It is a separate product using the shared internal stack.

---

# Product Identity

## Working Concept
A clean, satisfying physics stacking game where the player drops objects onto a base and tries to build the tallest or most stable stack possible.

## Core Player Verb
Drop and balance

## Emotional Hook
- tension
- precision timing
- wobble suspense
- almost fell moments
- one more try loop

## App Category
Hyper-casual / physics / satisfying / balance game

## Monetization Model
Free download
- rewarded ads
- light interstitials
- optional IAP
  - remove ads
  - coin packs
  - premium stack themes
  - cosmetic object packs

---

# App Differentiation Rules

This app must NOT feel like:
- Rage Smash without smashing
- Slice Game but vertical
- generic clone tower stacker with no personality

It MUST feel like:
- timing-based
- tension-driven
- physics-first
- elegant and readable
- rewarding because of balance, not destruction or cutting

## Key differences from Rage Smash
- input = timed tap / release, not tap-to-hit
- outcome = stable stack, not breakage
- feel = suspense and precision, not chaos and impact
- audio = placement clicks, wobble creaks, tension sounds
- reward = height, stability, streak, perfect placement

## Key differences from Slice Game
- input = timing/drop, not swipe
- feel = balance and suspense, not slicing flow
- visual feedback = wobble / lean / collapse, not cut separation
- emotional loop = can I keep it standing, not clean cut

---

# Core Gameplay Loop

drop object → land on stack → maintain balance → earn score / coins → continue stacking → collapse or finish → repeat

---

# Primary Gameplay Modes (MVP)

## Mode 1 — Endless Stack
Objects appear one at a time.
Player drops them onto the stack and tries to build as high as possible.

## Optional Mode 2 — Target Stack (later)
- hit target height
- survive wobble timer
- place objects inside guide zones
- stack within constraints

For MVP, start with Endless Stack only.

---

# Core Inputs

## Primary Input
Tap to drop

## Optional Variant
Press and release to drop

## Gesture Rules
- input must feel immediate
- object preview should communicate timing clearly
- first 5 drops should be readable without tutorial overload

---

# MVP Object Set

Start with simple, readable stack pieces.

## Recommended launch set
1. wooden block
2. rounded stone
3. soft cube
4. cylinder can
5. glass-like prism

These are strong because they:
- stack visibly differently
- create unique balance behavior
- support progression and theme packs
- allow satisfying collapse physics

---

# Visual Identity

## Style Direction
Minimal, polished, tactile, physics-clean.

## Avoid
- destruction chaos
- heavy clutter
- dark unreadable scenes
- too much overlap with Rage Smash

## Recommended visual themes
- floating platform
- clean tabletop
- sky / gradient backdrop
- toy-like physics stage
- minimalist architecture backdrop

Do NOT make this a rage room or a cutting board scene.

---

# Camera and Presentation

## Camera Style
- fixed or lightly adaptive
- centered on stack
- scrolls upward gently as stack grows if needed

## Recommended framing
- base platform visible
- stack center always readable
- enough headroom for next placement
- subtle camera follow only when stack height increases

## Optional later
- dramatic zoom on near-fall moments
- slight slow-mo on collapse or perfect placement

---

# Core Stack System

## Goal
Claude Code must implement a stacking mechanic that feels readable, fair, and tense.

## Required behavior
- spawn next object
- present its movement / preview state clearly
- allow player to drop it
- object lands with physics response
- stack can wobble
- collapse ends run or severely penalizes progress
- score/reward based on height + quality of placement

## MVP implementation options
Claude Code may choose the fastest stable implementation:

### Option A — Controlled Physics with Constraints
- lightweight rigid body or approximate motion
- tuned damping and wobble
- recommended if stable on mobile

### Option B — Fake Physics Feel
- pre-scripted wobble / lean behavior with simpler transforms
- acceptable for MVP if it feels good

## Recommendation
Bias toward readable, tuned behavior over technically real but unstable physics.

The player needs it to FEEL fair and suspenseful.

---

# Gameplay Feel Rules

## Rule 1
Every placement must communicate:
- landed cleanly
- landed badly
- dangerous wobble
- collapse risk

## Rule 2
Objects should wobble enough to create tension but not feel random.

## Rule 3
Perfect placement should feel noticeably better than sloppy placement.

## Rule 4
Collapse should be satisfying, not frustrating.

---

# Placement Quality System

## Quality tiers
- PERFECT
- GREAT
- GOOD
- OFF-CENTER
- DANGEROUS

## What quality affects
- score
- coins
- combo / streak
- wobble stability bonus
- visual/audio feedback

## Perfect placement examples
- centered alignment
- low tilt
- stable stack response
- no dangerous rebound

---

# Reward System

## Primary Reward
Coins

## Reward sources
- each successful placement
- perfect placement bonus
- height milestones
- no-collapse streak
- stable stack bonus

## Optional bonus logic
- combo bonus for 3+ clean placements
- milestone chest or jackpot at height thresholds

---

# Streak / Combo System

Encourage precision and flow.

## Suggested combo logic
- consecutive GREAT or PERFECT placements build streak
- streak increases reward multiplier modestly
- wobble recovery can preserve streak if tuned carefully

## Suggested callouts
- PERFECT STACK
- LOCKED IN
- STABLE
- BALANCED
- CLUTCH
- TOWERING

Avoid copy/paste hype language from Rage Smash.

---

# Progression

## Unlock categories
- new block sets
- platform themes
- sky themes
- cosmetic physics trails
- special stack materials

## Early progression goals
- unlock second object set quickly
- unlock first visual theme in first few sessions
- reward first high stack with special effect

## Later progression
- harder shapes
- taller milestone rewards
- rare cosmetic packs
- challenge goals

---

# Theme / Cosmetic System

This app can use visuals and object sets heavily.

## Examples
- wooden toy blocks
- neon stack pack
- marble architecture pack
- soft pastel blocks
- glass tower pack

## Important
Cosmetics should change the feel and look without making the app too similar to other portfolio titles.

---

# Audio Identity

This app needs a distinct audio palette.

## Core audio categories
- placement click / thud
- soft contact land
- wobble creak / tension cue
- perfect placement cue
- combo / streak cue
- collapse sequence
- UI taps

## Audio feel
- grounded
- physical
- tension-building
- cleaner than Rage Smash
- less sharp than Slice Game

## Avoid
- smash explosions
- aggressive slice swishes
- overhyped audio spam

---

# Effects / Juice

## Required polish
- impact dust / tiny particles on landing
- visual alignment feedback
- subtle stack wobble highlights
- screen or camera micro-react on dangerous wobble
- collapse feedback
- milestone reward pops
- height milestone marker effects

## Keep it tasteful
This app is about suspense, balance, and clean physics.
Not chaos.

---

# UX / UI

## Main HUD
- coins
- current height / score
- best stack
- current streak
- next object preview
- shop button
- daily / challenge button
- optional 2x boost button

## Main screen priority
The stack must always remain the focus.

## UI tone
Minimal and crisp.
Readable at a glance.
Less noisy than Rage Smash.

---

# Monetization

## Rewarded Ads
Main hooks:
- 2x coins for 30s
- continue after collapse
- bonus milestone reward
- unlock progress boost

## Interstitials
Light use only:
- after failed run
- after several runs
- never during active stack tension moments

## IAP ideas
- remove ads
- coin packs
- premium block themes
- deluxe visual pack bundle

---

# Retention Systems

Reuse studio systems but adapt the goals to this app.

## Session goals examples
- place 10 objects
- get 3 perfect stacks
- reach height 15
- survive one dangerous wobble

## Daily challenges examples
- reach a specific height
- use 3 different block sets
- get 5 PERFECT placements
- watch one reward boost

## Return hooks
- daily tower challenge
- featured object set
- new platform unlock
- streak reward

---

# Distinct App Store Positioning

## Keywords / positioning themes
- stack game
- balance game
- tower game
- physics stacking
- satisfying stack
- oddly satisfying tower

## Store identity rules
Do NOT market it like Rage Smash.
Do NOT market it like Slice Game.
Do use:
- stack
- balance
- tower
- precision
- physics
- satisfying
- relaxing tension

---

# Suggested Folder Placement

The user will create a separate folder inside the parent studio folder for this app.

Recommended:
- /apps/stack-balance-game/

Claude Code should keep this app self-contained while reusing shared systems where appropriate.

---

# Recommended Folder Structure

/apps/stack-balance-game/
  /src
    /core
    /scenes
    /objects
    /audio
    /ui
    /data
  /assets
    /textures
    /audio
    /icons
  /capacitor
  /docs

Use the shared template architecture, but keep stack-specific gameplay logic isolated.

---

# Shared Systems to Reuse

Claude Code SHOULD reuse:
- renderer/bootstrap
- input abstraction
- audio manager base
- monetization manager
- save system
- HUD framework
- scene lifecycle
- localStorage persistence wrapper
- Codemagic setup
- Capacitor shell

---

# Systems to Make Distinct

Claude Code should make these stack-specific:
- drop timing system
- stack stability logic
- wobble / collapse system
- object registry
- stack audio palette
- stack UI styling
- progression wording
- store metadata strategy

---

# Technical Guidance

## MVP bias
Choose the fastest robust implementation that feels fair and good.

## Performance rules
- keep active physics object counts low
- clean up fallen/collapsed objects quickly
- use simplified collision where possible
- mobile-first optimization
- avoid overcomplicated dynamic lighting

## Save data
Store:
- coins
- unlocked object sets
- unlocked themes
- settings
- best height
- challenge progress

---

# Suggested Build Phases

## Phase 1 — Core Stack Loop
- object preview
- drop input
- landing logic
- basic wobble
- reward payout
- basic HUD

## Phase 2 — Differentiation
- object set variety
- perfect placement tiers
- collapse feedback
- distinct audio and particles

## Phase 3 — Progression
- unlocks
- themes
- streaks
- daily rewards / challenges

## Phase 4 — Monetization
- rewarded ads
- light interstitials
- IAP hooks

## Phase 5 — Polish
- refined wobble feel
- better milestone effects
- subtle slow-mo on collapse / perfect placement
- performance tuning
- App Store-ready visuals

---

# Acceptance Criteria

This app is successful when:
- it feels immediately different from Rage Smash and Slice Game
- dropping and balancing feel readable and satisfying
- wobble creates tension without feeling unfair
- the first 30 seconds are clear and addictive
- the app can be shipped quickly on the shared template
- it is safe from clone perception

---

# Final Instruction

Build this as a distinct portfolio app with the shared studio stack.

The goal is:
- fast ship
- strong feel
- clear differentiation
- low App Store rejection risk
- reusable architecture

This app should feel like:
- a satisfying balance and tower precision experience
NOT
- Rage Smash without smashing
NOT
- Slice Game without slicing
