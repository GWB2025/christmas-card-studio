import {colourName,resolveFace} from './studio.mjs?v=15';

function ellipse(x,y,rx,ry){
  return Array.from({length:49},(_,i)=>{
    const t=i*Math.PI/24;
    return [x+rx*Math.cos(t),y+ry*Math.sin(t)];
  });
}
function heart(x,y,r,tilt=0){
  return Array.from({length:49},(_,i)=>{
    const t=i*Math.PI/24;
    const dx=r*Math.sin(t)**3;
    const dy=r*(-13*Math.cos(t)+5*Math.cos(2*t)+2*Math.cos(3*t)+Math.cos(4*t))/16;
    return [x+dx*Math.cos(tilt)-dy*Math.sin(tilt),y+dx*Math.sin(tilt)+dy*Math.cos(tilt)];
  });
}
function star(x,y,r){
  return [[x,y-r],[x+r*.24,y-r*.24],[x+r,y],[x+r*.24,y+r*.24],[x,y+r],
    [x-r*.24,y+r*.24],[x-r,y],[x-r*.24,y-r*.24],[x,y-r]];
}
function ticket({line,label,blue,red,hand},s){
  line(blue,[[4,0],[91,0],[95,4],[95,46],[91,50],[4,50],[0,46],[0,4],[4,0]]);
  line(blue,[[5.4,2],[71.5,2],[71.5,48],[5.4,48],[2,44.6],[2,5.4],[5.4,2]]);
  for(let y=1.5;y<49;y+=3.6) line(red,[[75,y],[75,Math.min(49,y+1.8)]]);
  label('TOYBOX EXPRESS',blue,37,4.3,4.4,63);
  label('Christmas Day Special',blue,37,11,2.8,62);
  line(blue,[[6,16.8],[68,16.8]]);
  label('PASSENGERS',blue,37,19,2.1,61);
  label(s.ticketPassengers,blue,37,23,3.7,60);
  label('Valid for one big cuddle',red,37,30,3.6,62);
  line(blue,[[6,37],[68,37]]);
  label('Ticket inspector',blue,23,40.5,2.5,30);
  label(s.ticketInspector,blue,53,39.2,4.1,27,hand);
  label('25',red,84.8,7,6.2,13);
  label('DEC',blue,84.8,15.5,3,13);
  line(red,heart(84.8,26,4.4));
  line(blue,[[79,34],[90.5,34]]);
  label('CUDDLE',blue,84.8,38,2.7,15.5);
  label('PASS',blue,84.8,42.4,2.1,13);
  return [95,50];
}
function stationLabel(label,name,ink,x){
  const words=name.trim().split(/\s+/);
  let split=1;
  for(let i=2;i<words.length;i++){
    const balance=k=>Math.abs(words.slice(0,k).join(' ').length-words.slice(k).join(' ').length);
    if(balance(i)<balance(split)) split=i;
  }
  label(words.slice(0,split).join(' '),ink,x,40,3.3,32);
  label(words.slice(split).join(' '),ink,x,45.2,3.3,32);
}
function route({line,label,blue,red,green},s){
  label('CHRISTMAS DAY LINE',blue,55,1,4.3,67);
  line(red,star(16,3,1.8));line(red,star(94,3,1.8));
  line(blue,[[19.4,32],[27,32],[32,27],[43,27],[48,32],[52.6,32]]);
  line(blue,[[57.4,32],[64,32],[69,27],[80,27],[85,32],[90.6,32]]);
  for(const x of [17,55,93]){
    line(red,ellipse(x,32,2.4,2.4));
    line(red,[[x,34.4],[x,37.2]]);
  }
  // Workshop, Christmas tree and home mark the stations above the line.
  line(green,[[7,24],[7,16],[13,12],[13,16],[20,12],[20,16],[25,16],[25,24],[7,24]]);
  line(green,[[21,15.8],[21,9.5],[23.7,9.5],[23.7,15.8]]);
  for(const x of [10,15,20]) line(blue,[[x,19],[x+2,19],[x+2,21],[x,21],[x,19]]);
  line(green,[[55,10],[50.5,16],[52.7,16],[48.5,20.5],[51.2,20.5],[47.5,25],[62.5,25],[58.8,20.5],[61.5,20.5],[57.3,16],[59.5,16],[55,10]]);
  line(green,[[54,25],[54,27],[56,27],[56,25]]);
  line(red,star(55,8,1.5));
  line(green,[[83,17.5],[93,10],[103,17.5]]);
  line(green,[[85.5,16],[85.5,25],[100.5,25],[100.5,16]]);
  line(green,[[96.5,12.5],[96.5,9.8],[98.8,9.8],[98.8,14.2]]);
  line(blue,[[89,25],[89,19],[92.8,19],[92.8,25]]);
  line(blue,[[95,18.5],[98,18.5],[98,21.5],[95,21.5],[95,18.5]]);
  [s.routeStart,s.routeMiddle,s.routeEnd].forEach((name,i)=>stationLabel(label,name,blue,17+i*38));
  return [110,52];
}
function parcel({line,green,red,blue}){
  // The open box and its lifted lid are separate outlines, with ribbon on each face.
  line(green,[[8,43],[29,35],[49,42],[28,51],[8,43],[9,59],[28,67],[48,58],[49,42]]);
  line(green,[[28,51],[28,67]]);
  line(red,[[16,46.2],[16.5,62.1]]);line(red,[[19,47.4],[19.4,63.4]]);
  line(red,[[37,47.1],[36.7,63]]);line(red,[[40,45.9],[39.6,61.8]]);
  line(green,[[3,31],[21,18],[42,21],[24,35],[3,31],[4,34],[25,38],[43,24],[42,21]]);
  line(green,[[24,35],[25,38]]);
  line(red,[[11,25.2],[32,28.8],[33,31.8]]);line(red,[[13.4,23.5],[34.4,27],[35.4,30]]);
  line(red,[[12,32.7],[30.1,19.3]]);line(red,[[15,33.3],[33,19.7]]);
  line(red,[[21,24],[16,20],[12,15],[12.4,12],[15.2,12.7],[19.2,17.2],[21,24],
    [21,17],[23,12.6],[26.2,11],[27.8,13],[26.4,17.3],[21,24]]);
  for(const [x,y,r,angle] of [[41,33,2.1,.15],[53,25,4,.23],[66,26,2.6,-.23],[76,16,5,-.15],[90,10,3,.3],[98,4.5,1.7,.25]])
    line(red,heart(x,y,r,angle));
  for(const [x,y,r] of [[43,15,2],[56,33,1.4],[64,13,2.4],[86,22,1.8],[94,2,1.3]])
    line(blue,star(x,y,r));
  return [101,69];
}
function drawing(pen,s,art){
  const {left,right,top,bottom}=art.box;
  const hasCaption=Boolean(s.drawingCaption.trim()),imageHeight=hasCaption?76:94;
  const scale=Math.min(103/(right-left),imageHeight/(bottom-top));
  for(const layer of art.layers) for(const path of layer.paths){
    pen.line(layer.colour,path.map(([x,y])=>[52.5+(x-(left+right)/2)*scale,1+imageHeight/2+(y-(top+bottom)/2)*scale]));
  }
  if(hasCaption) pen.label(s.drawingCaption,pen.blue,52.5,84,5.2,99,pen.hand);
  return [105,96];
}

