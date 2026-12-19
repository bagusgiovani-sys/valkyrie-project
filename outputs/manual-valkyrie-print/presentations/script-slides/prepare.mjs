import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const workspace = path.join(root, 'outputs/manual-valkyrie-print/presentations/script-slides');
const data = [
  { section:'THE LOST STORY · SCENE 1', title:'A rainforest home', image:'valky_story_02', cue:'Show scene 1: the rainforest home.', lines:[['ELEANOR','Once upon a time, a little binturong lived happily in the rainforest.'],['THORIQ','It loved eating figs and helped spread seeds for new trees to grow.']] },
  { section:'THE LOST STORY · SCENE 2', title:'The forest burns', image:'valky_story_03', cue:'Show scene 2: the forest after the fire.', lines:[['THORIQ','But one day, a terrible fire destroyed its home.'],['ELEANOR','The little binturong had nowhere to go. A tear rolled down its face.']] },
  { section:'THE LOST STORY · SCENE 3', title:'The hidden Yggdrasil', image:'yggdrasil_painted', cue:'Show scene 3: the pyramid and tree.', lines:[['ELEANOR','Meanwhile, two explorers discovered an ancient pyramid hidden deep in the forest.'],['THORIQ','At the top stood a mysterious tree called Yggdrasil, hiding a forgotten guardian.']] },
  { section:'THE LOST STORY · SCENE 4', title:'VALKYRIE awakens', image:'valky_story_01', cue:'Show scene 4: the guardian awakens.', lines:[['THORIQ','When the binturong’s tear touched Yggdrasil’s roots, the ancient tree began to glow.'],['ELEANOR','The guardian of the rainforest finally awakened!'],['BOTH','VALKYRIE!']] },
  { section:'THE LOST STORY · SCENE 5', title:'A home reborn', image:'valky_story_06', cue:'Show scene 5: the forest has hope again.', lines:[['ELEANOR','With VALKYRIE’s help, the explorers began restoring the forest.'],['THORIQ','New trees began to grow, and the little binturong had hope again.'],['BOTH','When nature cries, the guardian awakens!']] },
  { section:'OUR PRESENTATION · 1', title:'Meet our team', image:'valky_story_12', cue:'Move to the model and greet the reviewers.', lines:[['ELEANOR','Hello! I’m Eleanor.'],['THORIQ','And I’m Thoriq. We are Team VALKYRIE!'],['ELEANOR','Our story is imaginary, but the binturong and fig trees are real!']] },
  { section:'OUR PRESENTATION · 2', title:'Plants and animals belong together', image:'valky_story_02', cue:'Point to the binturong and fig tree.', lines:[['THORIQ','Binturongs eat figs and help spread fig seeds. Both plants and animals are part of rainforest biodiversity.'],['ELEANOR','When a rainforest is damaged, animals can lose their homes and food. We wondered: how could we help?']] },
  { section:'OUR PRESENTATION · 3', title:'Our idea: VALKYRIE', image:'lesson6_07', cue:'Point to the drone and rainforest model.', lines:[['THORIQ','Our idea is VALKYRIE, a drone that could help spread fig seeds and fruit to support the binturong’s habitat.'],['ELEANOR','This is our LEGO rainforest. This is the Explore Set tree, and this is our VALKYRIE drone.']] },
  { section:'OUR PRESENTATION · 4', title:'The scanner and the code', image:'lesson6_17', cue:'Point to the color sensor, motor and flap.', lines:[['THORIQ','In our model, the scanner reads colors that stand for different choices. Our code tells VALKYRIE what to drop.'],['ELEANOR','When the scanner sees [SEED COLOR], the code tells the motor to move the flap and drop a seed.']] },
  { section:'OUR PRESENTATION · 5', title:'Watch the flap move!', image:'lesson6_07', cue:'Run the program and show the actual model.', lines:[['THORIQ','When it sees [FRUIT COLOR], the code tells it to drop a fruit. Watch our flap move!'],['ELEANOR','Our model uses colors to represent the choices. In a real rainforest, experts would need to choose suitable places and check the conditions.']] },
  { section:'OUR PRESENTATION · 6', title:'People who study plants', image:'valky_story_11', cue:'Point to the rainforest researcher or tool.', lines:[['THORIQ','A botanist studies plants and could help choose suitable fig trees and places to grow them.'],['ELEANOR','Our poster shows what we learned, what we built, and our team journey.']] },
  { section:'OUR PRESENTATION · 7', title:'We worked together', image:'lesson6_11', cue:'Point to your poster and the team’s work.', lines:[['THORIQ','We worked together by sharing ideas, taking turns, and helping each other.'],['ELEANOR','I helped by [ELEANOR’S REAL CONTRIBUTION].'],['THORIQ','I helped by [THORIQ’S REAL CONTRIBUTION].']] },
  { section:'OUR PRESENTATION · 8', title:'Test, improve, share!', image:'valky_story_12', cue:'Show the part you tested and improved.', lines:[['THORIQ','We tested [ONE REAL TEST] and improved [ONE REAL CHANGE].'],['ELEANOR','We learned that protecting a rainforest means thinking about plants and animals together.'],['BOTH','Thank you for listening! Do you have any questions?']] },
];
await fs.mkdir(path.join(workspace, 'slides'), { recursive:true });
await fs.mkdir(path.join(workspace, 'output'), { recursive:true });
await fs.writeFile(path.join(workspace, 'data.json'), JSON.stringify(data, null, 2));
await fs.writeFile(path.join(workspace, 'profile-plan.txt'), 'Create mode; consumer-retail / child-friendly learning. Printable independent A4 landscape script pages. Existing project artwork only. Large readable speaker labels and dialogue.');
await fs.writeFile(path.join(workspace, 'claim-spine.txt'), 'Five established story scenes followed by the two-child team presentation: biodiversity, challenge, idea, model, sensor, code, motor, real-world connection, poster, teamwork, testing and learning.');
await fs.writeFile(path.join(workspace, 'design-system.txt'), 'A4 landscape 1400x990. White paper; forest green headings; rust speaker labels; warm green accents. One short scene per page. Large editable script text and project-supplied illustration.');
await fs.writeFile(path.join(workspace, 'contact-sheet-plan.txt'), 'Five story scene pages, then eight presentation pages. Consistent typography and numbered independent sheets support printing and rehearsal.');
for (let i=0;i<data.length;i++) {
  const n=String(i+1).padStart(2,'0');
  await fs.writeFile(path.join(workspace,'slides',`slide-${n}.mjs`), `export { default } from '../slide-template.mjs';\n`);
}
console.log(`Prepared ${data.length} pages in ${workspace}`);
