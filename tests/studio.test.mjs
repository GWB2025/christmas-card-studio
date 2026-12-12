import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULTS, DESIGNS, PALETTES, createCard, renderSVG, sanitise, lettering} from '../studio.mjs';
import {SUGGESTIONS} from '../inside.mjs';

test('the peckish rabbit joke adds front artwork to the detail pen and survives reopening the card',()=>{
  const joke=SUGGESTIONS.find(s=>s.label==='Snowmen · A peckish rabbit').message;
  for(const design of Object.keys(DESIGNS)){
    const draft={...DEFAULTS,design,greeting:'',subtitle:'',border:false};
    const plain=createCard(draft);
    const reopened=sanitise(JSON.parse(JSON.stringify({...draft,insideGreeting:joke})));
    const withRabbit=createCard(reopened);
    for(const layer of plain.layers){
      const single=renderSVG(withRabbit,layer.colour);
      const withPaths=withRabbit.layers.find(l=>l.colour===layer.colour).paths;
      if(layer.colour===draft.colours[3]){
        assert.ok(withPaths.length>layer.paths.length,design+' should have rabbit strokes');
        assert.deepEqual(withPaths.slice(0,layer.paths.length),layer.paths);
        assert.ok(renderSVG(withRabbit).includes(single.match(/<g\b[\s\S]*?<\/g>/)[0]));
        const added=withPaths.slice(layer.paths.length).flat();
        assert.ok(added.every(([x,y])=>x>8 && x<draft.cardWidth-8 && y>8 && y<draft.cardHeight*.7));
      }else assert.deepEqual(withPaths,layer.paths);
    }
    const other=SUGGESTIONS.find(s=>s.label==='Snowmen · A spare nose').message;
    assert.equal(renderSVG(createCard({...reopened,insideGreeting:other,personalNote:joke})),renderSVG(plain));
  }
});

