import test from 'node:test';
import assert from 'node:assert/strict';
import {createBack,createInside} from '../inside.mjs';
import {createCard,renderSVG,sanitise} from '../studio.mjs';

function bounds(card){
  const points=card.layers[0].paths.flat();
  const xs=points.map(([x])=>x), ys=points.map(([,y])=>y);
  return {left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)};
}
function near(actual,expected){assert.ok(Math.abs(actual-expected)<1e-7,actual+' versus '+expected);}

test('older back messages migrate once to their chosen position, including an empty draft',()=>{
  for(const [old,pos] of [['top','backTop'],['middle','backMiddle'],['bottom','backBottom'],['elsewhere','backBottom']]){
    const draft=sanitise({backMessage:'Made by Sam',backPosition:old,personalNote:'Love, Sam'});
    assert.equal(draft[pos],'Made by Sam');
    assert.equal(draft.backLicenceEnabled,false);
    assert.deepEqual(sanitise(JSON.parse(JSON.stringify(draft))),draft);
    const edited={...draft,[pos]:'',backTop:'Happy Christmas'};
    assert.deepEqual(createCard(edited),createCard(draft));
    assert.deepEqual(createInside(edited),createInside(draft));
  }
  assert.deepEqual(createBack({backPosition:'bottom',backMessage:''}).layers,[]);
});

test('new cards have the editable Grandad licence below any bottom message',()=>{
  const s=sanitise({});
  assert.equal(s.backLicenceEnabled,true);
  assert.match(s.backLicence,/Grandad/);assert.match(s.backLicence,/mince pie/);
  const fresh=createBack(s);
  near(bounds(fresh).bottom,134);
  assert.ok(fresh.layers[0].paths.length>10);
  const bottomOnly=createBack({...s,backBottom:'Made with Grandad',backLicenceEnabled:false});
  const both=createBack({...s,backBottom:'Made with Grandad'});
  const paths=both.layers[0].paths,divider=bottomOnly.layers[0].paths.length;
  near(Math.max(...paths.slice(divider).flat().map(p=>p[1])),134);
  assert.ok(Math.min(...paths.slice(divider).flat().map(p=>p[1]))-Math.max(...paths.slice(0,divider).flat().map(p=>p[1]))>=3);
  const noLicence={...s,backTop:'Top',backLicenceEnabled:false};
  assert.deepEqual(createBack(noLicence),createBack({...noLicence,backLicence:'Different'}));
  assert.notDeepEqual(fresh.layers,createBack({...s,backLicence:'One biscuit please!'}).layers);
});

test('three independently editable blocks stay centred, separated and within stock at any length',()=>{
  for(const [cardWidth,cardHeight] of [[148,146],[170,100],[100,170]]){
    for(const msg of ['Joy','Christmas greetings to our family. '.repeat(12)]){
      const s={cardWidth,cardHeight,backLicenceEnabled:false};
      const keys=['backTop','backMiddle','backBottom'];
      const c=createBack({...s,backTop:msg,backMiddle:msg,backBottom:msg});
      assert.equal(c.layers.length,1);
      const counts=keys.map(key=>createBack({...s,[key]:msg}).layers[0].paths.length);
      let n=0;
      const boxes=counts.map(count=>{
        const paths=c.layers[0].paths.slice(n,n+count);n+=count;
        return bounds({layers:[{paths}]});
      });
      near(boxes[0].top,12);near((boxes[1].bottom+boxes[1].top)/2,cardHeight/2);
      near(boxes[2].bottom,cardHeight-12);
      assert.ok(boxes[1].top-boxes[0].bottom>=3.99 && boxes[2].top-boxes[1].bottom>=3.99);
      for(const b of boxes) assert.ok(b.left>=11.9999 && b.right<=cardWidth-11.9999);
    }
  }
});

test('the same strokes move as a block between top, middle and bottom',()=>{
  for(const size of [100,148,152.4,170]){
    const placements=['top','middle','bottom'].map(backPosition=>createBack({backPosition,cardWidth:size,cardHeight:size,backMessage:'Made with love\nby Sam and Grandad.'}));
    const [top,middle,bottom]=placements.map(bounds);
    near(top.top,12);
    near((middle.top+middle.bottom)/2,size/2);
    near(bottom.bottom,size-12);
    for(const [index,card] of placements.entries()){
      const box=bounds(card);
      near((box.left+box.right)/2,size/2);
      assert.ok(box.left>=12 && box.right<=size-12);
      assert.equal(card.scale,1);
      if(index===0) continue;
      const dy=box.top-top.top;
      const points=card.layers[0].paths.flat();
      placements[0].layers[0].paths.flat().forEach(([x,y],i)=>{
        near(points[i][0],x); near(points[i][1],y+dy);
      });
    }
  }
});

test('back lettering wraps, honours newlines and fits very tall messages',()=>{
  const sample='Happy Christmas from all of us';
  const height=card=>{const box=bounds(card);return box.bottom-box.top;};
  assert.ok(height(createBack({backMessage:sample+'\n'+sample}))>height(createBack({backMessage:sample})));
  for(const backMessage of ['Christmas'.repeat(40),'Merry\n'.repeat(65)]){
    const card=createBack({size:100,backMessage,backPosition:'top'}), box=bounds(card);
    assert.ok(box.left>=12-1e-7 && box.right<=88+1e-7 && box.bottom<=88+1e-7);
    assert.ok(height(card)>6);
  }
  assert.ok(createBack({size:100,backMessage:'Merry\n'.repeat(65)}).scale<1);
});

test('back SVG exports one physical detail-pen layer and handles blank and missing characters',()=>{
  const card=createBack({size:148,width:.5,colours:['#101010','#202020','#303030','#445566'],personalNote:'Private',noteFont:'custom'});
  assert.equal(card.layers.length,1);
  assert.equal(card.layers[0].colour,'#445566');
  const svg=renderSVG(card);
  assert.equal(renderSVG(card,'#445566'),svg);
  assert.match(svg,/<title>Card back/); assert.match(svg,/width="148mm" height="148mm"/);
  assert.match(svg,/stroke="#445566" stroke-width="0.5"/);
  assert.match(svg,/<path d="M/); assert.doesNotMatch(svg,/<text|<image|Private/);
  assert.deepEqual(createBack({backMessage:'  \n '}).layers,[]);
  assert.deepEqual(createBack({backMessage:'Love 🎄'}).missing,['🎄']);
});
