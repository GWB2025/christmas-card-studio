import {sanitise, strokeLine, colourName} from './studio.mjs?v=3';

export const SUGGESTIONS=[
  {label:'Classic Christmas',message:'Wishing you a merry Christmas\nand a happy New Year.'},
  {label:'For family',message:'The best part of Christmas\nis sharing it with family.'},
  {label:'From a child',message:'Happy Christmas!\nI put a big hug in this card.\nDid you feel it?'},
  {label:'For a friend',message:'Here’s to old friends, new stories\nand another year of both.'},
  {label:'Across the miles',message:'However many miles lie between us,\nyou’re close in our thoughts this Christmas.'},
  {label:'A quiet Christmas',message:'Thinking of you this Christmas\nand sending love for the days ahead.'},
  {label:'A little humour',message:'May the mince pies last longer\nthan the washing-up!'},
  {label:'Season’s greetings',message:'Warm wishes for the festive season\nand a peaceful year ahead.'}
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
function layoutBlock(value,face,height,centred){
  const text=value.trim().replace(/\r\n?/g,'\n');
  if(!text) return null;
  const cache=new Map(),maxWidth=120;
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
const builtIn=style=>({line:(text,height)=>strokeLine(text,style,height)});
export function createInside(input,customFont=null){
  const s=sanitise(input), mm=s.size/150;
  const fontNeeded=Boolean(s.personalNote.trim() && s.noteFont==='custom' && !customFont);
  const greeting=layoutBlock(s.insideGreeting,builtIn('sans'),5.5/mm,true);
  const note=fontNeeded?null:layoutBlock(s.personalNote,s.noteFont==='custom'?customFont:builtIn('script'),s.noteSize/mm,false);
  const gap=greeting?.paths.length && note?.paths.length?11:0;
  const total=(greeting?.height||0)+gap+(note?.height||0);
  const scale=Math.min(1,122/Math.max(1,total),120/Math.max(1,greeting?.width||0,note?.width||0));
  const start=(150-total*scale)/2;
  const buckets=new Map(),missing=new Set();
  function add(block,position,colour){
    if(!block) return;
    for(const c of block.missing) missing.add(c);
    if(!block.paths.length) return;
    if(!buckets.has(colour)) buckets.set(colour,[]);
    const paths=buckets.get(colour);
    for(const p of block.paths) paths.push(p.map(([x,y])=>[(75+x*scale)*mm,(start+(position+y)*scale)*mm]));
  }
  add(greeting,0,s.colours[2]);
  add(note,(greeting?.height||0)+gap,s.colours[3]);
  const layers=[...buckets].map(([colour,paths])=>({colour,name:colourName(colour),paths}));
  return {panel:'inside',design:s.design,width:s.width,size:s.size,layers,missing:[...missing],fontNeeded,scale};
}
