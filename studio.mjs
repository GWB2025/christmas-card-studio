import {fonts} from './fonts.mjs';
import {DESIGNS as traditionalDesigns, border, rabbit} from './designs.mjs?v=20';
import {CRACKERS} from './crackers.mjs?v=20';
import {GRANDAD_LICENCE,PUZZLES} from './puzzle-book.mjs?v=21';
import {PRINTS} from './prints.mjs';
export const DESIGNS={...traditionalDesigns,...CRACKERS};
export const RABBIT_JOKE='What did the rabbit say to the two snowmen?\nAre you going to finish those?';
export const RABBIT_CARD_JOKE='What did the rabbit write\nin his Christmas card\nto the snowman?\n“Wish you were here.\nBring your nose.”';
export const DOG_JOKE='“I’m sure I had\ntwo arms yesterday.”\n“Have you asked the dog?”';
export function frontAnimal({design,insideGreeting}){
  if(insideGreeting===RABBIT_JOKE || insideGreeting===RABBIT_CARD_JOKE) return 'rabbit';
  if(design==='snowmen' && insideGreeting===DOG_JOKE) return 'dog';
  return '';
}
export const PALETTES = {
  classic:{name:'Classic Christmas', names:['Antique gold','Fir green','Cranberry red','Midnight blue'], colours:['#ac8034','#205b43','#b4373d','#305a82']},
  three:{name:'Three pens · red, green & blue', names:['Midnight blue','Fir green','Cranberry red','Midnight blue'], colours:['#305a82','#205b43','#b4373d','#305a82']},
  carrot:{name:'Carrot orange Christmas', names:['Carrot orange','Fir green','Cranberry red','Midnight blue'], colours:['#cf702d','#205b43','#b4373d','#305a82']},
  frost:{name:'Winter frost', names:['Pewter','Arctic teal','Periwinkle','Prussian blue'], colours:['#778897','#277c7b','#656ba2','#22476c']},
  vintage:{name:'Vintage Noël', names:['Ochre','Olive','Mulberry','Walnut'], colours:['#aa783c','#59653d','#963855','#644936']}
};
export const LEFT_DESIGNS = {
  import:'Imported SVG', ticket:'Christmas train ticket', route:'Christmas route map',
  parcel:'Unwrapping parcel', drawing:'Child’s drawing keepsake'
};
export {GRANDAD_LICENCE};
export const DEFAULTS = {design:'baubles', leftDesign:'import', leftScale:100,
  ticketPassengers:'Mummy & Daddy', ticketInspector:'Archie', leftFont:'handwriting', drawingCaption:'Christmas 2026',
  routeStart:'Archie’s Workshop', routeMiddle:'Christmas Tree Halt', routeEnd:'Mummy & Daddy’s', cardWidth:148, cardHeight:146, width:0.45, border:true, style:'script', greeting:'Merry Christmas', subtitle:'AND A HAPPY NEW YEAR', colours:PALETTES.classic.colours, insideGreeting:'Wishing you a merry Christmas\nand a happy New Year.', personalNote:'', inkPrint:'none', noteFont:'script', noteSize:5, fontId:'', fontName:'',
  envelopeText:'',envelopeWidth:156,envelopeHeight:156,envelopeSize:4.5,envelopeFont:'sans',envelopeAlign:'left',
  backTop:'',backMiddle:'',backBottom:'',backLicenceEnabled:true,backLicence:GRANDAD_LICENCE,backOwn:'',backPuzzle:'none',
  recipient:'',recipientFont:'handwriting',subtitleFont:'sans',insideGreetingFont:'sans',backFont:'sans'};