test('the rabbit card and missing arm jokes select the corresponding snowmen artwork',()=>{
  const front={...DEFAULTS,design:'snowmen',greeting:'',subtitle:'',border:false};
  const cardFor=phrase=>{
    const suggestion=SUGGESTIONS.find(s=>s.message.includes(phrase));
    assert.ok(suggestion,phrase);
    return createCard({...front,insideGreeting:suggestion.message});
  };
  const rabbit=cardFor('Bring your nose.');
  assert.deepEqual(rabbit.layers,cardFor('Are you going to finish those?').layers);
  const dog=cardFor('Have you asked the dog?');
  const plain=createCard(front);
  assert.match(dog.title,/dog/i);
  assert.equal(dog.layers.length,plain.layers.length);
  assert.deepEqual(dog.layers.slice(0,3),plain.layers.slice(0,3));
  const detail=dog.layers.at(-1);
  assert.ok(detail.paths.length>plain.layers.at(-1).paths.length);
  assert.ok(detail.paths.flat().every(([x,y])=>x>8 && x<140 && y>8 && y<100));
  assert.ok(renderSVG(dog).includes(renderSVG(dog,detail.colour).match(/<g\b[\s\S]*?<\/g>/)[0]));
  for(const phrase of ['picking his nose','Another scarf!']){
    assert.deepEqual(cardFor(phrase).layers,plain.layers);
  }
});
test('Santa’s sleigh and carrot scenes have separate registered pen passes clear of the lettering',()=>{
  const settings={...DEFAULTS,greeting:'',subtitle:'',border:false,colours:PALETTES.carrot.colours};
  for(const design of ['santa','carrotRequest']){
    assert.ok(Object.hasOwn(DESIGNS,design),design);
    const front=createCard({...settings,design});
    assert.equal(front.layers.length,4);
    const full=renderSVG(front);
    for(const layer of front.layers){
      assert.ok(layer.paths.flat().every(([x,y])=>x>=13 && x<=135 && y>=10 && y<96));
      assert.ok(full.includes(renderSVG(front,layer.colour).match(/<g\b[\s\S]*?<\/g>/)[0]));
    }
    assert.equal(createCard({...settings,design,colours:PALETTES.three.colours}).layers.length,3);
  }
  const sleigh=createCard({...settings,design:'santa'});
  const trio=createCard({...settings,design:'carrotRequest'});
  assert.notDeepEqual(sleigh.layers,trio.layers);
});
test('each design produces four usable colour passes inside the measured panel', () => {
  for (const design of Object.keys(DESIGNS)) {
    for (const size of [100, 148, 152.4, 170]) {
      const card = createCard({...DEFAULTS, design, cardWidth:size,cardHeight:size});
      assert.equal(card.layers.length, 4);
      for (const layer of card.layers) {
        assert.ok(layer.paths.length > 0);
        for (const path of layer.paths) {
          assert.ok(path.length > 1);
          for (const point of path) for (const v of point) {
            assert.ok(Number.isFinite(v) && v >= 0.04*size && v <= 0.96*size, design+' '+v);
          }
        }
      }
    }
  }
});
test('single-pen exports preserve geometry, physical page and registration', () => {
  const card = createCard({...DEFAULTS, cardWidth:148,cardHeight:148});
  const all = renderSVG(card);
  assert.match(all, /width="148mm" height="148mm" viewBox="0 0 148 148"/);
  assert.doesNotMatch(all, /<(rect|text|image|use|line|circle|polyline)\b/);
  for (const layer of card.layers) {
    const svg = renderSVG(card, layer.colour);
    assert.equal((svg.match(/inkscape:groupmode="layer"/g)||[]).length,1);
    const group = svg.match(/<g\b[\s\S]*?<\/g>/)[0];
    assert.ok(all.includes(group));
  }
});
test('changing palettes, merging identical pen colours and switching off the border', () => {
  const base = createCard(DEFAULTS);
  const other = createCard({...DEFAULTS, colours:PALETTES.frost.colours, border:false});
  assert.notEqual(base.layers[0].colour, other.layers[0].colour);
  assert.ok(other.layers.flatMap(x=>x.paths).length < base.layers.flatMap(x=>x.paths).length);
  const mono = createCard({...DEFAULTS, colours:Array(4).fill('#123456')});
  assert.equal(mono.layers.length,1);
  assert.equal(mono.layers[0].paths.length,base.layers.flatMap(x=>x.paths).length);
});
test('lettering supports cases and punctuation, both lines may be left empty', () => {
  for (const style of ['script','sans']) {
    assert.ok(lettering("Merry Christmas, Gordon!",style,75,110,9,110).length > 20);
    assert.deepEqual(lettering(' ',style,75,110,9,110),[]);
  }
  const empty = createCard({...DEFAULTS, greeting:'', subtitle:''});
  assert.ok(empty.layers.flatMap(x=>x.paths).length < createCard(DEFAULTS).layers.flatMap(x=>x.paths).length);
});
test('damaged drafts fall back to usable settings and unsupported characters are reported', () => {
  const s = sanitise({design:'wrong', size:'bad', width:0, colours:[], greeting:'<hi>🎅'});
  assert.equal(s.cardWidth,DEFAULTS.cardWidth);
  assert.equal(s.cardHeight,DEFAULTS.cardHeight);
  assert.equal(s.design,DEFAULTS.design);
  assert.deepEqual(s.colours,DEFAULTS.colours);
  assert.ok(createCard(s).missing.includes('🎅'));
  assert.doesNotMatch(renderSVG(createCard(s)), /<hi>|🎅|NaN|undefined/);
});
test('the three-pen Christmas preset exports precisely red, green and blue', () => {
  const card = createCard({...DEFAULTS, colours:PALETTES.three.colours});
  assert.deepEqual(new Set(card.layers.map(l=>l.colour)),new Set(DEFAULTS.colours.slice(1)));
});

