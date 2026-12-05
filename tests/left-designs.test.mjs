import test from 'node:test';
import assert from 'node:assert/strict';
import {buildArtwork,createLeft} from '../artwork.mjs';
import {composeLeft} from '../left-designs.mjs';
import {renderSVG,sanitise,strokeLine} from '../studio.mjs';
const art=buildArtwork([{colour:'#123456',commands:[{type:'M',values:[10,20]},{type:'L',values:[80,60]}]}]);
const points=card=>card.layers.flatMap(l=>l.paths.flat());
function box(card){
  const p=points(card),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
  return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
}
test('the three illustrations plot directly, centred, in named pen layers',()=>{
  const outputs=new Set();
  for(const leftDesign of ['ticket','route','parcel']){
    for(const [cardWidth,cardHeight] of [[148,146],[100,170],[170,100]]){
      const c=createLeft({leftDesign,cardWidth,cardHeight}), b=box(c);
      assert.ok(c.layers.length>=2);
      assert.ok(b[0]>=7.9999 && b[1]>=7.9999 && b[2]<=cardWidth-7.9999 && b[3]<=cardHeight-7.9999);
      const svg=renderSVG(c);assert.doesNotMatch(svg,/<text |<image |NaN|Imported artwork/);
      for(const layer of c.layers)assert.equal((renderSVG(c,layer.colour).match(/<path /g)||[]).length,layer.paths.length);
      if(cardWidth===148)outputs.add(svg);
    }
  }
  assert.equal(outputs.size,3);
});
test('ticket is 95 × 50 mm, personalisable and uses the note handwriting by default',()=>{
  const c=createLeft({leftDesign:'ticket'}),[x,y,r,b]=box(c);
  assert.equal(r-x,95);assert.equal(b-y,50);
  assert.equal((x+r)/2,74);assert.equal((y+b)/2,73);
  const shorter=createLeft({leftDesign:'ticket',leftScale:50});
  assert.equal(box(shorter)[2]-box(shorter)[0],47.5);
  for(const edit of [{ticketPassengers:'Nana'},{ticketInspector:'Sam'}])
    assert.notDeepEqual(c.layers,createLeft({leftDesign:'ticket',...edit}).layers);
  const id='a'.repeat(64);
  assert.ok(createLeft({leftDesign:'ticket',noteFont:id}).fontNeeded);
  const seen=[];
  const faces=new Map([[id,{line:(s,h)=>{seen.push(s);return {paths:[[[0,0],[h,h]]],missing:[]};}}]]);
  assert.ok(!createLeft({leftDesign:'ticket',noteFont:id},null,faces).fontNeeded);
  assert.ok(seen.includes('Archie'));
});
test('legacy imports survive switching ideas and keepsake captions require real artwork',()=>{
  assert.equal(sanitise({}).leftDesign,'import');
  assert.equal(sanitise({leftDesign:'unknown'}).leftDesign,'import');
  const original=createLeft({},art);
  assert.deepEqual(createLeft({leftDesign:'import'},art),original);
  assert.equal(createLeft({leftDesign:'drawing'},null).layers.length,0);
  const c=createLeft({leftDesign:'drawing'},art);
  assert.ok(c.layers.some(l=>l.colour==='#123456'));
  assert.ok(c.layers.length>1);
  assert.notDeepEqual(c.layers,createLeft({leftDesign:'drawing',drawingCaption:'My drawing'},art).layers);
  assert.deepEqual(createLeft({},art),original);
});
test('route station names, duplicate pen colours and optional drawing caption',()=>{
  const defaults=createLeft({leftDesign:'route'});
  for(const key of ['routeStart','routeMiddle','routeEnd']){
    assert.notDeepEqual(defaults.layers,createLeft({leftDesign:'route',[key]:'Home for Christmas'}).layers);
  }
  for(const leftDesign of ['ticket','route','parcel','drawing']){
    const colour=leftDesign==='drawing'?'#123456':'#205b43';
    const panel=createLeft({leftDesign,colours:Array(4).fill(colour)},art);
    assert.equal(panel.layers.length,1);
    assert.equal(panel.layers[0].colour,colour);
  }
  const blank=createLeft({leftDesign:'drawing',drawingCaption:'',leftFont:'a'.repeat(64)},art);
  assert.equal(blank.layers.length,1);
  assert.equal(blank.fontNeeded,false);
});

test('the plotted ticket and its tear-off stub both use cuddle wording',()=>{
  const settings=sanitise({leftDesign:'ticket'});
  const art=composeLeft(settings,null,null);
  for(const [text,colour,x0,x1,y0,y1] of [
    ['Valid for one big cuddle',settings.colours[2],5,69,29,36.9],
    ['CUDDLE',settings.colours[3],76,94,37,42],
  ]){
    const layer=art.layers.find(l=>l.colour===colour);
    const letters=layer.paths.filter(p=>p.every(([x,y])=>x>x0 && x<x1 && y>y0 && y<y1));
    const strokes=strokeLine(text,'sans',1).paths;
    assert.deepEqual(letters.map(p=>p.length),strokes.map(p=>p.length),text);
  }
});
