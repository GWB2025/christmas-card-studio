import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULTS, sanitise, createCard, renderSVG} from '../studio.mjs';
import {createInside, SUGGESTIONS} from '../inside.mjs';
import {outlineFace, strokeFace} from '../handwriting.mjs';
import opentype from '../vendor/opentype.min.js';

function bounds(paths) {
  const points=paths.flat();
  return [Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),
    Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];
}
test('existing front drafts gain independent inside text',()=>{
  const old=sanitise({greeting:'For you',size:148});
  assert.ok(old.insideGreeting);
  assert.equal(old.personalNote,'');
  assert.equal(renderSVG(createCard(old)),renderSVG(createCard({...old,personalNote:'HI'})));
  assert.equal(sanitise({insideGreeting:''}).insideGreeting,'');
});
test('suggestions leave space for a separate note below, including after wrapping',()=>{
  assert.ok(SUGGESTIONS.length>=5);
  for(const {message} of SUGGESTIONS){
    const c=createInside({...DEFAULTS,cardWidth:148,cardHeight:148,insideGreeting:message,personalNote:'We loved seeing you in the summer.\n\nWith love,\nGordon'});
    assert.equal(c.layers.length,2);
    const [a,b]=c.layers.map(l=>bounds(l.paths));
    assert.ok(a[3]+3<b[1]);
    for(const xy of [a,b]) assert.ok(xy.every(v=>v>7 && v<141));
    assert.match(renderSVG(c),/<title>Inside right/);
    assert.doesNotMatch(renderSVG(c),/<text\b|<image\b|NaN/);
    for(const l of c.layers) assert.ok(renderSVG(c).includes(renderSVG(c,l.colour).match(/<g\b[\s\S]*?<\/g>/)[0]));
  }
});
test('long lines and deliberate line breaks fit a square panel',()=>{
  for(const size of [100,152.4,170]){
    const c=createInside({...DEFAULTS,cardWidth:size,cardHeight:size,insideGreeting:'Happy Christmas',personalNote:'W'.repeat(70)+'\n\n'+'A long message for the family. '.repeat(9)});
    for(const l of c.layers) for(const path of l.paths) for(const p of path) assert.ok(p.every(v=>v>0.05*size && v<0.95*size));
  }
});

