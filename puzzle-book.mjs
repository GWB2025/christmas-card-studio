// Text is copied into the editable small print. Saved cards keep their own
// wording, even if a future edition of the studio changes these suggestions.
export const NOTICES=[
  ['Licence · Grandad’s original','Grandad’s Christmas Licence',
    'This artwork is copyright Grandad.',
    'To copy, scan or save it digitally, ask Grandad first.',
    'A mince pie may speed up your application.'],
  ['Licence · One mantelpiece','Single Mantelpiece Licence',
    'Licensed for display in one household.',
    'Moving it to the fridge requires a magnetic permit.'],
  ['Licence · Public performance','Public Performance Licence',
    'You may read this card aloud as often as you like.',
    'Singing it requires the consent of the neighbours.'],
  ['Licence · Cuddles','Unlimited Cuddle Licence',
    'The bearer may claim a cuddle on presentation',
    'of this card. Photocopies are also acceptable.'],
  ['Licence · The family copy','Reproduction Rights',
    'Copying is strictly forbidden, unless your copy',
    'is better, in which case Grandad made that one too.'],
  ['Recycling · Gift tags','Give this card a second Christmas',
    'Cut the front into gift tags. Keep this bit',
    'to remind you what you did with the front.'],
  ['Recycling · Return to sender','Returnable Packaging',
    'Please return this card next November',
    'with the names rubbed out. We’ll do the rest.'],
  ['Recycling · The biscuit tin','Recycling Instructions',
    'Place in a biscuit tin with the other nice cards.',
    'For best results, eat the biscuits first.'],
  ['Not for resale · Antiques','Not for Resale',
    'Unless the Antiques Roadshow says otherwise.',
    'In that event, Grandad would like half.'],
  ['Not for resale · Exchange rate','Not for Resale',
    'This card has no cash value.',
    'It may, however, be exchanged for a mince pie.'],
  ['Warranty · Twelve days','Twelve Days of Christmas Guarantee',
    'If this card fails to stand up, fold it again.',
    'If Grandad fails to stand up, leave him till morning.'],
  ['Quality control · The plotter','Certificate of Accuracy',
    'Tested to within half a millimetre.',
    'Please admire from a distance of at least two metres.'],
  ['Quality control · Limited edition','Limited Edition',
    'One of a strictly limited number made',
    'before the blue pen ran out.'],
  ['Care · Keep upright','Care Instructions',
    'Keep upright, away from gravy and direct relatives',
    'who like to tell you how they would have made it.'],
  ['Returns · Unwanted gifts','Returns Policy',
    'If this card is the wrong size or colour,',
    'please try it on a different shelf.'],
  ['After Christmas · Evidence','Important Notice',
    'Please keep this card as proof that we remembered.',
    'The date on the postmark is irrelevant.'],
  ['After Christmas · Puzzle rules','Official Puzzle Rules',
    'Pencils are permitted. Peeping is frowned upon.',
    'Asking Grandad counts as two people having a go.']
].map(([label,...lines])=>({label,text:lines.join('\n')}));

export const GRANDAD_LICENCE=NOTICES[0].text;

function sudoku(title,clues,answer){
  const grid=clues.split(' ');
  return {kind:grid.length===4?'junior':'sudoku',title,grid,solution:answer.split(' ')};
}

// Five by five mini cryptics. The four blocked cells leave three across
// entries (1, 4, 5) and three down (1, 2, 3). Keep the parsing off the card.
function cryptic(title,entries){
  const clues=entries.map(([answer,hint,explanation],i)=>({number:[1,4,5,1,2,3][i],answer,hint,explanation}));
  const down=clues.slice(3);
  const solution=Array.from({length:5},(_,i)=>i%2?down.map(c=>c.answer[i]).join('#'):clues[i/2].answer);
  return {kind:'cryptic',title,clues,solution};
}

function search(title,rows,targets){
  const grid=rows.split(' ');
  const words=targets.split(' ').map(word=>{
    for(let y=0;y<grid.length;y++) for(let x=0;x<grid[y].length;x++){
      if(grid[y][x]!==word[0]) continue;
      for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){
        if((dx||dy) && [...word].every((ch,i)=>grid[y+i*dy]?.[x+i*dx]===ch))
          return {word,start:[x,y],end:[x+(word.length-1)*dx,y+(word.length-1)*dy]};
      }
    }
    throw Error('Missing word '+word);
  });
  return {kind:'search',title,grid,words};
}

