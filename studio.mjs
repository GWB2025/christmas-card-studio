import {fonts} from './fonts.mjs';
import {DESIGNS, border} from './designs.mjs';
import {PRINTS} from './prints.mjs';
export {DESIGNS};
export const PALETTES = {
  classic:{name:'Classic Christmas', names:['Antique gold','Fir green','Cranberry red','Midnight blue'], colours:['#ac8034','#205b43','#b4373d','#305a82']},
  three:{name:'Three pens · red, green & blue', names:['Midnight blue','Fir green','Cranberry red','Midnight blue'], colours:['#305a82','#205b43','#b4373d','#305a82']},
  frost:{name:'Winter frost', names:['Pewter','Arctic teal','Periwinkle','Prussian blue'], colours:['#778897','#277c7b','#656ba2','#22476c']},
  vintage:{name:'Vintage Noël', names:['Ochre','Olive','Mulberry','Walnut'], colours:['#aa783c','#59653d','#963855','#644936']}
};
export const DEFAULTS = {design:'baubles', size:152.4, width:0.45, border:true, style:'script', greeting:'Merry Christmas', subtitle:'AND A HAPPY NEW YEAR', colours:PALETTES.classic.colours, insideGreeting:'Wishing you a merry Christmas\nand a happy New Year.', personalNote:'', inkPrint:'none', noteFont:'script', noteSize:5, fontId:'', fontName:'',
  backMessage:'This card was made with the help of Grandad.', backPosition:'bottom'};
export const ROLE_NAMES=['Trim','Foliage','Accent','Detail'];
const numeric=(v,min,max,fallback)=>Number.isFinite(v) && v>=min && v<=max ? v : fallback;
export function sanitise(input={}) {
  const data = input && typeof input==='object' ? input : {};
  const text=(key,limit)=>typeof data[key]==='string' ? Array.from(data[key]).slice(0,limit).join('') : DEFAULTS[key];
  return {
    design:Object.hasOwn(DESIGNS,data.design)?data.design:DEFAULTS.design,
    size:numeric(data.size,100,170,DEFAULTS.size), width:numeric(data.width,.2,1.2,DEFAULTS.width),
    border:typeof data.border==='boolean'?data.border:DEFAULTS.border,
    style:data.style==='sans'?'sans':'script', greeting:text('greeting',48),subtitle:text('subtitle',54),
    insideGreeting:text('insideGreeting',240), personalNote:text('personalNote',500),
    backMessage:text('backMessage',500),
    backPosition:['top','middle','bottom'].includes(data.backPosition)?data.backPosition:DEFAULTS.backPosition,
    inkPrint:typeof data.inkPrint==='string' && Object.hasOwn(PRINTS,data.inkPrint)?data.inkPrint:DEFAULTS.inkPrint,
    noteFont:data.noteFont==='custom'?'custom':'script', noteSize:numeric(data.noteSize,3,9,DEFAULTS.noteSize),
    fontId:text('fontId',80), fontName:text('fontName',180),
    colours:Array.isArray(data.colours)&&data.colours.length===4&&data.colours.every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)) ? data.colours.map(c=>c.toLowerCase()) : [...DEFAULTS.colours]
  };
}
const punct={'’':"'",'‘':"'",'“':'"','”':'"','–':'-','—':'-',' ':' '};
const mapText=text=>Array.from(text,ch=>punct[ch]??ch);
function parseGlyph(data) {
  return data.split('M').filter(Boolean).map(part=>part.trim().split(/\s*L\s*/).map(pair=>pair.trim().split(/\s+/).map(Number))).filter(path=>path.length>1);
}
const glyphs=Object.fromEntries(Object.entries(fonts).map(([style,font])=>[style,Object.fromEntries(Object.entries(font).map(([c,[advance,d]])=>[c,{advance,paths:parseGlyph(d)}]))]));
function glyphRun(text,style,spacing=0) {
  const font=glyphs[style], paths=[], missing=[];
  let advance=0;
  for(const c of mapText(text)){
    if(!font[c]) missing.push(c);
    const glyph=font[c]??font['?'];
    for(const path of glyph.paths) paths.push(path.map(([x,y])=>[x+advance,y]));
    advance+=glyph.advance+spacing;
  }
  return {paths,advance,missing};
}
export function strokeLine(text,style,height) {
  const {paths,advance,missing}=glyphRun(text,style);
  const scale=height/662;
  return {paths:paths.map(p=>p.map(([x,y])=>[x*scale,-y*scale])),advance:advance*scale,missing};
}
export function lettering(text,style,cx,baseline,height,maxWidth,spacing=0) {
  const {paths}=glyphRun(text.trim(),style,spacing);
  if(!paths.length) return [];
  let left=Infinity,right=-Infinity;
  for(const path of paths) for(const [x] of path){left=Math.min(left,x);right=Math.max(right,x);}
  const scale=Math.min(height/662,maxWidth/Math.max(1,right-left));
  return paths.map(path=>path.map(([x,y])=>[cx+(x-(left+right)/2)*scale,baseline-y*scale]));
}
export function colourName(colour) {
  for(const palette of Object.values(PALETTES)){
    const index=palette.colours.indexOf(colour);
    if(index>=0) return palette.names[index];
  }
  return colour.toUpperCase();
}
export function createCard(input) {
  const s=sanitise(input), buckets=new Map(), factor=s.size/150;
  const add=(role,path)=>{
    const colour=s.colours[role];
    if(!buckets.has(colour)) buckets.set(colour,[]);
    buckets.get(colour).push(path.map(([x,y])=>[x*factor,y*factor]));
  };
  DESIGNS[s.design].draw(add);
  if(s.border) border(add);
  for(const path of lettering(s.greeting,s.style,75,s.subtitle.trim()?119:123,12.5,121)) add(2,path);
  for(const path of lettering(s.subtitle,'sans',75,s.greeting.trim()?132:120,3.3,119,135)) add(1,path);
  const layers=[...new Set(s.colours)].filter(c=>buckets.has(c)).map(colour=>({colour,name:colourName(colour),paths:buckets.get(colour)}));
  const missing=[...new Set([...mapText(s.greeting).filter(c=>!fonts[s.style][c]),...mapText(s.subtitle).filter(c=>!fonts.sans[c])])];
  return {layers,missing,size:s.size,width:s.width,design:s.design};
}
const n=v=>String(Math.round(v*100)/100);
const pathData=path=>path.map(([x,y],i)=>(i?'L':'M')+n(x)+' '+n(y)).join('');
export function renderSVG(card, only=null) {
  const layers=card.layers.map((layer,i)=>{
    if(only && only!==layer.colour) return '';
    const label=(i+1)+' '+layer.name;
    const paths=layer.paths.map(path=>'    <path d="'+pathData(path)+'"/>').join('\n');
    return '  <g id="pen-'+(i+1)+'" inkscape:groupmode="layer" inkscape:label="'+label+'" fill="none" stroke="'+layer.colour+'" stroke-width="'+n(card.width)+'" stroke-linecap="round" stroke-linejoin="round">\n'+paths+'\n  </g>';
  }).filter(Boolean);
  const prefix={inside:'Inside right · ',back:'Card back · '}[card.panel]||'';
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="'+n(card.size)+'mm" height="'+n(card.size)+'mm" viewBox="0 0 '+n(card.size)+' '+n(card.size)+'">\n  <title>'+prefix+DESIGNS[card.design].name+'</title>\n'+layers.join('\n')+'\n</svg>\n';
}