test('snowman jokes offer separate setups and punchlines in plot-ready lettering',()=>{
  const jokes=SUGGESTIONS.filter(({label})=>label.startsWith('Snowmen'));
  assert.ok(jokes.some(({message})=>message==='What did one snowman say to the other?\nCan you smell carrots?'));
  assert.ok(new Set(jokes.map(({message})=>message)).size>=3);
  for(const {message} of jokes){
    assert.ok(message.includes('\n'));
    const inside=createInside({...DEFAULTS,design:'snowmen',insideGreeting:message});
    assert.deepEqual(inside.missing,[]);
    assert.ok(inside.layers[0].paths.length>0);
  }
});
test('all four favourite jokes fit the measured inside panel with a recipient and sign-off',()=>{
  const favourites=[
    'Why was the snowman staring at a bag of carrots? He was picking his nose!',
    'What did the rabbit write in his Christmas card to the snowman? “Wish you were here. Bring your nose.”',
    '“I’m sure I had two arms yesterday.” “Have you asked the dog?”',
    'What did the snowman say when he opened his Christmas present? “Another scarf! Has nobody noticed I haven’t got any trousers?”'
  ];
  for(const text of favourites){
    const matches=SUGGESTIONS.filter(s=>s.message.replaceAll('\n',' ')===text);
    assert.equal(matches.length,1,text);
    const insideGreeting=matches[0].message;
    for(const insideGreetingFont of ['sans','script']){
      const inside=createInside({...DEFAULTS,insideGreeting,insideGreetingFont,recipient:'To Mummy and Daddy,',personalNote:'Love, Grandad'});
      assert.deepEqual(inside.missing,[]);
      assert.equal(inside.scale,1);
      const [left,top,right,bottom]=bounds(inside.layers[0].paths);
      assert.ok(left>=14 && right<=134 && top>24 && bottom<122);
      assert.match(renderSVG(inside),/width="148mm" height="146mm"/);
    }
  }
});
test('the five Santa jokes fit with a recipient and sign-off and have matching front designs',()=>{
  const favourites=[
    ['My brake light’s gone!', 'santa'],
    ['Have you kept the receipt?', 'santa'],
    ['nose to turn green!', 'santa'],
    ['It was on the house!', 'santa'],
    ['Certainly not! I’m using it!', 'carrotRequest']
  ];
  for(const [punchline,front] of favourites){
    const matches=SUGGESTIONS.filter(s=>s.message.replaceAll('\n',' ').includes(punchline));
    assert.equal(matches.length,1,punchline);
    const [joke]=matches;
    assert.equal(joke.front,front);
    assert.equal(sanitise({design:joke.front}).design,front);
    for(const insideGreetingFont of ['sans','script']){
      const inside=createInside({...DEFAULTS,design:front,insideGreeting:joke.message,insideGreetingFont,
        recipient:'To Mummy and Daddy,',personalNote:'With love, Grandad'});
      assert.deepEqual(inside.missing,[]);
      assert.equal(inside.scale,1);
      const [left,top,right,bottom]=bounds(inside.layers[0].paths);
      assert.ok(left>=14 && right<=134 && top>24 && bottom<122);
      assert.match(renderSVG(inside),/width="148mm" height="146mm"/);
    }
  }
});
test('blank inside, note only, missing characters and single-pen exports',()=>{
  assert.equal(createInside({...DEFAULTS,insideGreeting:' ',personalNote:''}).layers.length,0);
  assert.equal(createInside({...DEFAULTS,insideGreeting:'',personalNote:'Love'}).layers.length,1);
  const mono=createInside({...DEFAULTS,colours:Array(4).fill('#334455'),personalNote:'Hi 🎄'});
  assert.equal(mono.layers.length,1);
  assert.ok(mono.missing.includes('🎄'));
});
test('an unavailable imported font cannot silently substitute a different note',()=>{
  const s={...DEFAULTS,noteFont:'custom',personalNote:'Love'};
  const c=createInside(s);
  assert.ok(c.fontNeeded);
  assert.equal(c.layers.length,1);
});
test('TrueType/OpenType paths retain curves, counters and separate contours',()=>{
  const p=new opentype.Path(); p.moveTo(0,0);p.quadTo(250,1000,500,0);p.lineTo(0,0);p.close();p.moveTo(160,90);p.curveTo(180,200,320,220,340,90);p.close();
  const blank=new opentype.Glyph({name:'.notdef',advanceWidth:500,path:new opentype.Path()});
  const a=new opentype.Glyph({name:'A',unicode:65,advanceWidth:560,path:p});
  const f=new opentype.Font({familyName:'Test pen',styleName:'Regular',unitsPerEm:1000,ascender:800,descender:-200,glyphs:[blank,a]});
  const face=outlineFace(opentype.parse(f.toArrayBuffer()));
  const c=createInside({...DEFAULTS,insideGreeting:'',noteFont:'custom',personalNote:'AA'},face);
  assert.equal(c.layers[0].paths.length,4);
  assert.ok(c.layers[0].paths.every(p=>p.length>4));
  assert.equal(c.fontNeeded,false);
});
test('single-line SVG glyphs keep open strokes, advance widths and descenders',()=>{
  const face=strokeFace({units:1000,cap:650,advance:480,glyphs:[{char:'g',advance:500,d:'M0 350 Q250 650 430 300 L380 -180 M50 0 L250 90'}]},opentype);
  const c=createInside({...DEFAULTS,insideGreeting:'',noteFont:'custom',personalNote:'gg'},face);
  assert.equal(c.layers[0].paths.length,4);
  assert.notDeepEqual(c.layers[0].paths[0][0],c.layers[0].paths[0].at(-1));
});

test('legacy drafts and unrecognised print choices use no inside icon',()=>{
  assert.equal(sanitise({}).inkPrint,'none');
  assert.equal(sanitise({inkPrint:'typo'}).inkPrint,'none');
  assert.equal(renderSVG(createInside({...DEFAULTS,personalNote:'Love'})),
    renderSVG(createInside({...DEFAULTS,inkPrint:'none',personalNote:'Love'})));
});

for(const inkPrint of ['handprint','thumbprint']){
  test(inkPrint+' can plot alone and shares the note pen when both are present',()=>{
    const settings={...DEFAULTS,inkPrint,insideGreeting:'',personalNote:''};
    const stamp=createInside(settings);
    assert.equal(stamp.layers.length,1);
    assert.equal(stamp.layers[0].colour,settings.colours[3]);
    const strokes=stamp.layers[0].paths.length;
    assert.ok(strokes>=5);
    for(const size of [100,148,152.4,170]){
      const card=createInside({...settings,cardWidth:size,cardHeight:size,insideGreeting:'Happy Christmas!',
        personalNote:'With a great big Christmas hug for you,\nSam'});
      assert.equal(card.layers.length,2);
      const [greeting,signOff]=card.layers;
      const noteBox=bounds(signOff.paths.slice(0,-strokes)), printBox=bounds(signOff.paths.slice(-strokes));
      assert.ok(printBox[0]-noteBox[2]>2);
      assert.ok(bounds(greeting.paths)[3]<Math.min(noteBox[1],printBox[1]));
      for(const l of card.layers) for(const p of l.paths) for(const xy of p) assert.ok(xy.every(v=>Number.isFinite(v)&&v>size*.04&&v<size*.96));
      const pass=renderSVG(card,settings.colours[3]);
      assert.equal((pass.match(/<path /g)||[]).length,signOff.paths.length);
    }
    assert.equal(renderSVG(createCard(settings)),renderSVG(createCard(DEFAULTS)));
  });
}
