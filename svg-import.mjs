import './vendor/path-data-polyfill.js';
import {buildArtwork} from './artwork.mjs?v=10';

const ns='http://www.w3.org/2000/svg';
const shapes=new Set(['path','rect','circle','ellipse','line','polyline','polygon']);
const geometry=new Set('id class d points transform x y x1 y1 x2 y2 rx ry cx cy r width height viewBox preserveAspectRatio'.split(' '));
const paints=new Set('color stroke fill display visibility opacity stroke-width stroke-opacity fill-opacity'.split(' '));
const effects=new Set('mask clip-path filter marker marker-start marker-mid marker-end stroke-dasharray'.split(' '));
const fallback='Convert text and effects to plain paths before importing.';
const maxBytes=8*1024*1024;
function supportedStyle(style,target){
  for(const key of style){
    const value=style.getPropertyValue(key).trim();
    if(effects.has(key) && value!=='none') throw Error('This SVG uses '+key+'. '+fallback);
    if(paints.has(key)){
      if(/url\s*\(|var\s*\(/i.test(value)) throw Error('Use solid pen colours in the SVG.');
      target.setProperty(key,value,style.getPropertyPriority(key));
    }else if(key==='transform'||geometry.has(key)){
      throw Error('Convert CSS geometry and transforms to SVG attributes before importing.');
    }
  }
}
function copyStyleSheets(doc,shadow){
  const safe=new CSSStyleSheet();
  let rules=0;
  for(const style of doc.getElementsByTagNameNS(ns,'style')){
    const source=new CSSStyleSheet();
    source.replaceSync(style.textContent);
    for(const rule of source.cssRules){
      if(++rules>4000) throw Error('Simplify the SVG stylesheet before importing.');
      if(rule.type!==CSSRule.STYLE_RULE) throw Error('Convert the SVG stylesheet to plain presentation attributes.');
      const index=safe.insertRule(rule.selectorText+' {}',safe.cssRules.length);
      supportedStyle(rule.style,safe.cssRules[index].style);
    }
  }
  shadow.adoptedStyleSheets=[safe];
}
export function readArtwork(text){
  if(typeof text!=='string'||text.length>maxBytes) throw Error('Choose an SVG file of 8 MB or less.');
  if(/<!ENTITY\b|<!DOCTYPE[^>]*\[/i.test(text)) throw Error('SVG entity declarations are unsupported.');
  const doc=new DOMParser().parseFromString(text,'image/svg+xml'), root=doc.documentElement;
  if(root.localName!=='svg'||root.namespaceURI!==ns||doc.querySelector('parsererror')) throw Error('This file is not a valid SVG drawing.');
  // Only newly constructed geometry and local paint properties enter the measuring document.
  const host=document.createElement('div');
  host.style.cssText='position:fixed;left:0;top:0;width:300px;height:150px;opacity:0;pointer-events:none;overflow:hidden';
  const shadow=host.attachShadow({mode:'closed'});
  let elements=0;
  function copy(node,parent,depth=0,symbol=false){
    if(depth>64||++elements>30000) throw Error('Simplify the nesting or number of objects in this SVG.');
    const tag=node.localName;
    if(node.namespaceURI!==ns || ['defs','title','desc','metadata','style','script','namedview'].includes(tag) || (tag==='symbol'&&!symbol)) return;
    if(!shapes.has(tag) && !['svg','g','a','use','symbol'].includes(tag)) throw Error('This SVG contains <'+tag+'>. '+fallback);
    const copyTag=tag==='a'||tag==='use'?'g':tag==='symbol'?'svg':tag;
    const el=document.createElementNS(ns,copyTag);
    for(const {name,value} of node.attributes){
      if(geometry.has(name)||paints.has(name)){
        if(/url\s*\(|var\s*\(/i.test(value)) throw Error('Use solid pen colours and plain geometry in the SVG.');
        el.setAttribute(name,value);
      }else if(effects.has(name) && value.trim()!=='none') throw Error('This SVG uses '+name+'. '+fallback);
    }
    if(node.style) supportedStyle(node.style,el.style);
    parent.append(el);
    if(tag==='use'){
      const href=node.getAttribute('href')||node.getAttributeNS('http://www.w3.org/1999/xlink','href')||'';
      const ref=href.startsWith('#')&&doc.getElementById(href.slice(1));
      if(!ref) throw Error('The SVG contains a missing or external reference. Expand clones before importing.');
      const viewport=document.createElementNS(ns,'svg');
      for(const key of ['x','y','width','height']) if(node.hasAttribute(key)) viewport.setAttribute(key,node.getAttribute(key));
      viewport.setAttribute('overflow','visible');el.append(viewport);
      copy(ref,viewport,depth+1,true);
    }else{
      for(const child of node.children) copy(child,el,depth+1);
    }
    return el;
  }
  copyStyleSheets(doc,shadow);
  const drawing=copy(root,shadow), vb=drawing.viewBox.baseVal;
  if(vb.width && vb.height){
    if(!root.hasAttribute('width')) drawing.setAttribute('width',vb.width);
    if(!root.hasAttribute('height')) drawing.setAttribute('height',vb.height);
  }
  document.body.append(host);
  try{
    const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true}), colours=new Map();
    function pen(paint){
      if(!colours.has(paint)){
        ctx.clearRect(0,0,1,1);ctx.fillStyle=paint;ctx.fillRect(0,0,1,1);
        const [r,g,b,a]=ctx.getImageData(0,0,1,1).data;
        colours.set(paint,a?'#'+[r,g,b].map(c=>c.toString(16).padStart(2,'0')).join(''):null);
      }
      return colours.get(paint);
    }
    const result=[];
    let segments=0;
    function visit(node){
      const style=getComputedStyle(node);
      if(style.display==='none'||Number(style.opacity)===0) return;
      if(shapes.has(node.localName) && style.visibility==='visible'){
        const stroke=style.stroke!=='none'&&Number(style.strokeOpacity)>0&&parseFloat(style.strokeWidth)>0&&pen(style.stroke);
        const fill=style.fill!=='none'&&Number(style.fillOpacity)>0&&pen(style.fill);
        if(!stroke && (!fill||node.localName==='line')) return;
        const matrix=node.getScreenCTM();
        if(!matrix) throw Error('Unable to read the SVG drawing coordinates.');
        const commands=node.getPathData({normalize:true});
        segments+=commands.length;
        if(segments>250000) throw Error('Simplify the paths before importing this SVG.');
        for(const command of commands){
          const v=command.values, points=[];
          for(let i=0;i<v.length;i+=2) points.push(matrix.a*v[i]+matrix.c*v[i+1]+matrix.e,matrix.b*v[i]+matrix.d*v[i+1]+matrix.f);
          command.values=points;
        }
        result.push({colour:stroke||fill,commands,fillOnly:!stroke});
      }else for(const child of node.children) visit(child);
    }
    visit(drawing);
    return buildArtwork(result);
  }finally{host.remove();}
}