test('the two snowmen have facing carrot silhouettes and both noses use a single pen', () => {
  const design='snowmen';
  assert.equal(sanitise({design}).design,design);
  const colours=PALETTES.carrot.colours;
  const front=createCard({...DEFAULTS,design,colours,border:false,greeting:'',subtitle:'',cardWidth:150,cardHeight:150});
  const noses=front.layers.find(layer=>layer.colour===colours[0]);
  const contours=noses.paths.filter(path=>path.length>3 && path[0].every((v,i)=>v===path.at(-1)[i]));
  assert.equal(contours.length,2);
  for(const [side,path] of contours.entries()){
    const xs=path.map(([x])=>x), left=Math.min(...xs), right=Math.max(...xs);
    assert.ok(right-left>8);
    assert.ok(side===0 ? right<75 : left>75);
    const tip=side===0 ? right : left;
    const base=side===0 ? left : right;
    const thicknessAt=x=>{
      const ys=path.filter(([px])=>Math.abs(px-x)<1.5).map(([,y])=>y);
      return Math.max(...ys)-Math.min(...ys);
    };
    assert.ok(thicknessAt(base)>thicknessAt(tip)+1);
  }
  assert.equal(front.layers.length,4);
  assert.ok(renderSVG(front).includes(renderSVG(front,noses.colour).match(/<g\b[\s\S]*?<\/g>/)[0]));
});

test('tree, toys and snowman artwork leave the front lettering clear and retain every pen pass',()=>{
  const signatures=new Set();
  for(const design of ['parcels','toys','snowman']){
    assert.ok(Object.hasOwn(DESIGNS,design),'Missing design: '+design);
    const bare={...DEFAULTS,design,cardWidth:150,cardHeight:150,border:false,greeting:'',subtitle:''};
    const card=createCard(bare);
    const paths=card.layers.flatMap(l=>l.paths);
    assert.equal(card.layers.length,4);
    assert.ok(paths.flat().every(([x,y])=>x>=12 && x<=138 && y>=10 && y<=98));
    for(const path of paths) assert.ok(path.some(([x,y])=>Math.hypot(x-path[0][0],y-path[0][1])>.2));
    for(const layer of card.layers){
      const single=renderSVG(card,layer.colour);
      assert.equal((single.match(/<path /g)||[]).length,layer.paths.length);
    }
    assert.equal(createCard({...bare,colours:PALETTES.three.colours}).layers.length,3);
    signatures.add(JSON.stringify(paths));
  }
  assert.equal(signatures.size,3);
});

test('all five Toybox Express wheels use only the Detail pen and meet the rail',()=>{
  const card=createCard({design:'toys',border:false,greeting:'',subtitle:''});
  function strokes(colour){
    return Array.from(renderSVG(card,colour).matchAll(/<path d="([^"]+)"/g),
      ([,d])=>d.slice(1).split('L').map(pair=>pair.split(' ').map(Number)));
  }
  const pens=PALETTES.classic.colours;
  const tracks=strokes(pens[1]).filter(p=>p.length===2 && p[0][1]===p[1][1] && p[1][0]-p[0][0]>90);
  assert.equal(tracks.length,1);
  const [start,end]=tracks[0],railY=start[1];
  const rims=strokes(pens[3]).filter(p=>p.length>2 && p[0][0]===p.at(-1)[0] &&
    p[0][1]===p.at(-1)[1] && Math.max(...p.map(point=>point[1]))===railY);
  assert.equal(rims.length,5);
  const counts=[];
  for(const rim of rims){
    const contact=rim.find(p=>p[1]===railY);
    assert.ok(start[0]<=contact[0] && contact[0]<=end[0]);
    const radius=(railY-Math.min(...rim.map(p=>p[1])))/2;
    const inWheel=p=>p.every(([x,y])=>Math.hypot(x-contact[0],y-(railY-radius))<=radius+.02);
    for(const other of pens.slice(0,3)) assert.equal(strokes(other).filter(inWheel).length,0);
    counts.push(strokes(pens[3]).filter(inWheel).length);
  }
  // Three concentric circles per wheel, plus eight spokes in the driving wheel.
  assert.deepEqual(counts.sort((a,b)=>a-b),[3,3,3,3,11]);
});
