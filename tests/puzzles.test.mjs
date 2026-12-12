import test from 'node:test';
import assert from 'node:assert/strict';
import {PUZZLES, NOTICES} from '../puzzle-book.mjs';
import {createBack, createAnswer} from '../inside.mjs';
import {renderSVG, sanitise, GRANDAD_LICENCE} from '../studio.mjs';

function editions(kind){
  const all=Object.values(PUZZLES).filter(p=>p.kind===kind);
  assert.equal(all.length,2);
  assert.notDeepEqual(all[0],all[1]);
  return all;
}

// Independently solve the clues. Stop as soon as a second answer is found.
function solve(rows){
  const n=rows.length,box=Math.sqrt(n),cells=rows.join('').split(''),answers=[];
  function visit(){
    let best,options;
    for(let i=0;i<n*n;i++){
      if(cells[i]!=='.') continue;
      const row=Math.floor(i/n),col=i%n,used=new Set();
      for(let j=0;j<n;j++){
        used.add(cells[row*n+j]);
        used.add(cells[col+j*n]);
        used.add(cells[(row-row%box+Math.floor(j/box))*n+col-col%box+j%box]);
      }
      const choices=Array.from({length:n},(_,k)=>String(k+1)).filter(c=>!used.has(c));
      if(!choices.length) return;
      if(!options||options.length>choices.length){options=choices;best=i;}
    }
    if(!options){answers.push(cells.join(''));return;}
    for(const v of options){
      cells[best]=v;visit();cells[best]='.';
      if(answers.length>1) return;
    }
  }
  visit();
  return answers;
}

test('all junior and full Sudokus have exactly one valid answer',()=>{
  for(const [kind,n] of [['junior',4],['sudoku',9]]) for(const {grid,solution} of editions(kind)){
    assert.equal(grid.length,n);
    assert.ok(grid.join('').includes('.'));
    assert.deepEqual(solve(grid),[solution.join('')]);
    const digits='123456789'.slice(0,n),b=Math.sqrt(n);
    for(let i=0;i<n;i++){
      const square=Array.from({length:n},(_,j)=>solution[i-i%b+Math.floor(j/b)][i%b*b+j%b]);
      for(const line of [solution[i].split(''),solution.map(r=>r[i]),square])
        assert.equal(line.sort().join(''),digits);
    }
  }
});

