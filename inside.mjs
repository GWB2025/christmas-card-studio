import {sanitise, resolveFace, colourName, RABBIT_JOKE, RABBIT_CARD_JOKE, DOG_JOKE} from './studio.mjs?v=21';
import {PUZZLES} from './puzzle-book.mjs?v=21';
import {puzzleArtwork,puzzleHeight,puzzleWidth} from './puzzle-ink.mjs?v=21';
import {CRACKERS} from './crackers.mjs?v=20';
import {PRINTS} from './prints.mjs';

export const SUGGESTIONS=[
  {label:'Classic Christmas',message:'Wishing you a merry Christmas\nand a happy New Year.'},
  {label:'For family',message:'The best part of Christmas\nis sharing it with family.'},
  {label:'From a child',message:'Happy Christmas!\nI put a big hug in this card.\nDid you feel it?'},
  {label:'For a friend',message:'Here’s to old friends, new stories\nand another year of both.'},
  {label:'Across the miles',message:'However many miles lie between us,\nyou’re close in our thoughts this Christmas.'},
  {label:'A quiet Christmas',message:'Thinking of you this Christmas\nand sending love for the days ahead.'},
  {label:'A little humour',message:'May the mince pies last longer\nthan the washing-up!'},
  {label:'Season’s greetings',message:'Warm wishes for the festive season\nand a peaceful year ahead.'},
  {label:'Snowmen · Can you smell carrots?',message:'What did one snowman say to the other?\nCan you smell carrots?'},
  {label:'Snowmen · A peckish rabbit',message:RABBIT_JOKE},
  {label:'Snowmen · A spare nose',message:'Why was the snowman looking in the veg drawer?\nHe needed a spare nose.'},
  {label:'Snowmen · A bag of carrots',message:'Why was the snowman\nstaring at a bag of carrots?\nHe was picking his nose!'},
  {label:'Snowmen · The rabbit’s Christmas card',message:RABBIT_CARD_JOKE},
  {label:'Snowmen · Have you asked the dog?',message:DOG_JOKE},
  {label:'Snowmen · Another scarf!',message:'What did the snowman say\nwhen he opened his\nChristmas present?\n“Another scarf!\nHas nobody noticed\nI haven’t got any trousers?”'},
  {label:'Santa · The brake light',front:'santa',message:'“Rudolph, would you mind\ngoing round to the\nback of the sleigh?”\n“Why, Santa?”\n“My brake light’s gone!”'},
  {label:'Rudolph · A torch for Christmas',front:'santa',message:'What did Rudolph say\nwhen Santa gave him\na torch for Christmas?\n“Have you kept the receipt?”'},
  {label:'Rudolph · The traffic queue',front:'santa',message:'Why was there a long queue\nof cars behind Rudolph?\nThey were waiting for\nhis nose to turn green!'},
  {label:'Santa · Parking the sleigh',front:'santa',message:'How much did Santa pay\nto park his sleigh?\nNothing. It was on the house!'},
  {label:'Santa · I’m using it!',front:'carrotRequest',message:'Santa asked the snowman,\n“Could you leave a carrot\nout for Rudolph?”\n“Certainly not! I’m using it!”'},
  ...Object.entries(CRACKERS).map(([front,{name,joke}])=>({front,label:'Cracker · '+name,message:joke}))
];

