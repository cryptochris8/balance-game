# Stack Balance Game — Advanced Tuning File (Claude Code)

## Goal
Tune the Stack Balance Game so it feels:
- simple to understand
- tense to play
- fair to fail
- addictive to retry

This file defines practical tuning targets for:
- swing speed
- wobble
- collapse thresholds
- combo/perfect rewards
- progression pacing
- visual tension
- session feel

This game should be easy to start and hard to master.

---

# Core Feel Targets

## Desired player emotion curve
- first few drops: confidence
- mid run: tension
- later run: visible danger
- near collapse: panic / focus
- after fail: immediate retry urge

## Not acceptable
- impossible too early
- too forgiving forever
- no visible risk
- random collapses
- purely decorative stacking

---

# Difficulty Curve by Height

## Height 1–3
Purpose:
- teach the mechanic
- build confidence

Targets:
- very forgiving timing
- low wobble amplification
- collapse extremely unlikely

## Height 4–7
Purpose:
- introduce real danger

Targets:
- more visible wobble
- sloppy placements matter
- first failures possible

## Height 8–12
Purpose:
- main addiction zone

Targets:
- increasingly risky
- overhang visibly scary
- recovery still possible with skill

## Height 13–20
Purpose:
- reward mastery

Targets:
- strong speed increase
- instability accumulates
- perfect placements feel crucial

## Height 20+
Purpose:
- prestige / best-score chase

Targets:
- intense but readable
- survival feels impressive
- mistakes are costly

---

# Swing Speed Tuning

## Recommended formula
swingSpeed = baseSwingSpeed + (height * swingSpeedGrowth)

## Suggested starting values
- baseSwingSpeed = 1.0
- swingSpeedGrowth = 0.06
- swingSpeedMax = 2.0

## Suggested feel checkpoints
- height 1 = 1.0
- height 5 = 1.3
- height 10 = 1.6
- height 15 = 1.9
- cap around 2.0

## Notes
- keep early game readable
- do not jump suddenly
- smooth increase feels best

---

# Swing Amplitude Tuning

## Recommended formula
swingAmplitude = baseAmplitude + min(height * amplitudeGrowth, amplitudeCap)

## Suggested starting values
- baseAmplitude = 1.0
- amplitudeGrowth = 0.015
- amplitudeCap = 0.25

## Suggested feel checkpoints
- height 1 = 1.0
- height 10 = 1.15
- height 20 = 1.25

## Notes
- amplitude should support tension, not chaos
- speed should do more work than amplitude

---

# Placement Thresholds

These should be based on normalized horizontal offset from stack center.

## Suggested thresholds
- PERFECT: <= 0.06
- GREAT: <= 0.14
- GOOD: <= 0.24
- OFF_CENTER: <= 0.38
- DANGEROUS: > 0.38

## Notes
- PERFECT should feel earned
- DANGEROUS should really matter
- tune these by visual feel on device

---

# Reward Multipliers by Placement

## Suggested multipliers
- PERFECT = 1.5x
- GREAT = 1.25x
- GOOD = 1.0x
- OFF_CENTER = 0.8x
- DANGEROUS = 0.6x

## Bonus rules
PERFECT should also:
- reduce instability slightly
- extend combo more strongly
- trigger stronger feedback

---

# Wobble System

## Core principle
Wobble must be:
- visible
- meaningful
- cumulative
- recoverable if the player improves

## Recommended components
Each placed block should track:
- localTilt
- inheritedInstability
- overhangOffset
- settleVelocity

## Wobble added per placement tier
- PERFECT = +0.02
- GREAT = +0.05
- GOOD = +0.10
- OFF_CENTER = +0.18
- DANGEROUS = +0.30

These are starting points, not absolutes.

---

# Wobble Propagation

## Goal
Bad drops should affect lower blocks.

## Recommended propagation multipliers
- placed block = 1.0x wobble addition
- block below = 0.60x
- next below = 0.35x
- next below = 0.20x
- deeper = 0.10x or less

## Notes
- keeps mistakes meaningful
- makes stack feel alive
- creates cascading instability

---

# Wobble Damping / Recovery

## Goal
Allow recovery, but not instantly.

## Suggested damping rules
- baseDamping = 0.92 per second feel equivalent
- increased damping for better upgrades
- PERFECT placements reduce current instability slightly

## Recovery on good placement
- PERFECT reduces total instability by 0.08
- GREAT reduces total instability by 0.04
- GOOD no bonus reduction
- OFF_CENTER / DANGEROUS add instability only

This lets skilled players stabilize the tower.

---

# Collapse Threshold

## Goal
Failure should be possible by height 5–8 with repeated sloppy play.

## Suggested threshold model
collapseRiskScore = totalInstability + overhangWeight + tiltWeight