export const ROLE_NAMES=['Trim','Foliage','Accent','Detail'];
const numeric=(v,min,max,fallback)=>Number.isFinite(v) && v>=min && v<=max ? v : fallback;
export function sanitise(input={}) {
  const data = input && typeof input==='object' ? input : {};
  // Earlier drafts stored one side. Adopt the measured stock for the old factory preset.
  const oldSide=data.size===152.4?null:numeric(data.size,100,170,null);
  const text=(key,limit)=>typeof data[key]==='string' ? Array.from(data[key]).slice(0,limit).join('') : DEFAULTS[key];
  const font=(value,fallback)=>typeof value==='string' && (value==='script'||value==='sans'||/^[a-f0-9]{64}$/.test(value))?value:fallback;
  const back={backTop:text('backTop',500),backMiddle:text('backMiddle',500),backBottom:text('backBottom',500)};
  const legacyBack=!Object.keys(back).some(key=>Object.hasOwn(data,key)) &&
    (Object.hasOwn(data,'backMessage') || Object.hasOwn(data,'backPosition'));
  if(legacyBack){
    const key=data.backPosition==='top'?'backTop':data.backPosition==='middle'?'backMiddle':'backBottom';
    back[key]=typeof data.backMessage==='string'?text('backMessage',500):'This card was made with the help of Grandad.';
  }
  return {
    design:Object.hasOwn(DESIGNS,data.design)?data.design:DEFAULTS.design,
    leftDesign:Object.hasOwn(LEFT_DESIGNS,data.leftDesign)?data.leftDesign:DEFAULTS.leftDesign,
    leftFont:font(data.leftFont,'handwriting'),ticketPassengers:text('ticketPassengers',48),ticketInspector:text('ticketInspector',32),
    drawingCaption:text('drawingCaption',64),routeStart:text('routeStart',40),routeMiddle:text('routeMiddle',40),routeEnd:text('routeEnd',40),
    leftScale:numeric(data.leftScale,10,100,DEFAULTS.leftScale),
    cardWidth:numeric(data.cardWidth,100,170,oldSide??DEFAULTS.cardWidth),
    cardHeight:numeric(data.cardHeight,100,170,oldSide??DEFAULTS.cardHeight),
    width:numeric(data.width,.2,1.2,DEFAULTS.width),
    border:typeof data.border==='boolean'?data.border:DEFAULTS.border,
    style:font(data.style,'script'), greeting:text('greeting',48),subtitle:text('subtitle',54),
    subtitleFont:font(data.subtitleFont,'sans'),insideGreetingFont:font(data.insideGreetingFont,'sans'),backFont:font(data.backFont,'sans'),
    recipient:text('recipient',120),recipientFont:font(data.recipientFont,'handwriting'),
    insideGreeting:text('insideGreeting',240), personalNote:text('personalNote',500),
    envelopeText:text('envelopeText',600),envelopeFont:font(data.envelopeFont,DEFAULTS.envelopeFont),
    envelopeAlign:data.envelopeAlign==='centre'?'centre':'left',
    envelopeWidth:numeric(data.envelopeWidth,50,400,DEFAULTS.envelopeWidth),
    envelopeHeight:numeric(data.envelopeHeight,50,400,DEFAULTS.envelopeHeight),
    envelopeSize:numeric(data.envelopeSize,2,12,DEFAULTS.envelopeSize),
    ...back,backLicence:text('backLicence',500),backOwn:text('backOwn',500),
    backPuzzle:typeof data.backPuzzle==='string' && Object.hasOwn(PUZZLES,data.backPuzzle)?data.backPuzzle:'none',
    backLicenceEnabled:typeof data.backLicenceEnabled==='boolean'?data.backLicenceEnabled:!legacyBack,
    inkPrint:typeof data.inkPrint==='string' && Object.hasOwn(PRINTS,data.inkPrint)?data.inkPrint:DEFAULTS.inkPrint,
    noteFont:data.noteFont==='custom'?font(data.fontId,'custom'):font(data.noteFont,'script'), noteSize:numeric(data.noteSize,3,9,DEFAULTS.noteSize),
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
export function resolveFace(id,faces){
  if(id==='script'||id==='sans') return {line:(value,height)=>strokeLine(value,id,height)};
  return faces?.get?.(id) || (faces?.line?faces:null);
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
export function createCard(input,faces=null) {
  const s=sanitise(input), buckets=new Map(), side=Math.min(s.cardWidth,s.cardHeight), factor=side/150;
  const add=(role,path,offsetX=(s.cardWidth-side)/2,offsetY=(s.cardHeight-side)/2)=>{
    const colour=s.colours[role];
    if(!buckets.has(colour)) buckets.set(colour,[]);
    buckets.get(colour).push(path.map(([x,y])=>[offsetX+x*factor,offsetY+y*factor]));
  };
  const animal=frontAnimal(s);
  DESIGNS[s.design].draw(add,animal);
  if(animal==='rabbit'){
    // The snowmen leave room between them, and the parcels have room above
    // the smallest gift. Other fronts share an inset below the illustration.
    const position={snowmen:[77,86,.76],parcels:[120,79,.82]}[s.design]??[131,103,.62];
    rabbit(add,...position);
  }
  if(s.border) border((role,path)=>add(role,path,0,0),s.cardWidth/factor,s.cardHeight/factor);
  const missing=new Set();
  let fontNeeded=false;
  function addLine(text,font,role,baseline,height,maxWidth,spacing=0){
    if(!text.trim()) return;
    if(font==='sans'||font==='script'){
      for(const c of mapText(text)) if(!fonts[font][c]) missing.add(c);
      for(const path of lettering(text,font,75,baseline,height,maxWidth,spacing)) add(role,path);
      return;
    }
    const face=resolveFace(font,faces);
    if(!face){fontNeeded=true;return;}
    const line=face.line(text.trim(),height);
    for(const c of line.missing) missing.add(c);
    if(!line.paths.length) return;
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(const path of line.paths) for(const [x,y] of path){
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    const scale=Math.min(1,maxWidth/Math.max(1,right-left),(height*1.35)/Math.max(1,bottom-top));
    for(const path of line.paths) add(role,path.map(([x,y])=>[75+(x-(left+right)/2)*scale,baseline-height+(y-top)*scale]));
  }
  addLine(s.greeting,s.style,2,s.subtitle.trim()?119:123,12.5,121);
  addLine(s.subtitle,s.subtitleFont,1,s.greeting.trim()?132:120,3.3,119,135);
  const layers=[...new Set(s.colours)].filter(c=>buckets.has(c)).map(colour=>({colour,name:colourName(colour),paths:buckets.get(colour)}));
  const extraTitle={rabbit:'A peckish rabbit',dog:'A dog with a twig'}[animal];
  const title=DESIGNS[s.design].name+(extraTitle?' · '+extraTitle:'');
  return {layers,missing:[...missing],fontNeeded,cardWidth:s.cardWidth,cardHeight:s.cardHeight,width:s.width,design:s.design,title};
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
  const title=card.title??(card.panel==='envelope'?'Envelope label':card.panel==='inside-left'?'Inside left · '+(LEFT_DESIGNS[card.leftDesign]||'Imported SVG'):prefix+DESIGNS[card.design].name);
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="'+n(card.cardWidth)+'mm" height="'+n(card.cardHeight)+'mm" viewBox="0 0 '+n(card.cardWidth)+' '+n(card.cardHeight)+'">\n  <title>'+title+'</title>\n'+layers.join('\n')+'\n</svg>\n';
}
