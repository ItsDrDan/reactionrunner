// Builds ART-PROMPTS.md (one ready-to-paste ChatGPT prompt per picture) and art-prompts.json from the list below.
// node tools/art-prompts.js
const fs=require('fs'),path=require('path');
const STYLE='Flat cartoon style: thick dark-navy outlines, bright flat colors with simple shading, small white four-point sparkles. The setting is a bright, friendly chemistry lab turned into a running track: a long cream-and-tan checkerboard lab bench running into the distance, glassware on the sides, sky-blue windows. Accent colors: coral, sky blue, mint, gold, lavender. No words, letters, numbers or chemical formulas anywhere in the picture. Friendly and full of energy, never scary. Keep the main subject centered with a little empty space around it.';
const FIZZ='Fizz: a clear glass Erlenmeyer flask with a thick sky-blue outline, about half full of bubbly mint-green liquid, with a dark navy band around her neck like a sweatband. Big friendly eyes and a determined grin on the glass just above the liquid, short sky-blue arms and two short sky-blue legs with little white running shoes. Small bubbles rise out of her open top when she runs.';
const WALL='A balance gate: a tall wall of warm gold wooden planks across the whole track under a dark-navy sign bar (no writing on it), with one narrow opening cut in the middle.';
const BADGE=(rim,thing)=>`A round badge, square image, with a ${rim} rim, plain transparent or white background outside the circle. Inside the badge on a soft pale-blue background: ${thing} One simple object, big enough to read at 48 pixels.`;
const MODE=thing=>`A round badge, square image, with a gold rim, plain transparent or white background outside the circle. Inside: ${thing}`;
const SCENE=thing=>`A wide landscape scene (3:2). ${thing} Keep the bottom third of the picture simple and fairly plain, because a text box sits there.`;
const P=[
 ['logo','square',true,MODE('the lab-bench track running into the distance, and Fizz running toward the viewer with speed lines and bubbles flying from her top. Behind her, a gold plank wall with a narrow opening. Big, simple shapes, so it still reads at 64 pixels.')],
 ['share','wide',true,'A wide landscape picture (about 2:1) for a link preview. A view down the track: Fizz mid-stride in the middle lane, small glowing atom symbols (a dot with orbit rings) floating along the lanes, and ahead a gold plank wall with a tall thin opening. Leave a plain light area in the top-right third.'],
 ['por-fizz','square',true,'Portrait of Fizz, head and upper body, smiling, a few bubbles rising. Plain transparent or white background.'],
 ['por-fizz-cheer','square',true,'Portrait of Fizz cheering, both arms up, bubbles and sparkles bursting out of her top. Plain transparent or white background.'],
 ['por-fizz-oops','square',true,'Fizz sitting on the track, a little dizzy, her liquid sloshing, a sheepish grin, a small cartoon bump. Plain transparent or white background.'],
 ['pose-squeeze','square',true,'Full figure: Fizz stretched tall and thin, arms tight to her sides, slipping through a tall thin opening in a gold plank wall. Plain white background around the wall piece.'],
 ['pose-duck','square',true,'Full figure: Fizz squashed low and wide, knees bent, slipping through a low wide opening at the bottom of a gold plank wall. Plain white background around the wall piece.'],
 ['pose-lean-jump','square',true,'Two Fizzes side by side, full figure: on the left Fizz tilted sideways about 30 degrees with one arm out, slipping through a tilted opening in a gold plank wall; on the right Fizz in the air with legs tucked up, jumping through a high opening in a gold plank wall. Plain white background.'],
 ['mode-school','square',true,MODE('Fizz stopped in front of a small gold plank wall, wearing a small graduation cap, pointing at the opening like a coach.')],
 ['mode-run','square',false,MODE('the lab-bench track with a checkered finish banner far ahead and three gold stars above it.')],
 ['mode-endless','square',true,MODE('Fizz sprinting with long speed lines, a sand-timer shape in the corner.')],
 ['scene-count','wide',true,SCENE('Fizz stands at a gold plank wall on the lab track. Beside her, small glowing balls are lined up in two neat equal groups on either side of a seesaw that is perfectly level.')],
 ['scene-poly','wide',true,SCENE('On the lab track, clusters of small colored balls stuck together as one piece roll along the lane like bowling balls; Fizz hops over one.')],
 ['scene-burn','wide',true,SCENE('A lane of the lab track lined with small friendly flames and puffs of steam; Fizz runs past wearing safety goggles.')],
 ['scene-types','wide',true,SCENE('The lab track splits into three colored archways side by side (coral, sky blue, mint); Fizz stands in front, picking one.')],
 ['scene-predict','wide',true,SCENE('Fizz on the lab track holds up a puzzle piece that fits a gap in a row of glowing puzzle pieces.')],
 ['scene-act','wide',true,SCENE('A ladder of shiny metal rungs beside the lab track, each rung a different metal color (copper, silver, gold, gray), the top rungs glowing brighter; Fizz is climbing it.')],
 ['scene-sol','wide',true,SCENE('Two beakers on the lab bench, one with clear liquid and one with a white cloud of solid settling at the bottom; Fizz peers into them.')],
 ['scene-net','wide',true,SCENE('A crowd of small round ion creatures (coral and sky blue, with tiny plus and minus shapes on their heads) sit in little stands beside the lab track watching, while two ions in the middle of the track hold hands and glow. Fizz waves at them.')],
 ['scene-run','wide',true,SCENE('Fizz bursting through a checkered finish banner on the lab track, confetti and bubbles everywhere.')],
 ['scene-endless','wide',true,SCENE('Fizz resting on the lab track at sunset light from the windows, catching her breath, with a long trail of open gold plank walls behind her.')],
 ['bg-lab','wide',false,'A wide landscape backdrop (3:2), no characters: a soft, out-of-focus lab wall with shelves of glassware and a window, mostly cream and pale blue, low contrast and calm.'],
 ['ach-first','square',false,BADGE('bronze','one gold plank wall with an open doorway and a small checkered flag.')],
 ['ach-ten','square',false,BADGE('bronze','a row of small gold plank walls getting smaller into the distance.')],
 ['ach-bal','square',false,BADGE('bronze','a level seesaw with the same number of glowing balls on each side.')],
 ['ach-type','square',false,BADGE('bronze','three colored archways side by side (coral, sky blue, mint), the middle one glowing.')],
 ['ach-prod','square',false,BADGE('bronze','a test tube with a puzzle piece popping out of the top.')],
 ['ach-act','square',false,BADGE('silver','a short ladder with shiny metal rungs in different metal colors.')],
 ['ach-sol','square',false,BADGE('silver','a beaker with a white solid settling at the bottom.')],
 ['ach-net','square',false,BADGE('silver','a pair of binoculars above two glowing round ions holding hands.')],
 ['ach-school','square',false,BADGE('silver','a graduation cap sitting on top of an Erlenmeyer flask.')],
 ['ach-stars','square',false,BADGE('silver','three gold stars over a checkered finish banner.')],
 ['ach-fifty','square',false,BADGE('gold','a medal on a ribbon with a small flask shape on it.')],
 ['ach-streak','square',false,BADGE('gold','a running shoe with a friendly flame trail.')],
 ['ach-allrun','square',false,BADGE('gold','a gold trophy cup shaped like an Erlenmeyer flask.')],
 ['ach-endless','square',false,BADGE('gold','a running track looping into an infinity shape.')],
 ['ach-score','square',false,BADGE('gold','a gold star bursting out of a flask with bubbles.')],
 ['ach-check','square',false,BADGE('gold','a clipboard with a test paper on it, a big check mark and a small pencil.')],
 ['ach-fix','square',false,BADGE('silver','two curved arrows chasing each other in a circle around a small glowing check mark.')],
 ['mode-check','square',true,MODE('Fizz at a small school desk with a pencil and a test paper, looking focused and confident.')],
];
const prompt=([id,shape,fizz,body])=>`Make an image. ${body}${fizz?' '+FIZZ:''}${/wall/i.test(body)&&!/^A round badge/.test(body)?' '+WALL:''} Style: ${STYLE}`;
const out=P.map(p=>({id:p[0],shape:p[1],prompt:prompt(p)}));
fs.writeFileSync(path.join(__dirname,'art-prompts.json'),JSON.stringify(out,null,1));
let md=`# Reaction Runner! ChatGPT prompts\n\nOne prompt per picture, ready to paste into ChatGPT (one picture per message). Each prompt already includes the style and Fizz's description. Save each picture as the file name in its heading (PNG); I convert them to WebP in \`assets/\`. The picture list and where each one shows are in ART-BRIEF.md. Rebuild this file with \`node tools/art-prompts.js\`.\n\n`;
out.forEach((o,i)=>md+=`## ${i+1}. ${o.id}.png (${o.shape==='wide'?'wide':'square'})\n\n${o.prompt}\n\n`);
fs.writeFileSync(path.join(__dirname,'..','ART-PROMPTS.md'),md);
console.log(out.length+' prompts');