## Suggested starting threshold
- collapseThreshold = 1.0

## Danger zone
- warning state starts at 0.72
- severe danger at 0.86
- collapse likely above 1.0 if not recovered

## Notes
Do not insta-fail the exact moment danger starts.
Let the player briefly see and feel danger.

---

# Near-Fail Window

## Purpose
Create addictive “I almost lost” moments.

## Behavior
When danger score exceeds warning state:
- stronger wobble
- subtle tension audio
- slight camera emphasis
- maybe slow a tiny bit for readability

If the next placement is strong:
- tower can recover

If the next placement is bad:
- collapse likely follows

## Target
Players should frequently survive with skill, not luck.

---

# Overhang Rules

## Goal
Risk should be visible.

## Recommended rules
- preserve actual offset visually
- do not auto-center blocks
- let stack silhouette look increasingly unsafe
- slight overhang exaggeration is okay if subtle

## Notes
This is one of the most important retention features.
Players need to see that the tower is in danger.

---

# Block Size Progression

## Goal
Increase difficulty without changing the core loop.

## Recommended width progression
- heights 1–5: 100%
- heights 6–10: 96%
- heights 11–15: 92%
- heights 16–20: 88%
- heights 20+: 85%

## Alternative
Keep same size most of the time, but introduce:
- occasional narrow block variants
- premium / special shapes

## Recommendation
Use mild size reduction only after wobble tuning feels good.

---

# Combo System

## Goal
Reward consistency without overshadowing the core tension.

## Recommended combo rule
Combo increases when placement tier is:
- PERFECT
- GREAT
- GOOD

Combo breaks on:
- collapse
- optional hard miss
- maybe DANGEROUS if desired later

## Suggested combo multiplier
comboMultiplier = 1.0 + (comboCount * 0.05)
cap around 1.5x to 1.75x for early versions

## Notes
Keep this modest.
The main reward is tension + survival, not giant numbers alone.

---

# Perfect Placement Feedback

## PERFECT should do all of this
- stronger land sound
- snap/settle feel
- quick glow pulse
- combo bump
- slight instability reduction
- PERFECT text
- tiny satisfying camera settle

This is your skill fantasy.

---

# Audio Tension States

## Safe state
- normal placement audio
- mild wobble cues only

## Warning state
- more audible creak / sway
- slight low tension tone possible

## Danger state
- wobble audio more pronounced
- subtle heartbeat/tension swell optional
- do not overdo

## Collapse
- satisfying fail sound
- clean reset prompt
- immediate retry energy

---

# Camera Feedback

## Safe placements
- almost no movement
- maybe tiny settle on PERFECT

## Warning wobble
- subtle camera micro-react
- no chaotic shake

## Danger wobble
- slightly more noticeable motion
- maintain readability

## Collapse
- strongest camera feedback
- short and satisfying
- then fast reset

---

# Coin Reward Pacing

## Suggested baseline
- Common placement reward stays modest
- Height milestones give burst rewards
- PERFECT placements matter financially

## Example milestone rewards
- height 5 bonus
- height 10 bonus
- height 15 bonus
- height 20 bonus

This gives players mid-run goals.

---

# Progression Upgrade Hooks

## Stability upgrade should affect
- wobble added per bad placement
- damping speed
- collapse threshold slightly

## Suggested per-level effect
Each stability level:
- reduces instability gain by 5%
- increases damping by 2%
- increases threshold by 1–2%

## Important
Must be noticeable.
Fake progression kills long-term retention.

---

# Session Target Metrics

## Early players
- average runs: short
- first fail: around height 5–8 if sloppy
- first wow I almost lost moment: around height 6–10

## Better players
- stable survival to 10–15 with good timing
- prestige feel above 20

---

# Recommended Tuning Order

## Phase 1
- swing speed scaling
- collapse threshold tightening
- stability upgrade wiring

## Phase 2
- wobble accumulation
- wobble propagation
- overhang visual emphasis

## Phase 3
- size reduction / hard block variants
- near-fail polish
- milestone polish

---

# QA Checklist

Claude Code should verify:
- player almost never fails in first 3 placements
- player can fail around 5–8 with poor play
- player can recover from one bad placement
- repeated bad placements are dangerous
- overhang looks scary
- PERFECT feels valuable
- upgrades matter
- game creates immediate retry urge

---

# Acceptance Criteria

This tuning is successful when:
- the game is still easy to understand
- tension rises naturally
- stack danger is visible
- failures feel fair
- the run gets harder with height
- the player wants one more try immediately after collapse

---

# Final Instruction

Tune this as a tension game, not a decorative stack toy.

The win condition is:
- visible danger
- escalating challenge
- skillful recovery
- fair collapse
- immediate retry energy