function inkBounds(paths){
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  for(const path of paths) for(const [x,y] of path){
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  return {left,top,right,bottom};
}
// Wrap against the ink itself, including cursive overhangs. Explicit line breaks
// and blank lines are retained. Unbroken words may split at character boundaries.
function layoutBlock(value,face,height,centred,maxWidth=120){
  const text=value.trim().replace(/\r\n?/g,'\n');
  if(!text) return null;
  const cache=new Map();
  function shape(str){
    if(!cache.has(str)){
      const line=face.line(str,height), bounds=inkBounds(line.paths);
      cache.set(str,{...line,...bounds,width:line.paths.length?bounds.right-bounds.left:0});
    }
    return cache.get(str);
  }
  const lines=[];
  for(const paragraph of text.split('\n')){
    let current='';
    for(const word of paragraph.trim().split(/\s+/).filter(Boolean)){
      const together=current?current+' '+word:word;
      if(shape(together).width<=maxWidth){current=together;continue;}
      if(current){lines.push(shape(current));current='';}
      if(shape(word).width<=maxWidth){current=word;continue;}
      for(const char of word){
        if(current && shape(current+char).width>maxWidth){lines.push(shape(current));current='';}
        current+=char;
      }
    }
    lines.push(shape(current));
  }
  const width=Math.max(...lines.map(l=>l.width)), paths=[], missing=new Set();
  let baseline=0,lastInkBottom=-Infinity;
  for(const line of lines){
    for(const c of line.missing) missing.add(c);
    if(line.paths.length){
      baseline=Math.max(baseline,lastInkBottom+height*.38-line.top);
      const x=centred?-line.width/2-line.left:-width/2-line.left;
      for(const path of line.paths) paths.push(path.map(([px,py])=>[px+x,py+baseline]));
      lastInkBottom=line.bottom+baseline;
    }
    baseline+=height*1.75;
  }
  if(!paths.length) return {paths,missing,height:0,width:0};
  const box=inkBounds(paths);
  return {paths:paths.map(p=>p.map(([x,y])=>[x,y-box.top])),missing,height:box.bottom-box.top,width};
}
export function createEnvelope(input,faces=null){
  const s=sanitise(input);
  const width=s.envelopeWidth,height=s.envelopeHeight;
  const face=resolveFace(s.envelopeFont,faces);
  const card={panel:'envelope',cardWidth:width,cardHeight:height,width:s.width,layers:[],scale:1,missing:[],fontNeeded:!face && !!s.envelopeText.trim()};
  if(!face) return card;
  const inset=10,topMargin=Math.min(32,height*.35);
  const block=layoutBlock(s.envelopeText,face,s.envelopeSize,s.envelopeAlign==='centre',width-2*inset);
  if(!block) return card;
  card.missing=[...block.missing];
  if(!block.paths.length) return card;
  const scale=Math.min(1,(width-2*inset)/Math.max(1,block.width),(height-topMargin-inset)/Math.max(1,block.height));
  const inkHeight=block.height*scale;
  const top=Math.max(topMargin,Math.min(height-inset-inkHeight,height*.54-inkHeight/2));
  const paths=block.paths.map(path=>path.map(([x,y])=>[width/2+x*scale,top+y*scale]));
  const colour=s.colours[3];
  card.layers.push({colour,name:colourName(colour),paths});
  card.scale=scale;
  return card;
}
// Reserve a clear strip between the top and foot of the card. If there is
// a lot of text, let either end borrow unused space from the other end.
function fitPuzzle(card,puzzle,groups,inset,gap,solved,colours){
  const height=card.cardHeight-2*inset, width=card.cardWidth-2*inset;
  const maxScale=Math.min(1,width/puzzleWidth);
  const available=height-groups.length*gap;
  const textBudget=available-Math.min(height*.67,puzzleHeight*maxScale);
  const sizes=groups.map(g=>g.height*g.scale);
  if(sizes.reduce((a,b)=>a+b,0)>textBudget){
    groups.forEach((group,i)=>{
      const other=sizes[1-i]??0;
      const share=Math.max(textBudget/2,textBudget-other);
      group.scale=Math.min(group.scale,share/group.height);
    });
  }
  let top=inset,bottom=card.cardHeight-inset;
  for(const group of groups){
    const span=group.height*group.scale+gap;
    if(group.anchor===0) top+=span;
    else bottom-=span;
  }
  const scale=Math.min(maxScale,(bottom-top)/puzzleHeight);
  const dx=(card.cardWidth-puzzleWidth*scale)/2,dy=(top+bottom-puzzleHeight*scale)/2;
  const place=paths=>paths.map(path=>path.map(([x,y])=>[dx+x*scale,dy+y*scale]));
  const ink=puzzleArtwork(puzzle,solved);
  card.title='Card back · '+(solved?'Solution · ':'')+puzzle.title;
  card.puzzleScale=scale;
  card.puzzleBox={top:dy,bottom:dy+puzzleHeight*scale};
  card.missing=ink.missing;
  card.layers.push({colour:colours[3],name:colourName(colours[3]),paths:place(ink.paths)});
  if(solved){
    const colour=colours[2];
    if(colour===colours[3]) card.layers[0].paths.push(...place(ink.marks));
    else card.layers.push({colour,name:colourName(colour),paths:place(ink.marks)});
  }
}
function backPanel(s){
  return {panel:'back',design:s.design,cardWidth:s.cardWidth,cardHeight:s.cardHeight,width:s.width,layers:[],scale:1,missing:[],fontNeeded:false};
}
export function createAnswer(input){
  const s=sanitise(input),puzzle=PUZZLES[s.backPuzzle];
  if(!puzzle) return null;
  const card=backPanel(s);
  fitPuzzle(card,puzzle,[],12,4,true,s.colours);
  return card;
}
export function createBack(input,faces=null){
  const s=sanitise(input), inset=12, gap=4;
  const height=s.cardHeight-2*inset, width=s.cardWidth-2*inset;
  const puzzle=PUZZLES[s.backPuzzle],middle=puzzle?'':s.backMiddle;
  const licence=s.backLicenceEnabled?s.backLicence:'';
  const face=resolveFace(s.backFont,faces);
  const card=backPanel(s);
  card.fontNeeded=!face && [s.backTop,middle,s.backBottom,licence].some(text=>text.trim());
  if(card.fontNeeded) return card;
  const groups=[],missing=new Set();
  for(const [anchor,text] of [[0,s.backTop],[.5,middle],[1,s.backBottom]]){
    const blocks=[layoutBlock(text,face,3.6,true,width)];
    if(anchor===1 && licence.trim()) blocks.push(layoutBlock(licence,face,2.65,true,width));
    const parts=[];
    let used=0,scale=1;
    for(const block of blocks){
      if(!block) continue;
      for(const ch of block.missing) missing.add(ch);
      if(!block.paths.length) continue;
      if(parts.length) used+=gap;
      parts.push({block,offset:used});
      used+=block.height;
      scale=Math.min(scale,width/Math.max(1,block.width));
    }
    if(parts.length) groups.push({anchor,parts,height:used,scale:Math.min(scale,height/Math.max(1,used))});
  }
  if(puzzle) fitPuzzle(card,puzzle,groups,inset,gap,false,s.colours);
  // With a text-only back keep the three original anchors and 4 mm gaps.
  for(let i=1;!puzzle && i<groups.length;i++){
    const a=groups[i-1],b=groups[i];
    const space=(b.anchor-a.anchor)*height-gap;
    const down=a.height*(1-a.anchor),up=b.height*b.anchor;
    const left=down*a.scale,right=up*b.scale;
    if(left+right>space){
      if(down) a.scale=Math.min(a.scale,Math.max(space/2,space-right)/down);
      if(up) b.scale=Math.min(b.scale,Math.max(space/2,space-left)/up);
    }
  }
  const paths=[];
  for(const group of groups){
    const {anchor,scale}=group;
    const y0=inset+(height-group.height*scale)*anchor;
    for(const {block,offset} of group.parts) for(const path of block.paths)
      paths.push(path.map(([x,y])=>[s.cardWidth/2+x*scale,y0+(offset+y)*scale]));
    card.scale=Math.min(card.scale,scale);
  }
  card.missing=[...new Set([...card.missing,...missing])];
  const colour=s.colours[3];
  if(puzzle) card.layers[0].paths.push(...paths);
  else if(paths.length) card.layers.push({colour,name:colourName(colour),paths});
  return card;
}
export function createInside(input,faces=null){
  const s=sanitise(input), mm=Math.min(s.cardWidth,s.cardHeight)/150;
  const pageHeight=s.cardHeight/mm, centre=s.cardWidth/(2*mm), textWidth=2*centre-30;
  let fontNeeded=false;
  function textBlock(text,font,height,centred,width=textWidth){
    const face=resolveFace(font,faces);
    if(face) return layoutBlock(text,face,height/mm,centred,width);
    if(text.trim()) fontNeeded=true;
    return null;
  }
  const recipient=textBlock(s.recipient,s.recipientFont==='handwriting'?s.noteFont:s.recipientFont,s.noteSize,false);
  const greeting=textBlock(s.insideGreeting,s.insideGreetingFont,5.5,true);
  const print=PRINTS[s.inkPrint];
  const printGap=print.width?6:0;
  const note=textBlock(s.personalNote,s.noteFont,s.noteSize,false,textWidth-print.width-printGap);
  const space=note?.paths.length?printGap:0;
  const rowHeight=Math.max(note?.height||0,print.height);
  const rowWidth=(note?.width||0)+space+print.width;
  const gap=greeting?.paths.length && rowHeight?11:0;
  const rowTop=(greeting?.height||0)+gap;
  const total=rowTop+rowHeight;
  const lead=recipient?.paths.length?recipient.height+(total?10:0):0;
  const scale=Math.min(1,(pageHeight-28)/Math.max(1,total+lead),textWidth/Math.max(1,greeting?.width||0,rowWidth,recipient?.width||0));
  const start=Math.max((pageHeight-total*scale)/2,14+lead*scale);
  const buckets=new Map(),missing=new Set();
  function add(block,position,colour,centreX=centre){
    if(!block) return;
    for(const c of block.missing||[]) missing.add(c);
    if(!block.paths.length) return;
    if(!buckets.has(colour)) buckets.set(colour,[]);
    const paths=buckets.get(colour);
    for(const p of block.paths) paths.push(p.map(([x,y])=>[(centreX+x*scale)*mm,(position+y*scale)*mm]));
  }
  add(greeting,start,s.colours[2]);
  add(recipient,14,s.colours[3],15+(recipient?.width||0)*scale/2);
  add(note,start+(rowTop+(rowHeight-(note?.height||0))/2)*scale,s.colours[3],centre-(space+print.width)*scale/2);
  add(print,start+(rowTop+(rowHeight-print.height)/2)*scale,s.colours[3],centre+((note?.width||0)+space)*scale/2);
  const layers=[...buckets].map(([colour,paths])=>({colour,name:colourName(colour),paths}));
  return {panel:'inside',design:s.design,width:s.width,cardWidth:s.cardWidth,cardHeight:s.cardHeight,layers,missing:[...missing],fontNeeded,scale};
}
