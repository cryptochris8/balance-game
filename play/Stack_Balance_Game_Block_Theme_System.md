# Stack Balance Game — Block Theme, Skin, Unlock, and Monetization System (Claude Code)

## Goal
Turn the block visuals into a real progression, identity, and monetization layer without changing core physics.

The key strategy:
- same basic collision shape
- different visual identity
- different audio identity
- different FX identity
- same readable gameplay

This preserves:
- simplicity
- tuning consistency
- fast development
- content scaling speed

---

# Core Principle

Keep the block shape consistent enough for fair physics.

Differentiate through:
- texture
- material
- color
- slight silhouette detail
- sound
- FX
- unlock status
- rarity / presentation

This is the correct approach for mobile content scaling.

---

# Theme System Structure

Each theme should define:
- themeId
- displayName
- visualStyle
- texture/material setup
- impactAudioProfile
- wobbleAudioProfile
- perfectPlacementFx
- collapseFx
- unlockMethod
- rarityTier
- optional coinBonus or cosmetic-only flag

Claude Code should implement this as a data-driven theme registry.

---

# Theme Philosophy

Themes should make the game feel fresh without changing:
- block footprint
- balance readability
- fairness

A theme should answer:
What kind of tower am I building right now?

---

# Recommended Launch Theme Set

## 1. Classic Block
### Role
Default starter theme

### Look
- simple neutral block
- clean and readable

### Audio
- neutral placement thud

### FX
- minimal

### Unlock
- default

---

## 2. Wooden Crate
### Role
Early unlock

### Look
- crate texture
- subtle wood grain
- slightly rustic

### Audio
- hollow wood thud
- wood creak wobble

### FX
- tiny dust motes on landing
- wood splinter accent on collapse

### Unlock
- early progression or low coin unlock

---

## 3. Gift Box / Present
### Role
Fun novelty unlock

### Look
- bright wrapping
- ribbon detail
- celebratory color palette

### Audio
- softer padded thump
- playful wobble cue

### FX
- sparkle confetti accent on PERFECT
- light festive burst on milestone

### Unlock
- early-mid progression
- event-friendly

---

## 4. Stone / Brick
### Role
Heavier-feeling theme

### Look
- masonry / marble / stone
- more grounded visual weight

### Audio
- heavier contact
- denser wobble rumble

### FX
- tiny dust chips
- heavier collapse feel

### Unlock
- mid progression

---

## 5. Ice Block
### Role
Cool premium-feeling theme

### Look
- frosted / cracked ice
- subtle translucency if affordable
- cold blue tones

### Audio
- icy tap
- subtle glassy wobble

### FX
- shimmer on PERFECT
- icy sparkle accent
- cool-toned collapse shards

### Unlock
- mid-late progression or ad unlock

---

## 6. Neon Block
### Role
High-appeal flashy theme

### Look
- dark body with glowing edges
- cyber / arcade feeling

### Audio
- clean digital click
- synthetic wobble tone

### FX
- glow pulse on PERFECT
- neon streak on combo
- luminous collapse accents

### Unlock
- premium-feeling unlock
- shop favorite

---

## 7. Glass / Crystal
### Role
Rare stylish theme

### Look
- crystal body
- elegant highlights
- premium readability

### Audio
- delicate hard contact
- glassy tension cue

### FX
- bright reflective pulse
- classy shard-like collapse accent

### Unlock
- late progression or premium pack

---

## 8. Meme Cube
### Role
Novelty / viral theme

### Look
- emoji / number / brainrot textures
- funny but still readable

### Audio
- goofy land sound
- meme-specific wobble cue optional

### FX
- exaggerated color pop
- rare funny voice trigger

### Unlock
- meme pack unlock
- event or ad unlock

---

# Unlock Strategy

## Goal
Create steady visual progression and reasons to keep playing.

## Recommended order
- Classic = default
- Wooden Crate = first unlock
- Gift Box = early unlock
- Stone = early-mid unlock
- Ice = mid unlock
- Neon = mid-late unlock
- Glass/Crystal = late unlock
- Meme Cube = special/event unlock

## Rule
A new theme should unlock often enough to feel motivating, but not so fast that the shop feels empty.

---

# Unlock Methods

Claude Code should support multiple unlock types.

## 1. Coin Unlock
Player spends coins to unlock theme permanently.

## 2. Progression Unlock
Unlocked by reaching:
- height milestones
- streak milestones
- total placements
- challenge completion

## 3. Rewarded Ad Unlock
Player watches ad to unlock theme temporarily or permanently depending on design.

## 4. Premium Unlock
Theme included in IAP bundle.

## 5. Event Unlock
Limited-time availability for retention spikes.

---

# Theme Rarity Tiers

## Common
- Classic
- Wooden Crate

## Uncommon
- Gift Box
- Stone

