// Convert local font geometry to the same millimetre pen strokes used by the card front.
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
function distanceToSegment(p,a,b){
  const dx=b[0]-a[0], dy=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);
}
export function flatten(points,out,tolerance=.035,depth=0){
  const first=points[0], last=points.at(-1);
  if(depth===10 || points.slice(1,-1).every(p=>distanceToSegment(p,first,last)<=tolerance)){
    out.push(last); return;
  }
  const left=[first],right=[last];
  let row=points;
  while(row.length>1){
    row=row.slice(1).map((p,i)=>mid(row[i],p));
    left.push(row[0]);right.unshift(row.at(-1));
  }
  flatten(left,out,tolerance,depth+1); flatten(right,out,tolerance,depth+1);
}
function contours(commands,scaleX=1,scaleY=1,offset=0){
  const paths=[]; let path=[];
  function finish(){if(path.length>1) paths.push(path);path=[];}
  function point(x,y){
    if(!Number.isFinite(x)||!Number.isFinite(y)) throw Error('This font contains an invalid point.');
    return [x*scaleX+offset,y*scaleY];
  }
  for(const c of commands){
    if(c.type==='Z'){
      if(path.length && (path[0][0]!==path.at(-1)[0]||path[0][1]!==path.at(-1)[1])) path.push([...path[0]]);
      finish();continue;
    }
    const end=point(c.x,c.y);
    if(c.type==='M'){finish();path.push(end);}
    else if(c.type==='L'){path.push(end);}
    else if(c.type==='Q'){flatten([path.at(-1),point(c.x1,c.y1),end],path);}
    else if(c.type==='C'){flatten([path.at(-1),point(c.x1,c.y1),point(c.x2,c.y2),end],path);}
  }
  finish();return paths;
}
const equivalents={'’':"'",'‘':"'",'“':'"','”':'"','–':'-','—':'-',' ':' '};
function supportedText(text,has){
  const missing=[];
  const chars=Array.from(text,c=>{
    if(has(c)) return c;
    if(equivalents[c]&&has(equivalents[c])) return equivalents[c];
    missing.push(c);return '?';
  });
  return {text:chars.join(''),missing};
}
export function outlineFace(font){
  const cap=font.tables.os2?.sCapHeight || font.charToGlyph('H').getBoundingBox().y2 || font.unitsPerEm*.7;
  return {
    name:font.getEnglishName('fullName')||font.getEnglishName('fontFamily')||'Imported handwriting', kind:'outline',
    line(value,height){
      const {text,missing}=supportedText(value,c=>font.charToGlyphIndex(c)>0);
      const size=height*font.unitsPerEm/cap;
      return {paths:contours(font.getPath(text,0,0,size).commands),advance:font.getAdvanceWidth(text,size),missing};
    }
  };
}
export function strokeFace(data,parser){
  const glyphs=new Map();
  for(const g of data.glyphs){
    if([...g.char].length!==1) continue;
    const commands=g.d?parser.Path.fromSVG(g.d,{flipY:false,optimize:false}).commands:[];
    glyphs.set(g.char,{advance:g.advance,commands});
  }
  if(![...glyphs.values()].some(g=>g.commands.length)) throw Error('No drawable glyphs found in this SVG font.');
  const space={advance:data.advance,commands:[]};
  if(!glyphs.has(' ')) glyphs.set(' ',space);
  return {
    name:data.name||'SVG stroke font',kind:'stroke',
    line(value,height){
      const {text,missing}=supportedText(value,c=>glyphs.has(c));
      const paths=[], scale=height/data.cap;
      let advance=0;
      for(const c of text){
        const g=glyphs.get(c)||space;
        for(const path of contours(g.commands,scale,-scale,advance)) paths.push(path);
        advance+=g.advance*scale;
      }
      return {paths,advance,missing};
    }
  };
}
export function readFont(buffer,filename,parser){
  if(!filename.toLowerCase().endsWith('.svg')) return outlineFace(parser.parse(buffer));
  const doc=new DOMParser().parseFromString(new TextDecoder().decode(buffer),'image/svg+xml');
  const font=doc.querySelector('font'), face=font?.querySelector('font-face');
  if(doc.querySelector('parsererror')||!font||!face) throw Error('Choose an SVG font containing glyphs.');
  const number=(node,key,fallback)=>{
    const value=node.getAttribute(key);
    return value!==null && Number.isFinite(Number(value))?Number(value):fallback;
  };
  const units=number(face,'units-per-em',1000);
  const cap=number(face,'cap-height',units*.7), advance=number(font,'horiz-adv-x',units*.5);
  if(units<=0||cap<=0) throw Error('Invalid SVG font metrics.');
  const glyphs=Array.from(font.querySelectorAll('glyph[unicode]'),g=>({
    char:g.getAttribute('unicode'),advance:number(g,'horiz-adv-x',advance),d:g.getAttribute('d')||''
  }));
  return strokeFace({name:face.getAttribute('font-family'),units,cap,advance,glyphs},parser);
}