export function composeLeft(settings,art,faces){
  if(settings.leftDesign==='drawing' && !art) return null;
  const layers=new Map(),missing=new Set();
  let fontNeeded=false;
  function line(colour,path){
    if(!layers.has(colour)) layers.set(colour,{colour,name:colourName(colour),paths:[]});
    layers.get(colour).paths.push(path);
  }
  function label(value,colour,cx,y,height,width,font='sans'){
    if(!value.trim()) return;
    const face=resolveFace(font,faces);
    if(!face) fontNeeded=true;
    const run=(face||resolveFace('script')).line(value,height);
    for(const ch of run.missing) missing.add(ch);
    if(!run.paths.length) return;
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(const path of run.paths) for(const [x,v] of path){
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,v);bottom=Math.max(bottom,v);
    }
    const scale=Math.min(1,width/Math.max(.001,right-left),(1.32*height)/Math.max(.001,bottom-top));
    for(const path of run.paths) line(colour,path.map(([x,v])=>[cx+(x-(left+right)/2)*scale,y+(v-top)*scale]));
  }
  const [,green,red,blue]=settings.colours;
  const hand=settings.leftFont==='handwriting'?settings.noteFont:settings.leftFont;
  const compose={ticket,route,parcel,drawing}[settings.leftDesign];
  const [right,bottom]=compose({line,label,green,red,blue,hand},settings,art);
  return {box:{left:0,top:0,right,bottom},layers:[...layers.values()],missing:[...missing],fontNeeded};
}
