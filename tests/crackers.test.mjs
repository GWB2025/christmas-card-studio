import test from 'node:test';
import assert from 'node:assert/strict';
import {createCard, DESIGNS, PALETTES, renderSVG} from '../studio.mjs';
import {createInside, SUGGESTIONS} from '../inside.mjs';

const jokes = SUGGESTIONS.filter(s=>s.label.startsWith('Cracker · '));
const punchlines = {
  knittingTree:'They keep dropping their needles!',
  twoDeer:'They were two deer!',
  minceSpy:'A mince spy!',
  lostPenguin:'Lost!',
  firstClass:'“Stick with me and we’ll go places!”',
  strongman:'An abdominal snowman!',
  sandyClaws:'Sandy Claws!'
};

test('each Christmas cracker joke has its own selectable front and punchline',()=>{
  assert.equal(jokes.length,Object.keys(punchlines).length);
  for(const [design,punchline] of Object.entries(punchlines)){
    const joke=jokes.find(s=>s.front===design);
    assert.ok(joke,design);
    assert.ok(joke.message.replaceAll('\n',' ').endsWith(punchline));
    assert.equal(joke.label,'Cracker · '+DESIGNS[design].name);
  }
});

test('cracker fronts fit above the greeting and export matching three or four pen passes',()=>{
  const drawings=new Set();
  for(const design of Object.keys(punchlines)){
    for(const [palette,count] of [['classic',4],['three',3]]){
      const card=createCard({design,greeting:'',subtitle:'',border:false,colours:PALETTES[palette].colours});
      assert.equal(card.design,design);
      assert.equal(card.layers.length,count);
      const svg=renderSVG(card);
      assert.match(svg,/width="148mm" height="146mm"/);
      for(const layer of card.layers){
        assert.ok(layer.paths.flat().every(([x,y])=>x>=13 && x<=135 && y>=10 && y<96),design);
        assert.ok(svg.includes(renderSVG(card,layer.colour).match(/<g\b[\s\S]*?<\/g>/)[0]));
      }
      if(palette==='classic') drawings.add(JSON.stringify(card.layers));
    }
  }
  assert.equal(drawings.size,Object.keys(punchlines).length);
});

test('each cracker joke fits between the recipient and the sign-off in both built-in fonts',()=>{
  for(const {message,front} of jokes){
    for(const insideGreetingFont of ['sans','script']){
      const card=createInside({design:front,insideGreeting:message,insideGreetingFont,
        recipient:'To Mummy and Daddy,',personalNote:'With love, Grandad'});
      assert.deepEqual(card.missing,[]);
      assert.equal(card.scale,1);
      assert.ok(card.layers[0].paths.flat().every(([x,y])=>x>=14 && x<=134 && y>24 && y<122),front);
    }
  }
});
