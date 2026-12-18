# VALKYRIE — AI-Assisted Canopy Seed-Placement Drone

> **FLL Explore BIOGLOW | Lesson-plan source brief | Version 1.0**
>
> **Scope note:** This document follows the latest requested **seed-placement** version of VALKYRIE. In earlier discussions, seed placement was called **FREYR**, while **VALKYRIE** referred to an acoustic-monitoring drone. This document intentionally covers **one project only: identifying candidate canopy sites and placing seeds**. It does not include acoustic surveillance.

## 1. Project at a Glance

- **Guiding question:** How could a robot help conservationists place native seeds in suitable rainforest tree locations?
- **Living thing:** Hemi-epiphytic rainforest fig trees (*Ficus* species).
- **Related animal:** Binturong (*Arctictis binturong*), which disperses fig seeds.
- **Biodiversity theme:** Plant–animal relationships, seed dispersal, and forest regeneration.
- **Proposed technology:** Camera-assisted site selection, branch-gripping robot, seed dispenser.
- **Student model:** Stationary LEGO drone representation with two motorized functions, built in a LEGO rainforest scene.
- **Age approach:** Hands-on, simplified for FLL Explore students; children explain what they actually built.
- **Suggested schedule:** Eight lessons of 60 minutes each; adapt to team readiness.
- **Outcome:** LEGO team model, tested mechanism, engineering notes, team poster, and short festival explanation.

## 2. Why This Problem Matters

Some fig species begin growing as seedlings on other trees rather than directly in the forest soil.
Their seeds may establish in certain canopy microsites, including tree forks where debris and moisture can collect.
Binturongs eat figs and help move their seeds through the rainforest.
When habitats and animal seed-dispersal relationships are disrupted, natural regeneration may be affected.

**Student-friendly problem statement:**
> Some fig seeds need to reach the right place high in the rainforest. Animals help carry them there, but what if this process is interrupted? Could a robot help conservationists place seeds more carefully?

**Science boundary:** Placing a seed is not proof it will germinate. Species choice, seed preparation, moisture, substrate, season, and expert ecological assessment all matter.

## 3. Research Discoveries

1. Some hemi-epiphytic figs germinate in the canopy and later develop roots toward the ground.
2. Binturongs consume figs and disperse seeds through their droppings.
3. In a Borneo study, 47.2% of recorded binturong seed-deposition sites were tree forks, 30.6% branches, and 19.4% epiphytic mats.
4. The same study found that 73.3% of observed hemi-epiphytic fig saplings were located in tree forks.
5. Tree forks are not automatically suitable: a botanist must assess the particular tree, plant species, and growing conditions.
6. Existing drone research has demonstrated precision seed drops for *ground-level* restoration, not confirmed canopy fig establishment.
7. Research prototypes have demonstrated drones that can grip branches to stop hovering.

**Discussion question:** If a seed lands in the wrong place, what might happen? What would make one site better than another?

## 4. What VALKYRIE Would Do (Full-Scale Concept)

1. **Observe:** A camera records candidate tree forks or branch locations.
2. **Recommend:** A proposed AI system ranks *pre-approved* candidate sites from its observations.
3. **Verify:** A conservation expert approves the seed species and placement location.
4. **Approach:** The hypothetical drone moves to a safe position near the target branch.
5. **Grip:** A top-mounted robotic claw attaches to a suitable supporting branch, allowing stable positioning.
6. **Dispense:** A separate dispenser below the drone releases one prepared seed or seed capsule toward the target microsite.
7. **Record:** The system logs the location for later checking and monitoring.
8. **Continue:** The drone releases its grip and proceeds only if it is safe to do so.

**Important geometry:** The gripping branch is the *support*; the seed target is a reachable tree fork or catch area below the dispenser. They are not necessarily the same point.

**Not claimed:** A flight-capable LEGO drone, proven AI species identification, certified safe wildlife operation, successful real-world canopy regeneration, or guaranteed solar power.

## 5. LEGO Model — A Practical Explore Build

### Model components

- LEGO rainforest on the **official Explore mat**.
- **All required Explore Set parts**, arranged in the team's scene.
- One student-designed fig tree or rainforest animal.
- A LEGO botanist or restoration ecologist minifigure/representation.
- A model research tool such as a camera, GPS station, or field notebook.
- One recognizable drone body with four **nonpowered** model propellers.
- A LEGO Education SPIKE Essential hub and motor mechanism(s).
- A **top-mounted claw** that grips a sturdy horizontal LEGO branch.
- An **underside dispenser** that releases small LEGO 'seed' pieces into a marked tree fork/cup.
- Optional decorative solar panel (concept illustration only; not a functional charger).

