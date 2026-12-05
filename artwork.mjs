import {sanitise,colourName} from './studio.mjs?v=15';
import {composeLeft} from './left-designs.mjs?v=15';
import {flatten} from './handwriting.mjs?v=10';

const maxPoints=250000;
const complexity='This drawing is too complex. Simplify its paths and import it again.';
function bounds(){
  return {left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity};
}
function include(box,x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y)) throw Error('The drawing contains invalid coordinates.');
  box.left=Math.min(box.left,x);box.right=Math.max(box.right,x);
  box.top=Math.min(box.top,y);box.bottom=Math.max(box.bottom,y);
}
export function buildArtwork(shapes){
  const controls=bounds();
  for(const {commands} of shapes) for(const {values} of commands)
    for(let i=0;i<values.length;i+=2) include(controls,values[i],values[i+1]);
  const tolerance=Math.max(controls.right-controls.left,controls.bottom-controls.top,1e-12)/6000;
  const pens=new Map(), box=bounds();
  let count=0;
  for(const {colour,commands,fillOnly} of shapes){
    let points=[],start=null,pen=null;
    function finish(){
      if(points.length>1 && points.some(([x,y])=>x!==points[0][0]||y!==points[0][1])){
        if(fillOnly && points.length>2 && (points.at(-1)[0]!==start[0]||points.at(-1)[1]!==start[1])) points.push(start);
        if(!pens.has(colour)) pens.set(colour,[]);
        pens.get(colour).push(points);
        for(const [x,y] of points) include(box,x,y);
        count+=points.length;
      }
      points=[];
    }
    for(const {type,values:v} of commands){
      if(type==='M'){finish();start=pen=v;points=[pen];}
      else if(type==='Z'){
        if(start && points.length && (pen[0]!==start[0]||pen[1]!==start[1])) points.push(start);
        finish();pen=start;
      }else if(pen){
        if(!points.length) points=[pen];
        if(type==='L'){points.push(v);pen=v;}
        else if(type==='C'){
          const end=v.slice(4);
          flatten([pen,v.slice(0,2),v.slice(2,4),end],points,tolerance);
          pen=end;
        }
      }
      if(count+points.length>maxPoints) throw Error(complexity);
    }
    finish();
  }
  if(!pens.size) throw Error('No visible vector paths were found. Convert lettering or bitmap artwork to paths first.');
  return {box,layers:[...pens].map(([colour,paths])=>({colour,name:colourName(colour),paths}))};
}
export function createLeft(input,importedArt=null,faces=null){
  const settings=sanitise(input);
  const {cardWidth,cardHeight,width,design,leftScale,leftDesign}=settings;
  const art=leftDesign==='import'?importedArt:composeLeft(settings,importedArt,faces);
  const card={panel:'inside-left',cardWidth,cardHeight,width,design,leftDesign,layers:[],missing:art?.missing||[],fontNeeded:!!art?.fontNeeded};
  if(!art) return card;
  const {left,right,top,bottom}=art.box;
  const fit=Math.min((cardWidth-16)/(right-left),(cardHeight-16)/(bottom-top));
  const scale=leftScale/100*(leftDesign==='import'?fit:Math.min(1,fit));
  const cx=(left+right)/2,cy=(top+bottom)/2;
  card.layers=art.layers.map(layer=>({...layer,paths:layer.paths.map(p=>p.map(([x,y])=>[
    cardWidth/2+(x-cx)*scale,cardHeight/2+(y-cy)*scale
  ]))}));
  return card;
}
