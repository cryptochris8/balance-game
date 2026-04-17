# Stack Balance Game — Difficulty Tuning and Tension Curve (Claude Code)

## Goal
Tune the Stack / Balance Game so it becomes a real tension-based, replayable, “one more try” experience instead of only a visual toy.

This document is focused on:
- difficulty progression
- wobble behavior
- collapse tuning
- placement risk / reward
- progression impact
- retention through near-failure moments

The core principle:
the game should stay simple, but it must create real suspense and real failure risk.

---

# Design Goal

The player should feel:

- early confidence
- rising tension
- visible danger
- recoverable mistakes
- eventual failure if they get careless

The game should NOT feel:
- impossible too early
- random
- purely decorative
- impossible to lose
- fake

---

# Core Tension Philosophy

## What the game should become
A precision/tension stacking game where:
- every drop matters more as height increases
- mistakes stack up over time
- the tower visually communicates danger
- losing feels fair
- retrying feels irresistible

## Emotional curve
Height 1–5:
- easy
- readable
- confidence-building

Height 5–10:
- noticeable tension
- wobble matters
- player starts caring about precision

Height 10–20:
- increasingly risky
- mistakes compound
- stack looks dangerous

Height 20+:
- intense but still fair
- survival feels like an achievement

---

# Priority Fixes

These are the highest-priority changes.

## 1. Escalating Swing Speed
The moving preview object must get harder to time as the stack grows.

## 2. Tighter Collapse Threshold
The stack must actually be able to fall at realistic mid heights when the player gets sloppy.

## 3. Wobble Accumulation
Bad placements should create instability that carries forward.

## 4. Visual Overhang Communication
The stack should LOOK unsafe when it is unsafe.

## 5. Real Stability Upgrade Effect
The player’s stability upgrade must meaningfully affect survival.

---

# Difficulty Tuning Targets

## Early Game
The player should almost always survive the first few placements.

Target:
- first 3 to 5 placements should feel forgiving
- new player should understand the mechanic before meaningful punishment

## Mid Game
The player should begin to experience:
- visible wobble
- near-collapse moments
- imperfect placements causing stress

Target:
- first meaningful failures should become possible around height 5 to 8 if the player stacks poorly

## Late Game
The player should feel that:
- precision really matters
- the stack is unstable
- they are surviving skillfully, not casually

---

# Swing Speed Tuning

## Goal
Increase difficulty naturally through timing challenge.

## Rule
Swing speed should scale with height.

## Suggested behavior
- height 1–3: slow
- height 4–8: moderate
- height 9–15: faster
- height 16+: fast but still readable

## Recommended implementation
Use a smooth progression instead of hard jumps.

Suggested idea:
baseSwingSpeed + (height * speedIncrement)

### Example tuning starting point
- base swing speed = 1.0
- speed increment = 0.05 to 0.08 per placed block
- optional cap = 1.8 to 2.2 depending on feel

## Important
Do not make swing speed increase too aggressively in the first 5 placements.

The player must have time to learn.

---

# Swing Amplitude Tuning

## Goal
Make timing and stack alignment more demanding over time.

## Recommendation
Slightly increase or vary swing amplitude as height increases.

### Example
- early amplitude = 1.0
- mid = 1.1
- late = 1.2 or 1.25 max

Alternative:
Keep amplitude mostly stable and rely more on speed.
This may feel cleaner.

## Recommendation for MVP
Prioritize speed increase first.
Amplitude increase should be subtle.

---

# Placement Quality Tuning

## Goal
Placement quality must matter more.

## Suggested quality tiers
- PERFECT
- GREAT
- GOOD
- OFF-CENTER
- DANGEROUS

## Meaning
### PERFECT
- nearly centered
- minimal wobble added
- highest reward
- slight stabilizing bonus

### GREAT
- close alignment
- small wobble
- strong reward

### GOOD
- acceptable placement
- moderate wobble
- standard reward

### OFF-CENTER
- clear misalignment
- significant wobble
- reduced reward

### DANGEROUS
- severe offset
- high instability
- collapse risk becomes real