test('the six cryptic answers match their crossings, numbers and explanations',()=>{
  for(const p of editions('cryptic')){
    const rows=p.solution;
    assert.equal(rows.length,5);
    assert.ok(rows.every((r,i)=>(i%2?/^[A-Z]#[A-Z]#[A-Z]$/:/^[A-Z]{5}$/).test(r)));
    assert.deepEqual(p.clues.map(c=>c.number),[1,4,5,1,2,3]);
    const cols=[0,2,4].map(i=>rows.map(row=>row[i]).join(''));
    assert.deepEqual(p.clues.map(c=>c.answer),[rows[0],rows[2],rows[4],...cols]);
    for(const c of p.clues) assert.ok(c.hint && c.explanation);
  }
});

test('each hidden word appears exactly once in eight directions and the key traces it',()=>{
  for(const {grid,words} of editions('search')){
    assert.equal(words.length,8);
    assert.equal(new Set(words.map(w=>w.word)).size,8);
    for(const {word,start,end} of words){
      const hits=[];
      for(let y=0;y<grid.length;y++) for(let x=0;x<grid[y].length;x++)
        for(const dy of [-1,0,1]) for(const dx of [-1,0,1]){
          if((dx||dy) && [...word].every((ch,i)=>grid[y+dy*i]?.[x+dx*i]===ch))
            hits.push([[x,y],[x+dx*(word.length-1),y+dy*(word.length-1)]]);
        }
      assert.deepEqual(hits,[[start,end]],word);
    }
  }
});

test('circled answers in the word searches have separate outlines',()=>{
  for(const {words} of editions('search')){
    const occupied=[];
    for(const {word,start,end} of words){
      const steps=2*(word.length-1);
      const points=Array.from({length:steps+1},(_,i)=>start.map((v,k)=>v+(end[k]-v)*i/steps));
      // Include the centres of diagonal steps as well as the letters.
      for(const [x,y] of points) for(const [u,v] of occupied)
        assert.ok((x-u)**2+(y-v)**2>=1,word+' is too close to another answer');
      occupied.push(...points);
    }
  }
});

test('both mazes are connected trees with a valid path between their openings',()=>{
  for(const {width,height,links,route} of editions('maze')){
    const n=width*height;
    assert.equal(links.length,n-1);
    const neighbours=Array.from({length:n},()=>new Set());
    for(const [a,b] of links){
      assert.ok(Math.abs(a-b)===width || Math.abs(a-b)===1 && Math.floor(a/width)===Math.floor(b/width));
      neighbours[a].add(b);neighbours[b].add(a);
    }
    const seen=new Set([0]);
    for(const i of seen) for(const j of neighbours[i]) seen.add(j);
    assert.equal(seen.size,n);
    assert.equal(route[0],0);assert.equal(route.at(-1),n-1);
    assert.ok(route.length>=n/3);
    assert.equal(new Set(route).size,route.length);
    assert.ok(route.slice(1).every((b,i)=>neighbours[route[i]].has(b)));
  }
});

test('the original licence and new small print fit in both stroke fonts',()=>{
  assert.equal(NOTICES[0].text,GRANDAD_LICENCE);
  assert.ok(NOTICES.length>=13);
  assert.equal(new Set(NOTICES.map(n=>n.text)).size,NOTICES.length);
  for(const {text} of NOTICES) for(const backFont of ['sans','script']){
    const card=createBack({backLicence:text,backFont});
    assert.equal(card.scale,1);
    assert.deepEqual(card.missing,[]);
    assert.equal(card.layers.length,1);
  }
});

test('puzzles are opt-in and retain a saved middle message for later',()=>{
  const original={backMiddle:'My own words',backLicenceEnabled:false};
  for(const id of ['none','bogus','constructor',null,[],undefined]){
    assert.deepEqual(createBack({...original,backPuzzle:id}),createBack(original));
  }
  for(const backPuzzle of Object.keys(PUZZLES)){
    const draft=sanitise({...original,backPuzzle});
    assert.deepEqual(sanitise(JSON.parse(JSON.stringify(draft))),draft);
    assert.equal(draft.backPuzzle,backPuzzle);
    assert.deepEqual(createBack(draft),createBack({...draft,backMiddle:'',backFont:'b'.repeat(64)}));
    assert.deepEqual(createBack({...draft,backPuzzle:'none'}),createBack(original));
  }
});

test('a back plots with one pen and no answers, with a separate answer SVG',()=>{
  assert.equal(createAnswer({}),null);
  for(const backPuzzle of Object.keys(PUZZLES)){
    const s={backPuzzle,backTop:'Boxing Day',backBottom:'Love, Grandad'};
    const card=createBack(s),svg=renderSVG(card),key=createAnswer(s);
    assert.equal(card.layers.length,1);
    assert.equal(key.layers.length,2);
    assert.ok(card.puzzleScale>=.8,backPuzzle);
    assert.ok(card.puzzleBox.top>=19 && card.puzzleBox.bottom<107);
    assert.doesNotMatch(svg,/solution|answer|<text|<image/i);
    assert.match(svg,/width="148mm" height="146mm"/);
    assert.match(renderSVG(key),/Solution/);
    assert.deepEqual(key,createAnswer({backPuzzle}));
    assert.equal(svg,renderSVG(createBack(s)));
    const bare=createBack({backPuzzle,backLicenceEnabled:false});
    assert.deepEqual(bare.layers[0].paths,key.layers[0].paths);
    assert.ok(key.layers[1].paths.length);
  }
});

test('even crowded puzzle backs scale to keep text and artwork inside all margins',()=>{
  for(const backPuzzle of Object.keys(PUZZLES)){
    for(const [cardWidth,cardHeight] of [[100,170],[170,100],[148,146]]){
      const text='Happy Christmas!\n'.repeat(14);
      const s={backPuzzle,cardWidth,cardHeight,backTop:text,backBottom:text,backLicence:text};
      for(const card of [createBack(s),createAnswer(s)]){
        assert.deepEqual(card.missing,[]);
        assert.ok(card.layers.flatMap(l=>l.paths).every(p=>p.length>=2 && p.every(([x,y])=>
          x>=11.9999 && y>=11.9999 && x<=cardWidth-11.9999 && y<=cardHeight-11.9999)),backPuzzle);
      }
    }
  }
});
