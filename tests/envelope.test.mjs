import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnvelope} from '../inside.mjs';
import {createCard,DEFAULTS,renderSVG,sanitise} from '../studio.mjs';

const address='The Christmas Workshop\n24 Holly Lane\nYORK\nYO1 1AA';
function bounds(paths){
  const points=paths.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  return {left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)};
}

test('envelope dimensions and text are independent of the card and persist',()=>{
  const old=sanitise({cardWidth:148,cardHeight:146,personalNote:'Inside note'});
  assert.equal(old.envelopeText,'');
  assert.equal(old.envelopeWidth,156);assert.equal(old.envelopeHeight,156);
  assert.equal(createEnvelope(old).layers.length,0);
  const settings={...old,envelopeText:address,envelopeWidth:162,envelopeHeight:114,envelopeSize:5,envelopeAlign:'centre'};
  assert.deepEqual(sanitise(JSON.parse(JSON.stringify(settings))),settings);
  assert.deepEqual(createCard(settings),createCard(old));
  const env=createEnvelope(settings);
  assert.equal(env.panel,'envelope');assert.equal(env.cardWidth,162);assert.equal(env.cardHeight,114);
  assert.equal(env.layers.length,1);
  const svg=renderSVG(env);
  assert.match(svg,/width="162mm" height="114mm" viewBox="0 0 162 114"/);
  assert.match(svg,/<title>Envelope label<\/title>/);
  assert.match(svg,/<path d="M/);assert.doesNotMatch(svg,/<text|<rect|<image|NaN|Inside note/);
  assert.equal(renderSVG(env,env.layers[0].colour),svg);
});

test('address lines, font, size and alignment affect the actual pen paths',()=>{
  const settings={envelopeText:'Family\nChristmas House',envelopeSize:4};
  const base=createEnvelope(settings);
  for(const edit of [{envelopeText:'Family Christmas House'},{envelopeFont:'script'},{envelopeSize:6},{envelopeAlign:'centre'}]){
    assert.notDeepEqual(createEnvelope({...settings,...edit}).layers,base.layers);
  }
  const id='a'.repeat(64);
  assert.ok(createEnvelope({...settings,envelopeFont:id}).fontNeeded);
  assert.equal(createEnvelope({envelopeFont:id,envelopeText:'  \n '}).fontNeeded,false);
  const imported={line:(s,h)=>({paths:s.trim()?[[[0,-h],[s.length*h,0]]]:[],missing:[]})};
  const loaded=createEnvelope({...settings,envelopeFont:id},new Map([[id,imported]]));
  assert.equal(loaded.fontNeeded,false);assert.ok(loaded.layers[0].paths.length);
  assert.deepEqual(createEnvelope({envelopeText:'Love 🎄'}).missing,['🎄']);
});

test('long labels fit inside small envelopes with a clear area for postage',()=>{
  for(const [width,height] of [[60,60],[110,220],[220,110]]){
    const env=createEnvelope({envelopeWidth:width,envelopeHeight:height,envelopeText:'Workshop\n'.repeat(45),envelopeSize:8});
    const b=bounds(env.layers[0].paths);
    assert.ok(b.left>=9.99 && b.right<=width-9.99);
    assert.ok(b.top>=Math.min(32,height*.35)-1e-6 && b.bottom<=height-9.99);
    assert.ok(env.scale<1);
  }
  const invalid=sanitise({envelopeWidth:0,envelopeHeight:1000,envelopeSize:-2,envelopeAlign:'other'});
  for(const key of ['envelopeWidth','envelopeHeight','envelopeAlign','envelopeSize'])assert.equal(invalid[key],DEFAULTS[key]);
});