### Recommended mechanical approach

**Mechanism A — Branch gripping (essential):**
- One SPIKE Essential motor drives a gear or linkage that opens and closes a claw.
- The students manually position the LEGO drone at a branch, then activate the claw.
- The grip must hold the model's weight *only if testing shows it is safe and reliable*.
- If a free-hanging version is unreliable, add a hidden supporting stand and explain that the claw is a prototype mechanism.

**Mechanism B — Seed dispensing (extension):**
- A second motor turns a simple wheel, gate, or sliding part below a small seed hopper.
- Each activation should release **one** small LEGO element into a target cup.
- Keep the 'seeds' as LEGO parts, not real seeds, to maintain a LEGO-only team model.

**SPIKE Essential constraint:** The hub has two connection ports. Start with one functional claw, then add the dispenser after the grip works reliably.

### Demonstration sequence

1. Show two LEGO tree locations: an unsuitable spot and a selected target fork.
2. Explain that the selected location is **pretend expert-approved**, not recognized by the LEGO model itself.
3. Position the drone under its supporting branch; open the top-mounted claw.
4. Run the claw motor to close and hold the branch.
5. Run the dispenser motor to drop **one** LEGO seed into the target.
6. Open the claw and remove the model by hand.
7. Explain which full-scale functions (flight and AI) are conceptual.

## 6. AI Learning Component (Optional, Separate from LEGO)

**Question:** How might a computer help choose where to investigate?

- Create photographs of three *model* locations, with labels assigned by the teacher: `review`, `not suitable`, `potential target`.
- Compare visible features: presence of a fork, obstruction, apparent surface material, and camera visibility.
- Students make their own observations before viewing a simple rule-based or teacher-assisted classifier.
- Explain that an image alone cannot determine real seed viability or safe planting conditions.
- If no camera AI is built, show a **paper decision chart** and identify automatic AI recognition as a future idea.

**Avoid:** Telling judges the model 'uses AI' unless the children can demonstrate an actual implemented AI feature.

## 7. Learning Objectives

By the end, students should be able to:

- Describe one plant–animal relationship involving figs and seed-dispersing animals.
- Explain why location matters for some fig seedlings.
- Identify a rainforest conservation career and the tools that person uses.
- Distinguish a research fact from a proposed robot capability.
- Build and explain at least one motorized LEGO mechanism.
- Write, test, and improve a simple SPIKE Essential program.
- Collect basic test data and propose a design change.
- Collaborate and describe each student's contribution.
- Explain why the robot would support—not replace—wildlife conservation.

## 8. Eight-Lesson Teaching Sequence

| Lesson | Focus | Student activities | Evidence / output |
|---|---|---|---|
| 1 | Rainforest ecology | Explore rainforest layers; meet fig trees and binturongs; draw the seed journey | One-page discovery sketch |
| 2 | Identify the problem | Compare seed landing spots; identify constraints and brainstorm | Problem statement + sketches |
| 3 | Design the solution | Plan drone, top claw, bottom dispenser, and rainforest scene | Labeled prototype drawing |
| 4 | Build claw prototype | Explore motor, gears, grip force, open/close code | Working first mechanism |
| 5 | Test and iterate | Test different LEGO branch widths; strengthen claw or support | Test table + improvement |
| 6 | Seed dispenser | Build hopper and gate; test dropping one LEGO seed | Working dispenser or manual fallback |
| 7 | Integrate and explain | Combine model, Explore Set, biodiversity tools, job; rehearse demo | Complete LEGO model |
| 8 | Poster and sharing | Show discoveries, teamwork, coding, tests, and improvements | Completed poster + presentation |

**Timing suggestion per lesson:** 10 min hook/review, 15 min research or design, 25 min building/testing, 10 min reflection. Adjust as needed.

## 9. Experiments and Simple Data Tables

### Experiment A — Claw gripping

**Question:** Can the claw close around different branch sizes without slipping?

| Branch | Attempt 1 | Attempt 2 | Attempt 3 | Improvement idea |
|---|---|---|---|---|
| Thin | | | | |
| Medium | | | | |
| Thick | | | | |

Record `success`, `slip`, or `could not close`.

### Experiment B — Dispensing

**Question:** Does one motor activation release exactly one LEGO seed?

| Trial | Seeds released | Target hit? | Notes |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |

**Compare:** Before improvement vs. after improvement. Students should explain what they changed and why.

## 10. SPIKE Essential Coding Outline

### Claw example

```text
When program starts:
    Open claw slowly (short motor movement)
    Pause so student can position the model
    Close claw slowly (limited movement)
    Stop motor
    Pause for demonstration
    Open claw slowly
```

### Dispenser example

```text
When button or run command is activated:
    Turn dispenser gate one calibrated step
    Stop motor
    Check whether one LEGO seed was released
```

**Coach note:** Calibrate motor angles and direction on the *actual build*; there is no universal angle that fits every LEGO claw or gate.

## 11. Careers and Technologies

| Career | Uses | Relevance to VALKYRIE |
|---|---|---|
| Botanist | Plant observations, microscopes, moisture measurements, GPS | Determines which fig seeds and growing sites may be suitable |
| Forest restoration ecologist | GIS maps, drones, field surveys, monitoring plots | Decides where restoration is needed and measures success |
| Robotics engineer | Motors, gears, grippers, coding | Designs the claw and dispenser mechanisms |
| Computer vision engineer | Cameras, labeled images, image analysis | Researches site-assessment assistance; not a replacement for ecologists |

## 12. Official FLL Explore Alignment

The uploaded **BIOGLOW Explore Engineering Notebook** specifies that the team model:

- Includes **all parts of the Explore Set and mat**.
- Uses **only LEGO elements** in the team model.
- Uses **SPIKE Essential to motorize any part** of the model.
- Features a team-designed plant or animal, a rainforest-related job, and biodiversity-study technology.

The team also creates a poster showing **teamwork**, **what it learned about biodiversity**, and **what it built**.
The reviewer sheet asks students to describe the model, identify its moving part(s), and explain how they coded it.

**Practical reminder:** An attractive generated robot illustration is a *concept visual*, not proof that the final model was assembled from actual LEGO components.

## 13. Poster and Festival Talking Points

- **Discovery:** Why fig seeds and binturongs are connected.
- **Problem:** Some seeds need to reach suitable canopy locations.
- **Idea:** VALKYRIE could help experts carry out carefully chosen seed placements.
- **Model:** Point out the top claw, lower dispenser, motor, LEGO tree, and research tool.
- **Live demonstration:** Open → grip → dispense → release.
- **Testing:** Show one failed attempt, the improvement, and the new result.
- **Team journey:** Each child explains their own contribution.
- **Limitation:** Our LEGO prototype doesn't fly, autonomously detect sites, or prove seed germination.

## 14. Materials and Preparation Checklist

- [ ] Official FLL Explore BIOGLOW Set **and mat**
- [ ] LEGO Education SPIKE Essential hub, motor(s), and appropriate LEGO parts
- [ ] Stable LEGO tree, horizontal branch, and target fork/cup
- [ ] Small LEGO seed pieces and a secure hopper
- [ ] Tablet/computer with SPIKE programming app
- [ ] Engineering notebook, pencils, simple experiment table
- [ ] Printed biological references and student-friendly illustrations
- [ ] Poster board or agreed poster format
- [ ] Adult supervision for heavier or suspended model sections

## 15. Research and Source List

**Biology:** Nakabayashi et al. (2019), *Limited directed seed dispersal in the canopy as one of the determinants of the low hemi-epiphytic figs' recruitments in Bornean rainforests*, PLOS ONE. https://doi.org/10.1371/journal.pone.0217590

**Forest regeneration:** Fricke et al. (2025), *Seed dispersal disruption limits tropical forest regrowth*, PNAS. https://doi.org/10.1073/pnas.2500951122

**Robotic seeding inspiration:** Precision seed-dropping research for forest restoration (2026). https://doi.org/10.1002/rob.70344 — **not evidence of successful canopy fig placement**.

**Branch-perching inspiration:** Aerial tactile perching research (2026). https://doi.org/10.1038/s44182-026-00109-9

**Official team-model and poster requirements (uploaded PDFs):**
- `FLL_Explore_EN_2026.pdf`, printed pages 23–25.
- `FLL_Explore_TMG_2026.pdf`, team-model, poster, and festival preparation sections.
- `fll-explore-reviewing-sheet-bioglow.pdf`, team poster and team model prompts.

## 16. Suggested Next Deliverable

Convert each lesson in Section 8 into a one-page teaching plan with **learning objective, teacher script, inquiry questions, LEGO task, coding task, differentiation, assessment, and homework**. Preserve students' choice and discovery rather than prebuilding the finished robot for them.
