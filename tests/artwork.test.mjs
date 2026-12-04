import test from 'node:test';
import assert from 'node:assert/strict';
import {createLeft,buildArtwork} from '../artwork.mjs';
import {renderSVG,sanitise} from '../studio.mjs';
const path=(type,...values)=>({type,values});
const shapes=[
  {colour:'#b4373d',commands:[path('M',20,10),path('L',120,10),path('L',120,60),path('Z'),path('M',35,25),path('L',45,25)]},
  {colour:'#305a82',commands:[path('M',35,25),path('C',45,12,65,47,75,25)]}
];
test('imported subpaths, corners and pen colours survive fitting and export',()=>{
  const art=buildArtwork(shapes);
  const card=createLeft({},art);
  assert.equal(card.layers.length,2); assert.equal(card.layers[0].paths.length,2);
  assert.deepEqual(card.layers[0].paths[0],[[8,40],[140,40],[140,106],[8,40]]);
  assert.ok(card.layers[1].paths[0].length>3);
  const svg=renderSVG(card);
  assert.match(svg,/width="148mm" height="146mm"/);
  assert.match(svg,/<title>Inside left/);
  assert.doesNotMatch(renderSVG(card,'#305a82'),/#b4373d/);
});
test('scaling stays centred on the current stock, including one-dimensional artwork',()=>{
  const art=buildArtwork([{colour:'#000000',commands:[path('M',-4,2),path('L',-4,72)]}]);
  const card=createLeft({cardWidth:160,cardHeight:100,leftScale:50},art);
  assert.deepEqual(card.layers[0].paths[0],[[80,29],[80,71]]);
  assert.equal(sanitise({leftScale:0}).leftScale,100);
  assert.equal(sanitise({}).leftScale,100);
  assert.deepEqual(createLeft({}).layers,[]);
});
test('empty, degenerate and invalid geometry is rejected before it can replace artwork',()=>{
  for(const commands of [[],[path('M',1,1),path('L',1,1)],[path('M',0,0),path('L',NaN,1)]])
    assert.throws(()=>buildArtwork([{colour:'#000000',commands}]));
});