## Rare
- Ice
- Neon

## Premium / Special
- Glass/Crystal
- Meme Cube
- event themes

These tiers should influence:
- price
- presentation
- shop placement
- reward excitement

---

# Visual Identity Rules

## Requirement
Every theme must remain readable at gameplay distance.

## Good
- bold texture differences
- clear color identity
- controlled detail
- strong silhouette readability

## Avoid
- overly noisy textures
- visually confusing tops
- patterns that hide alignment
- overly dark surfaces that reduce gameplay clarity

This game needs visibility first, style second.

---

# Audio Identity Rules

Themes should feel different even with the same physics.

## Example mapping
- Classic = neutral
- Wood = hollow / organic
- Present = soft / festive
- Stone = heavier / solid
- Ice = crisp / glassy
- Neon = digital / synthetic
- Glass = refined / bright
- Meme = goofy / exaggerated

Claude Code should map theme audio by category, not per-file only.

---

# FX Identity Rules

Each theme can have slight FX flavor, but do not overcomplicate.

## PERFECT effects
- Classic = small glow
- Wood = dust pulse
- Present = confetti sparkle
- Stone = dust chip burst
- Ice = blue shimmer
- Neon = glow ring
- Glass = bright flash
- Meme = funny pop / weird pulse

## Collapse effects
- keep gameplay readable
- flavor collapse slightly
- do not hide physics

---

# Theme-Based Monetization

## Suggested monetization roles

### Cosmetic themes
Purely visual/audio feel, no stat advantage.
Safest default.

### Premium-feeling themes
Can be sold as:
- coin unlocks
- IAP pack bundle
- rewarded unlocks

### Special event themes
Used to:
- bring players back
- rotate featured content
- support seasonal drops

## Recommendation
Start mostly cosmetic.
Do not make paid themes unfair.

---

# Optional Theme Bonuses

Use carefully.

## Safe cosmetic-only default
No stat bonuses.
Best for fairness.

## Optional very small perks
If used, keep bonuses tiny:
- +2% coin gain
- slightly better milestone reward
- tiny cosmetic combo bonus

## Avoid
- major physics advantages per theme
- pay-to-win stability through cosmetics

If gameplay stats are affected, that should be a different upgrade system, not the visual theme itself.

---

# Theme Shop Design

## Recommended shop sections
- Owned
- Available
- Rare
- Event / Special

Each theme card should show:
- preview
- name
- rarity
- price / unlock condition
- selected state

## Recommendation
Keep previews large and readable.
This is a visual product.

---

# Theme Preview System

Before purchase/unlock, Claude Code should support:
- 3D preview spin if easy
or
- clean card preview
or
- live tower preview in a controlled scene

For MVP, card preview is enough.

---

# Data Structure

Suggested registry fields:
- id
- displayName
- rarity
- texturePath
- materialConfig
- audioProfile
- perfectFxProfile
- collapseFxProfile
- unlockType
- unlockCost
- unlockRequirement
- isEventOnly
- isPremium
- isSelected

---

# Recommended Theme Packs

Claude Code can group themes into packs later.

## Pack A — Foundations
- Classic
- Wooden Crate
- Stone

## Pack B — Celebration
- Gift Box
- Holiday Present
- Birthday Box

## Pack C — Premium Glow
- Ice
- Neon
- Crystal

## Pack D — Meme Pack
- Emoji Cube
- Number Cube
- Brainrot Cube

These packs help future monetization.

---

# Integration Rules

Claude Code should:
- keep physics identical or near-identical across themes
- keep top-face readability high
- make theme swap instant and safe
- store selected theme in persistent save data
- make adding a new theme mostly data-driven

---

# Save Data

Store:
- unlockedThemes
- selectedTheme
- temporaryEventUnlocks if any
- themeShopSeen state optional

---

# Recommended Implementation Order

## Phase 1
- Classic
- Wooden Crate
- Gift Box
- theme selection persistence

## Phase 2
- Stone
- Ice
- Neon

## Phase 3
- Crystal / Glass
- Meme Cube
- event systems

---

# Testing Goals

Claude Code should verify:
- all themes remain readable
- theme audio differences are noticeable
- switching themes does not affect physics unfairly
- shop flow is clean
- unlock cadence feels motivating
- players feel visual progression over time

---

# Acceptance Criteria

This system is successful when:
- the game feels more content-rich without needing new physics objects
- themes create meaningful progression and personalization
- players want to unlock the next visual set
- monetization options become clearer
- the game stays readable and fair

---

# Final Instruction

Use block themes as a content multiplier.

The correct strategy is:
- same reliable shape
- different look, sound, and feel
- frequent unlock motivation
- cosmetic identity without physics chaos

Players should feel:
- I want that next theme
- this tower looks better now
- my stack has personality