// Carve passages to unvisited neighbours only. A fixed seed makes the same
// tree (and hence the same unique route) every time the card is reopened.
function maze(title,width,height,seed){
  const last=width*height-1,seen=new Set([0]),stack=[0],links=[];
  let route;
  while(stack.length){
    const at=stack.at(-1);
    const choices=[at-width,at+width];
    if(at%width) choices.push(at-1);
    if(at%width<width-1) choices.push(at+1);
    const next=choices.filter(n=>n>=0 && n<=last && !seen.has(n));
    if(!next.length){stack.pop();continue;}
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const n=next[Math.floor(seed/4294967296*next.length)];
    links.push([at,n]);stack.push(n);seen.add(n);
    if(n===last) route=stack.slice();
  }
  return {kind:'maze',title,width,height,links,route};
}

export const PUZZLES={
  sudoku1:sudoku('Sudoku 1 · Gentle',
    '31...9.2. .9.7.1.8. 5..42..9. 8..1.23.. 14.967.58 ..58.3..9 .5..94..1 .3.6.8.4. .2.3...67',
    '314589726 692731485 587426193 869152374 143967258 275843619 756294831 931678542 428315967'),
  sudoku2:sudoku('Sudoku 2 · Trickier',
    '8..73.... .....2.9. 2.3...... .49..63.. 12.5.3.89 ..84..76. ......8.4 .5.6..... ....97..6',
    '895731642 674852193 213964578 749186325 126573489 538429761 967215834 352648917 481397256'),
  junior1:sudoku('Junior Sudoku 1 · First steps','..21 2.4. .2.4 34..','4321 2143 1234 3412'),
  junior2:sudoku('Junior Sudoku 2 · A little harder','.3.2 ...4 3... 1.4.','4312 2134 3421 1243'),
  cryptic1:cryptic('Mini cryptic 1 · The twelve days',[
    ['CAROL','Coral arranged for Christmas song','Rearrange CORAL to make a Christmas song.'],
    ['AMBER','Resin found in sham berries','Hidden in shAM BERries.'],
    ['RINGS','Phones for five gold gifts?','RINGS means phones, and five gold rings arrive on the fifth day.'],
    ['CHAIR','Seat for Conservative with locks','C for Conservative followed by HAIR for locks.'],
    ['ROBIN','Steal at home to get a bird','ROB means steal and IN means at home.'],
    ['LORDS','Peers at the home of cricket','Peers are lords. Lord’s is the cricket ground.']
  ]),
  cryptic2:cryptic('Mini cryptic 2 · Christmas Eve',[
    ['CLAUS','Santa’s name in contract term cut short','Remove the last letter of CLAUSE, a contract term.'],
    ['MUSIC','Strains from faulty US mic','An anagram of US MIC gives musical strains.'],
    ['TREES','Reset, perhaps, for firs','Rearrange RESET to get TREES, such as firs.'],
    ['COMET','Reindeer or heavenly body?','Comet pulls Santa’s sleigh. A comet also orbits the Sun.'],
    ['AISLE','Passage to island, we hear','AISLE sounds like ISLE, an island.'],
    ['SOCKS','Punches below the ankles?','SOCKS means punches, and you wear socks on your feet.']
  ]),
  search1:search('Word search 1 · Christmas Eve',
    'SLLEBZIQA INLJNHLRO CVMHGLOLH LLYWAZRZO SLEIGHAKL UTVTFRCBL EMRWAKFGY VEPTVHHLO EWSZCUYME',
    'SLEIGH CAROL BELLS HOLLY STAR TREE IVY ELF'),
  search2:search('Word search 2 · Christmas dinner',
    'LTURKEYJD GETNMCRSU LWIMUBSTG MUMPFTVTR ECNIMARUA BGIKPREOV XOPLCKWRY ZRUWAENPE RMYCCOSSY',
    'TURKEY SPROUT MINCE GRAVY CAKE PLUM NUT PIE'),
  maze1:maze('Christmas maze 1 · Short stroll',11,9,2026),
  maze2:maze('Christmas maze 2 · Long way home',19,15,2046)
};
