import test from 'node:test';
import assert from 'node:assert/strict';
import {createInside,createBack} from '../inside.mjs';
import {createCard,renderSVG,sanitise} from '../studio.mjs';

const first='a'.repeat(64), second='b'.repeat(64);
const stroke={name:'Test hand',line:(text,h)=>({
  paths:Array.from(text,(_,i)=>[[i*h,0],[i*h+h/3,-h]]), advance:text.length*h,missing:[]
})};
const faces=new Map([[first,stroke],[second,{...stroke,line:(text,h)=>stroke.line(text,h/2)}]]);
const points=layer=>layer.paths.flat();
const ys=layer=>points(layer).map(p=>p[1]);

test('recipient uses handwriting at the top left and an empty line keeps the previous layout',()=>{
  const s={size:150,insideGreeting:'Happy Christmas!',personalNote:'Love, Archie'};
  const old=createInside(s);
  assert.deepEqual(createInside({...s,recipient:' '}),old);
  const c=createInside({...s,recipient:'To Mummy and Daddy,'});
  const detail=c.layers.find(l=>l.colour==='#305a82');
  const top=detail.paths.filter(p=>p.every(([,y])=>y<40));
  assert.ok(top.length>12);
  assert.equal(Math.min(...top.flat().map(p=>p[0])),15);
  assert.equal(Math.min(...top.flat().map(p=>p[1])),14);
  assert.deepEqual(c.layers[0],old.layers[0]);
  assert.deepEqual(detail.paths.filter(p=>p.every(([,y])=>y>=40)),old.layers[1].paths);
  assert.doesNotMatch(renderSVG(c),/<text|NaN/);
});

test('recipient inherits the saved Mac handwriting or selects a different imported font',()=>{
  const settings={insideGreeting:'',personalNote:'',recipient:'ABC',noteFont:'custom',fontId:first};
  const migrated=sanitise(settings);
  assert.equal(migrated.noteFont,first);
  assert.equal(migrated.recipientFont,'handwriting');
  const c=createInside(settings,faces);
  assert.equal(c.fontNeeded,false); assert.equal(c.layers[0].paths.length,3);
  const other=createInside({...settings,recipientFont:second},faces);
  assert.notDeepEqual(c.layers,other.layers);
  assert.equal(createInside(settings).fontNeeded,true);
  assert.equal(createInside({...settings,recipientFont:'script'}).fontNeeded,false);
  assert.equal(createInside({...settings,recipient:' '}).fontNeeded,false);
});

test('all text and the print fit when a long recipient and long note share a small card',()=>{
  const c=createInside({recipient:'Mummy and Daddy '.repeat(7),insideGreeting:'Happy Christmas! '.repeat(5),
    personalNote:'Lots of Christmas love. '.repeat(19),inkPrint:'handprint',size:100});
  const greeting=c.layers.find(l=>l.colour==='#b4373d'),detail=c.layers.find(l=>l.colour==='#305a82');
  const low=Math.min(...ys(greeting)), high=Math.max(...ys(greeting));
  assert.ok(ys(detail).some(y=>y<low) && ys(detail).some(y=>y>high));
  assert.ok(ys(detail).every(y=>y<low || y>high));
  for(const l of c.layers) assert.ok(points(l).every(p=>p.every(v=>v>=7 && v<=93)));
});

test('imported fonts are independently available on the front, inside and back',()=>{
  for(const [build,settings] of [
    [createCard,{style:first,subtitleFont:second}],
    [createInside,{insideGreetingFont:first}],
    [createBack,{backFont:second}]
  ]){
    const imported=build(settings,faces);
    assert.ok(!imported.fontNeeded);
    assert.notEqual(renderSVG(imported),renderSVG(build({})));
    assert.equal(build(settings).fontNeeded,true);
    assert.doesNotMatch(renderSVG(imported),/<text|NaN/);
  }
});