## Recommendation
Tighten thresholds so PERFECT feels earned and DANGEROUS actually matters.

---

# Wobble System Tuning

## Current Problem
Wobble settles too quickly and does not create real tension.

## Goal
Make wobble readable, cumulative, and meaningful.

## Required behavior
- each poor placement adds instability
- wobble can propagate downward
- wobble should settle slowly enough to create suspense
- repeated bad drops should lead to collapse

## Recommendation
Use wobble as a persistent stack state, not just a brief visual effect.

### Suggested components
- local wobble on newly placed object
- inherited wobble from below
- cumulative instability score or tilt influence
- damping over time, but not too fast

## Important
Wobble must not feel random.
Players should understand:
“I caused this by stacking poorly.”

---

# Wobble Propagation

## Goal
Bad placements should affect the whole tower.

## Recommended behavior
When a block lands off-center:
- the new block gets wobble
- the block below receives a smaller wobble impulse
- nearby lower blocks may receive diminishing wobble influence

This creates:
- cascading instability
- visual drama
- long-term consequences

## Suggested tuning
- direct parent gets strongest transfer
- lower levels receive reduced transfer
- transfer decays per level

### Example starting point
- placed block wobble = 1.0x
- block below = 0.6x
- next below = 0.35x
- next below = 0.2x

Tune by feel.

---

# Collapse Threshold Tuning

## Current Problem
Collapse is too forgiving.

## Goal
Make collapse possible and fair.

## Recommendation
Tighten the collapse threshold so:
- sloppy stacking can fail around height 5 to 8
- skilled stacking can go much higher
- failure feels earned, not random

## Suggested approach
Collapse should be based on a combination of:
- total instability
- current tilt / overhang
- wobble amplitude
- recovery state

## Important
Do not base collapse only on one instant threshold spike.
A short danger window can feel better:
- instability exceeds safe range
- if not recovered quickly, collapse triggers

This makes near-fail moments more exciting.

---

# Near-Fail Window

## Goal
Create “oh no” moments before failure.

## Recommendation
When tower instability crosses danger level:
- show obvious wobble
- slightly intensify tension sound
- allow brief recovery chance

If the player places the next block well, they may recover.
If they place another bad one, collapse happens.

This is critical for retention.
Near-fail moments are more addictive than instant fail or no fail.

---

# Overhang Visual System

## Goal
The stack should visually communicate danger.

## Required behavior
Bad placements should visibly stick out.

When blocks land off-center:
- preserve visible overhang
- do not auto-correct alignment too much
- make the tower look precarious

## Why this matters
Players need to SEE:
- that they are in danger
- that their last mistake matters
- that the stack is becoming unstable

## Recommendation
Slight overhang exaggeration can help readability, but do not make it cartoony unless intentionally styled.

---

# Narrower Blocks Over Time

## Goal
Increase difficulty with height without changing the core loop.

## Recommended behavior
As height increases:
- block width decreases slightly
- or occasional narrower shapes appear

## Example curve
- heights 1–5: full width
- heights 6–10: 95%
- heights 11–15: 90%
- heights 16+: 85%

Alternative:
Introduce narrow block variants instead of shrinking all blocks.

## Recommendation
Use this carefully.
It is a strong lever, so apply only after speed/wobble tuning feels good.

---

# Recovery and Forgiveness

## Goal
The game should punish mistakes, but not kill the run too fast.

## Recommendation
Allow recovery through:
- perfect placements reducing instability
- small passive stability decay
- upgrades improving damping
- narrower danger windows early

## Important
One bad placement should be survivable.
Several bad placements in a row should be dangerous.

This creates fair challenge.

---

# Stability Upgrade System

## Current Problem
If stabilityMul is hardcoded, progression feels fake.

## Goal
Make the upgrade clearly useful.

## Required behavior
Player stability upgrades should influence one or more:
- wobble damping
- collapse threshold
- inherited instability reduction
- recovery speed

## Suggested effect options
### Option A
Reduce wobble accumulation

