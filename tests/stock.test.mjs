import test from 'node:test';
import assert from 'node:assert/strict';
import {createCard,DESIGNS,renderSVG,sanitise} from '../studio.mjs';
import {createBack,createInside} from '../inside.mjs';

function dimensions(s){return [s.cardWidth,s.cardHeight];}
function close(actual,expected){assert.ok(Math.abs(actual-expected)<1e-8,actual+' vs '+expected);}
function extents(paths){
  const points=paths.flat(), xs=points.map(([x])=>x), ys=points.map(([,y])=>y);
  return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
}

test('new cards and nominal six-inch drafts take the measured stock dimensions',()=>{
  for(const draft of [null,{}, {size:152.4}, {size:'bad'}]) assert.deepEqual(dimensions(sanitise(draft)),[148,146]);
  const card=sanitise({size:152.4,design:'toys',recipient:'To Mum',width:.55});
  assert.equal(card.design,'toys'); assert.equal(card.recipient,'To Mum'); assert.equal(card.width,.55);
  assert.deepEqual(dimensions(sanitise({size:145})),[145,145]);
  assert.deepEqual(dimensions(sanitise({cardWidth:152.4,cardHeight:152.4})),[152.4,152.4]);
  assert.deepEqual(dimensions(sanitise({cardWidth:160.5,cardHeight:-10})),[160.5,146]);
  assert.deepEqual(sanitise(JSON.parse(JSON.stringify(card))),card);
});

test('each panel and pen file uses the measured rectangle and fits either orientation',()=>{
  for(const [cardWidth,cardHeight] of [[148,146],[100,170],[170,100],[147.5,145.8]]){
    const settings={cardWidth,cardHeight,personalNote:'With love,\nGrandad',recipient:'To Mummy and Daddy,',inkPrint:'thumbprint'};
    const cards=[...Object.keys(DESIGNS).map(design=>createCard({...settings,design})),createInside(settings),createBack(settings)];
    for(const card of cards){
      assert.deepEqual(dimensions(card),[cardWidth,cardHeight]);
      const page='width="'+cardWidth+'mm" height="'+cardHeight+'mm" viewBox="0 0 '+cardWidth+' '+cardHeight+'"';
      for(const colour of [null,...card.layers.map(l=>l.colour)]) assert.ok(renderSVG(card,colour).includes(page));
      const [x0,y0,x1,y1]=extents(card.layers.flatMap(l=>l.paths));
      assert.ok(x0>0 && y0>0 && x1<cardWidth && y1<cardHeight);
    }
  }
});

test('artwork keeps its proportions and the border follows all four edges',()=>{
  const bare={border:false,greeting:'',subtitle:''};
  const square=createCard({...bare,cardWidth:146,cardHeight:146});
  const rect=createCard({...bare,cardWidth:148,cardHeight:146});
  for(let i=0;i<rect.layers.length;i++){
    const a=square.layers[i].paths.flat(), b=rect.layers[i].paths.flat();
    for(let p=0;p<a.length;p++){close(b[p][0],a[p][0]+1);close(b[p][1],a[p][1]);}
  }
  const framed=createCard({cardWidth:148,cardHeight:146});
  const [x0,y0,x1,y1]=extents(framed.layers.flatMap(l=>l.paths));
  close(x0,y0);close(148-x1,x0);close(146-y1,y0);
});

test('back text is centred on the measured width and positioned against the measured height',()=>{
  for(const backPosition of ['top','middle','bottom']){
    const c=createBack({backPosition});
    const [left,top,right,bottom]=extents(c.layers[0].paths);
    close((left+right)/2,74);
    if(backPosition==='top') close(top,12);
    if(backPosition==='middle') close((top+bottom)/2,73);
    if(backPosition==='bottom') close(bottom,134);
  }
});