### Option B
Increase collapse tolerance slightly

### Option C
Increase wobble damping speed slightly

## Recommendation
Use a combination, but keep it readable.

### Example design
Each stability level:
- reduces instability added by 5 to 8 percent
- increases safe threshold by a small amount
- slightly improves recovery

Players should feel:
“my upgrade helped save that run”

---

# Reward Tuning

## Goal
Tie skill to reward.

## Recommendation
Better placements should give:
- more coins
- more combo / streak value
- more stability bonus
- stronger positive feedback

This reinforces:
- precision matters
- perfect placement matters
- risky survival is worth it

## Example reward multipliers
- PERFECT = 1.5x
- GREAT = 1.25x
- GOOD = 1.0x
- OFF-CENTER = 0.8x
- DANGEROUS = 0.6x

Tune as needed.

---

# Audio Tension Tuning

## Goal
Use sound to communicate risk.

## Recommended states
### Clean placement
- satisfying land
- mild success cue

### Imperfect placement
- slightly rougher contact
- subtle wobble creak

### Danger state
- more audible wobble creak
- tension-building low cue
- maybe light warning swell

### Collapse
- satisfying but clear fail payoff
- should make player want to retry

## Important
Keep this elegant.
This is suspense, not chaos.

---

# Camera and FX Tuning

## Goal
Use subtle visual reinforcement.

## Recommended effects
### Perfect placement
- tiny camera settle
- small reward pop
- light glow pulse

### Dangerous wobble
- subtle camera micro shake
- maybe slight zoom or tension emphasis
- slight dust or wobble highlight

### Collapse
- bigger camera reaction
- satisfying fall sequence
- strong restart motivation

## Important
Do not overdo camera shake.
Readability comes first.

---

# Recommended Difficulty Curve by Height

## Height 1–3
- forgiving
- slow swing
- low wobble penalty
- player learns

## Height 4–7
- noticeable challenge
- wobble matters
- bad drops create visible danger
- first failures possible

## Height 8–12
- speed and wobble pressure increase
- stack starts to look precarious
- recovery matters

## Height 13–20
- strong tension
- precision required
- good upgrades feel meaningful

## Height 20+
- high challenge
- survival feels impressive
- leaderboard / best score motivation is strong

---

# Suggested Tuning Order for Claude Code

## Phase 1 — Core Tension Fixes
Implement first:
1. escalating swing speed
2. tighter collapse threshold
3. actual stability upgrade use

These will create immediate improvement.

## Phase 2 — Real Stack Danger
Implement next:
4. wobble accumulation
5. wobble propagation
6. visible overhang

These make mistakes matter.

## Phase 3 — Advanced Difficulty Curve
Implement after feel is good:
7. narrower blocks or occasional harder shapes
8. danger window / recovery tuning
9. late-game polish

---

# Testing Goals

## A good build should produce:
- no failures for a decent player in first 3–5 placements
- occasional mid-game failures from sloppy stacking
- frequent near-fail moments by height 8–12
- meaningful skill difference between players
- noticeable value from stability upgrades

## A bad build would feel like:
- impossible too early
- random collapse
- still impossible to lose
- no visible consequence for mistakes
- upgrades that don’t matter

---

# Tuning Checklist

Claude Code should verify:
- swing speed clearly rises over time
- the player can lose by height 5–8 if stacking badly
- a single mistake is survivable
- repeated mistakes lead to danger
- stack visually communicates risk
- stability upgrades are noticeable
- the game creates one more try tension

---

# Acceptance Criteria

This tuning update is successful when:
- the game is still simple to understand
- the game now has real suspense
- the player cares about perfect placement
- visible overhang and wobble create tension
- collapse feels fair and earned
- upgrades feel meaningful
- replayability increases significantly

---

# Final Instruction

Turn this from a visual toy into a real tension game.

Do not overcomplicate the controls.
Do not make it brutally hard too early.

The correct target is:
- simple input
- readable danger
- escalating challenge
- fair failure
- irresistible retry loop

The player should feel:
- I almost lost
- I can do better
- one more run
