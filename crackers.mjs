import {GOLD,GREEN,RED,BLUE,ring,outline,sparkle,star,leaf,berry,rudolph,polar,seq} from './designs.mjs?v=20';

// Keep each illustration and its inside message together. The line breaks
// leave space for a handwritten dedication above and a signature below.
export const CRACKERS={
  knittingTree:{name:'The knitting tree',draw:knittingTree,
    joke:'Why are Christmas trees\nso bad at knitting?\nThey keep dropping\ntheir needles!'},
  twoDeer:{name:'Two deer',draw:twoDeer,
    joke:'Why did nobody bid for\nRudolph and Blitzen\non eBay?\nThey were two deer!'},
  minceSpy:{name:'A mince spy',draw:minceSpy,
    joke:'Who hides in a bakery\nat Christmas?\nA mince spy!'},
  lostPenguin:{name:'Lost in the Sahara',draw:lostPenguin,
    joke:'What do you call a penguin\nin the Sahara Desert?\nLost!'},
  firstClass:{name:'Stick with me',draw:firstClass,
    joke:'What did the stamp say\nto the Christmas card?\n“Stick with me and\nwe’ll go places!”'},
  strongman:{name:'An abdominal snowman',draw:strongman,
    joke:'What do you call a snowman\nwith a six-pack?\nAn abdominal snowman!'},
  sandyClaws:{name:'Sandy Claws',draw:sandyClaws,
    joke:'What do you call a cat\nsitting on the beach\nat Christmas?\nSandy Claws!'}
};

// Transform whole pen strokes together, including any glints or hatching.
function place(draw,x,y,angle=0,direction=1){
  const c=Math.cos(angle),s=Math.sin(angle);
  return (ink,points)=>draw(ink,points.map(([u,v])=>[x+direction*u*c-v*s,y+direction*u*s+v*c]));
}
function eye(draw,x,y){
  draw(BLUE,ring(x,y,1.25,1.9));
  draw(BLUE,[[x,y-.25],[x,y+1.15]]);
}
function glints(draw,points,ink=GOLD){
  for(const [x,y,r] of points) sparkle(draw,x,y,r,ink);
}

function knittingTree(draw){
  star(draw,71,17.8,6.5);
  for(const side of [-1,1]){
    const pen=place(draw,71,0,0,side);
    outline(pen,GREEN,[2.8,23.2],[9,33,21,38.6],[18,40,13,39.2],
      [20,46.5,31,49],[27,51.5,21.4,51.5],[25,54,30.3,56.2]);
    outline(pen,GREEN,[28,65.6],[33,71.5,42.5,75.2],[34,78.6,26.5,77.3],
      [27,79.5],[19,80.7,11.5,77.6]);
    eye(pen,6.6,36.5);
    outline(pen,BLUE,[4.9,32.8],[6.3,31.6,8.5,32.5]);
    pen(RED,ring(10.6,40.6,1.4,.8));
    pen(GOLD,ring(17,46.6,1.9));
    pen(RED,ring(26.5,71.8,2.5));
    // A pair of mittens holding crossed needles with round ends.
    outline(pen,GREEN,[35,59],[31,59,28.1,60.1],[29.6,65.3],[34.6,65.3],[35,59]);
    outline(pen,BLUE,[28.6,60.2],[26.5,57,23.6,57.4],[21,58,22.9,60],
      [16.3,60.7,17.8,64.1],[20,69,29.3,65]);
    pen(BLUE,[[32.9,53.4],[23,57.3]]);
    pen(BLUE,ring(34.4,52.8,1.55));
    pen(BLUE,[[18.9,60],[-8.8,70.5]]);
    // The dropped pine needles.
    pen(GREEN,[[28,83],[33,85.4]]);
    pen(GREEN,[[34,82],[36.7,80.5]]);
    pen(GREEN,[[23,86],[19.5,82.7]]);
    for(const x of [13.5,18.7]) pen(GOLD,ring(x,73.6,1));
  }
  outline(draw,BLUE,[66.7,41.1],[71,46.7,75.3,41.1]);
  outline(draw,GOLD,[59,89.6],[49,88.9,38,90.8]);
  // Ribbed scarf, live stitches on the needle and a row of chevrons.
  outline(draw,RED,[61,70],[59.5,79,61,89],[81,89],[82.5,79,81,70]);
  for(let i=0;i<=8;i++){
    const x=61+i*2.5;
    outline(draw,RED,[x-1,71.6],[x,67.5,x+1,71.6]);
    draw(RED,[[x,89],[x-.4,93]]);
  }
  for(const y of [74.3,84,86.2]) draw(RED,[[60.7,y],[81.3,y]]);
  draw(GREEN,seq(8,t=>[61+20*t,76.8+4.4*(t*8%2)]));
  // Loose strand and a wound ball of wool.
  outline(draw,RED,[81.8,79.5],[85,78,87,84],[92,96,103,89],[106,87,109,87]);
  draw(RED,ring(116,84.5,8));
  outline(draw,RED,[108.4,82.2],[119,83,123,88.3]);
  outline(draw,RED,[108.3,86.6],[115,86.8,119.2,91.7]);
  outline(draw,RED,[108,84.4],[117.3,85.2,121.4,90.4]);
  outline(draw,RED,[112,82.7],[114,78,118.5,77]);
  outline(draw,RED,[115,83.4],[117.5,79,121.2,78.6]);
  outline(draw,RED,[118,84.4],[120.2,81,123.2,81]);
  glints(draw,[[30,40,3],[44,24,1.8],[99,28,2.7],[116,45,2],[123,59,1.2]]);
}

function twoDeer(draw){
  rudolph(place(draw,-25,0));
  rudolph(place(draw,175,0,0,-1),false);
  for(const side of [-1,1]){
    const x=75+side*11.5;
    outline(draw,RED,[75+side*18.6,60.5],[75+side*15.7,63,x,66]);
    const tag=place(draw,x,66,-side*.23);
    tag(RED,[[-2.5,-2],[2.5,-2],[6,2],[6,15],[-6,15],[-6,2],[-2.5,-2]]);
    tag(RED,ring(0,.5,1));
    outline(tag,BLUE,[2.9,6.5],[2.5,3,-.7,4],[-3.1,4.8,-1.6,8.2],
      [-.5,11.4,-3.1,12.5],[3.2,12.5]);
    tag(BLUE,[[-3,8.6],[1.6,8.6]]);
    outline(draw,BLUE,[75+side*51,91],[75+side*36,88,75+side*19,90.4]);
  }
  glints(draw,[[24,36,2],[75,24,3.1],[126,36,2],[75,56,1.5],[31,18,1.3],[118,21,1.8]],GREEN);
}

function holly(draw){
  leaf(draw,[1,-1],[11,-9],2.75);
  leaf(draw,[2,1],[15,1],2.6);
  berry(draw,-1.9,0,1.6);
  berry(draw,1.8,0,1.6);
  berry(draw,0,3,1.6);
}

function minceSpy(draw){
  // A dented trilby with a ribbon, tipped low over the sunglasses.
  const hat=place(draw,73,40,-.095);
  outline(hat,GREEN,[-35,0],[-31,-5,-22,-5],[-6,-1,22,-5],[37,-9,35,-4],
    [31,1,16,2.4],[-5,5,-23,3.3],[-35,3.1,-35,0]);
  outline(hat,GREEN,[-23,-5],[-20,-19],[-19,-25,-14,-24],[-2,-19,7,-23],
    [17,-27,18,-20],[19.4,-15]);
  outline(hat,GREEN,[-13,-20],[-1,-15,9,-20]);
  outline(hat,RED,[-21.5,-10],[-3,-6.5,11.4,-9.5]);
  holly(place(hat,16,-9));

  // Fluted pastry edge and tapering concertina case.
  outline(draw,GOLD,[44,46.1],[29,51,27,62],[26,65,30,65]);
  outline(draw,GOLD,[101,39.8],[120,48,123,62],[124,65,120,65]);
  const rim=i=>[30+i*7.5,65+i*(12-i)*.14];
  for(let i=0;i<12;i++){
    const [x,y]=rim(i),[u,v]=rim(i+1);
    outline(draw,GOLD,[x,y],[(x+u)/2,(y+v)/2+5,u,v]);
  }
  outline(draw,GOLD,[30,65],[39,83],[44,89,75,89],[106,89,111,83],[120,65]);
  for(let i=1;i<12;i++){
    const [x,y]=rim(i),u=75+(i-6)*6,v=87-.12*(i-6)**2;
    draw(GOLD,[[x,y+2.7],[u,v]]);
    draw(GOLD,[[x+1.7,y+4.2],[u+1.5,v-1]]);
  }
  for(const side of [-1,1]){
    const pen=place(draw,75,0,0,side);
    outline(pen,BLUE,[2,51],[14,47,30,49],[29,63,20,63],
      [12,64,8,61],[4,58,2,51]);
    outline(pen,BLUE,[29.7,51],[33.4,50.3],[33.4,52.6],[29.3,53.2]);
    // Diagonal highlights in otherwise shaded lenses.
    for(const [[x,y],[u,v]] of [
      [[5,51.7],[6.5,53.2]],[[7.5,51.2],[14.8,58.5]],[[10.1,50.9],[17.9,58.7]],
      [[16.5,50.6],[26,60.1]],[[19.7,50.5],[27,57.8]],[[23,50.5],[27.7,55.2]],
      [[26.2,50.6],[28,52.4]]
    ]) pen(BLUE,[[x,y],[u,v]]);
  }
  outline(draw,BLUE,[72.5,52],[75,50.6,77.5,52]);
  outline(draw,BLUE,[69,64],[76,67.6,82,62.8]);
  draw(BLUE,[[81,62.1],[83.7,63.4]]);
  glints(draw,[[26,28,3.2],[40,20,1.6],[119,24,2.6],[128,39,1.6],[27,80,1.8],[124,78,2.4]],RED);
  outline(draw,BLUE,[30,90.4],[35,89.2,42,90.4]);
  outline(draw,BLUE,[55,93],[75,91,96,93]);
  outline(draw,BLUE,[106,90.5],[113,89.1,119,90.5]);
}

function sunshine(draw,x,y,ray=13){
  draw(GOLD,ring(x,y,6.5));
  for(let i=0;i<12;i++){
    const angle=i*Math.PI/6;
    draw(GOLD,[polar(x,y,8.6,angle),polar(x,y,i%2?ray-2:ray,angle)]);
  }
}

function lostPenguin(draw){
  sunshine(draw,31,26);
  // Saguaro, with ribs following the bends of the arms.
  outline(draw,GREEN,[103,79],[103,62],[90,62,90,52],[90,45],
    [90,38,97,41],[98,42,98,48],[98,54,103,54],[103,34],
    [103,26,108,26],[114,26,114,34],[114,47],[120,47,120,42],
    [120,37],[120,30,127,33],[129,34,128,44],[128,55,114,55],[114,79]);
  outline(draw,GREEN,[94,45],[93,58,102,58]);
  outline(draw,GREEN,[124,37],[126,51,115,51]);
  for(const x of [106.7,110.4]) draw(GREEN,[[x,30],[x,77]]);
  for(const [x,y,s] of [[103,40,-1],[114,36,1],[90,48,-1],[128,40,1],[114,67,1],[103,70,-1]]){
    draw(GREEN,[[x+s*2.2,y-1.6],[x,y],[x+s*2.5,y+1]]);
  }
  // Distant sand dunes are interrupted by the two silhouettes.
  outline(draw,GOLD,[18,63],[34,52,45,55]);
  outline(draw,GOLD,[82,74],[91,69,99,68]);
  outline(draw,GOLD,[118,68],[126,68,133,71]);
  outline(draw,GOLD,[88,82],[106,76,123,81]);
  outline(draw,GOLD,[24,91],[48,86,72,91],[93,95,114,88]);
  // One raised brow, big eyes and a small open beak.
  outline(draw,BLUE,[51,48],[46,29,59,25],[79,19,80,43]);
  outline(draw,BLUE,[54,47],[50,36,57,32],[61,30,65,34],[70,27,75,33],[78,35,77,44]);
  eye(draw,60,38);eye(draw,71,36.6);
  outline(draw,BLUE,[57,34.4],[59.7,32.7,62,34.2]);
  outline(draw,BLUE,[69,32.2],[72,29.9,74.4,32.4]);
  outline(draw,GOLD,[62,42],[65,38.3,70,41],[66.5,45.3,62,42]);
  outline(draw,GOLD,[63,43.2],[66,47.2,69,42.5]);
  outline(draw,BLUE,[82,22],[81,15,87,15],[94,15,92,21],[91,24,87,25],[87,28]);
  draw(BLUE,ring(87,31.4,.95));
  // Scarf and tassels blowing to the left.
  outline(draw,RED,[50,47],[63,50,80,43.6],[84,45,81.3,50.8],[61,57,49,53],[47,50,50,47]);
  for(const x of [53,56,73,76]) draw(RED,[[x,x<60?48.2:45.7],[x+.7,x<60?53.6:51.6]]);
  outline(draw,RED,[48.4,49],[42,40,33.5,43],[32,49.3],[39,46,48.6,53]);
  for(let i=0;i<4;i++) draw(RED,[[33.4-i*.4,43.3+i*1.9],[29.5-i*.4,44.5+i*1.9]]);
  // Flippers spread in a shrug.
  outline(draw,BLUE,[48.8,54],[39,65,30,61],[25,58,28,64],[33,73,44,69]);
  outline(draw,BLUE,[81.5,51.8],[84,59,92,63],[99,68,88,68],[85,68,82.5,66.5]);
  outline(draw,BLUE,[47.8,59],[35,87,64,85],[88,84,80,56]);
  outline(draw,BLUE,[52.3,58],[41,83,64,82],[82,81,75.5,57]);
  outline(draw,GOLD,[51,83.8],[46,82,43,86],[41,89,58,87],[59,86,58,85.2]);
  outline(draw,GOLD,[69,84.6],[69,89,81,87],[87,85,76.7,81.8]);
  for(const [x,y] of [[28,83],[33,82],[96,85],[110,86]]) draw(GOLD,[[x,y],[x+1.3,y-.3]]);
}

function firstClass(draw){
  // The flap is sealed with a little heart above the envelope's face.
  const letter=place(draw,51,54,-.11);
  outline(letter,GREEN,[-25,-18],[25,-18],[27,-18,27,-16],[27,16],[27,18,25,18],
    [-25,18],[-27,18,-27,16],[-27,-16],[-27,-18,-25,-18]);
  for(const side of [-1,1]){
    const pen=place(letter,0,0,0,side);
    pen(GREEN,[[26,-17.4],[4,-6.6]]);
    pen(GREEN,[[26,17.4],[15,7.6]]);
    eye(pen,9,1.8);
    pen(RED,ring(12.2,5.1,1.8,.8));
    outline(pen,RED,[0,-8],[3,-12,4.5,-8.8],[6,-6,0,-2]);
  }
  outline(letter,BLUE,[-5.7,6.1],[0,9.1,5.7,6.1],[0,16,-5.7,6.1]);
  // A single, continuous scalloped edge around the stamp.
  const stamp=place(draw,108,46,.135),edge=[[0,0]];
  for(const [dx,dy,steps] of [[1,0,8],[0,1,10],[-1,0,8],[0,-1,10]]){
    for(let i=0;i<steps;i++){
      const [x,y]=edge.at(-1);
      for(let j=1;j<=8;j++){
        const a=Math.PI*j/8,u=2*(1-Math.cos(a)),v=1.45*Math.sin(a);
        edge.push([x+dx*u-dy*v,y+dy*u+dx*v]);
      }
    }
  }
  stamp(RED,edge.map(([x,y])=>[x-16,y-20]));
  stamp(RED,[[-12.5,-16.5],[12.5,-16.5],[12.5,16.5],[-12.5,16.5],[-12.5,-16.5]]);
  holly(place(stamp,-5,-7));
  eye(stamp,-5,2);eye(stamp,5,2);
  outline(stamp,BLUE,[-5.3,7],[0,13,5.3,7]);
  // Joined hands, a wave and two pairs of boots in mid-stride.
  outline(draw,BLUE,[24.1,56],[17,55,18,47]);
  outline(draw,BLUE,[18,47],[13,43,16,40],[17.7,38.8,19,42],
    [23,40,21.7,44],[20.5,46,18,47]);
  outline(draw,BLUE,[122.6,50],[128,52,130.6,44]);
  outline(draw,BLUE,[130.6,44],[126,41,127.3,38],[128.5,37.6,129.9,39.5],
    [130.6,34,133.5,36],[136,39,130.6,44]);
  outline(draw,BLUE,[78.5,55],[80,61,82.4,61.5]);
  outline(draw,BLUE,[91.7,53],[89,59,86.2,61.4]);
  outline(draw,BLUE,[82,61.5],[85,59.5,87,62.5],[89,66,84,66.5],[79,66.5,80.7,62.5],[82,61.5]);
  for(const [x,y] of [[42,73.4],[99,65]]){
    outline(draw,BLUE,[x,y],[x-2,84],[x-7,84]);
    outline(draw,GOLD,[x-1,83.8],[x-8,81,x-12,85],[x-14,88,x-11,88],[x,88],[x-1,83.8]);
  }
  for(const [x,y] of [[63,71],[112,66.8]]){
    outline(draw,BLUE,[x,y],[x+3,80],[x+8,79]);
    outline(draw,GOLD,[x+7,78],[x+11,71,x+14,74],[x+16,76,x+9,83],[x+7,78]);
  }
  glints(draw,[[25,26,2.1],[49,18,2.7],[72,24,1.6],[86,16,1.5],[127,20,2.7]]);
  outline(draw,GREEN,[21,93],[37,90,55,92]);
  outline(draw,GREEN,[72,92],[91,90,111,92.5]);
}

function strongman(draw){
  // Rolled green bobble hat.
  draw(GREEN,ring(69,15.5,3.4));
  outline(draw,GREEN,[61.5,29],[62,21,68.5,19],[84,16.5,88.5,29]);
  outline(draw,GREEN,[60,29],[75,25.6,90,29],[92,31,90,34],[75,30.6,60,34],[58,31,60,29]);
  for(let i=-4;i<=4;i++){
    const y=27.4+.075*i*i;
    draw(GREEN,[[75+i*3,y],[75+i*3,y+4.8]]);
  }
  outline(draw,BLUE,[62,34.3],[58,42,65,48.5]);
  outline(draw,BLUE,[88,34.3],[92,42,86,48.5]);
  eye(draw,70,37.2);eye(draw,80,37.2);
  outline(draw,GOLD,[74,39.6],[70,44.4,86,40.9],[75.6,38.3,74,39.6]);
  for(const i of [-2,-1,0,1,2]) draw(BLUE,ring(75+i*3,46.6-.64*i*i,.76));
  // Scarf with a loose end flying out behind his left shoulder.
  outline(draw,RED,[63,48],[76,51.8,87,48],[93,48,90,54.8],
    [73,59,60,54.8],[57.5,48,63,48]);
  outline(draw,RED,[59,50],[52,43,45,44.5],[43,50.3],[49,49,59.2,54.5]);
  for(let i=0;i<4;i++) draw(RED,[[45-i*.6,44.7+1.75*i],[42-i*.45,44+1.75*i]]);
  for(const side of [-1,1]){
    const pen=place(draw,75,0,0,side);
    for(const x of [8,11]) pen(RED,[[x,49.4],[x+.8,55.6]]);
    // Flexed arms, with the dumbbell handle interrupted by the fist.
    outline(pen,BLUE,[14.9,55.6],[19,54,23,59],[32,51,37,58],
      [33,52,39.5,42.2]);
    outline(pen,BLUE,[46,42],[54,54,48,64],[39,72,24,67]);
    outline(pen,BLUE,[36.8,58],[38,59,38.4,61]);
    outline(pen,BLUE,[37.7,35],[37.7,32,40.3,33],[43,31.4,44,33.3],
      [48,32.1,48,36.8],[48,43.3,42.7,42.3],[36.4,42.5,37.7,35]);
    pen(BLUE,[[41,33.4],[41,36]]);
    pen(BLUE,[[44.3,33.7],[44.3,36.2]]);
    const bar=place(pen,42.9,36.6,.08);
    for(const d of [-1,1]){
      const weight=place(bar,0,0,0,d);
      for(const y of [-1.3,1.3]) weight(GREEN,[[5.4,y],[9,y]]);
      outline(weight,GREEN,[9,-6.8],[9,-8,10.3,-8],[12.5,-8],[14,-8,14,-6.5],
        [14,6.5],[14,8,12.5,8],[10.3,8],[9,8,9,6.8],[9,-6.8]);
      weight(GREEN,[[14,-4.5],[16.6,-4.5],[16.6,4.5],[14,4.5]]);
    }
    // Pectorals and three rows of rounded snow muscles.
    outline(pen,BLUE,[19,60],[21,62,24,67],[33,90,12,92],[6,93,0,93]);
    outline(pen,BLUE,[1.6,59],[.5,66,10.5,65.2],[17,65,17,60]);
    for(const [y,w] of [[67.8,10.5],[75.7,9.6],[83.6,8.7]]){
      outline(pen,BLUE,[1.3,y+1.4],[2,y,w-3,y],[w,y,w,y+3],[w,y+6,w-3,y+6],
        [1.3,y+6,1.3,y+4.5],[1.3,y+1.4]);
    }
    outline(pen,BLUE,[24,92],[34,90,45,92]);
  }
  glints(draw,[[20,18,2],[44,20,3],[108,16,2.5],[130,21,1.6],[32,79,2],[117,76,2.6]]);
}

function sandyClaws(draw){
  // Beach umbrella, with contrasting panels and a tilted pole.
  const sunshade=place(draw,108,34,.2);
  sunshade(GOLD,[[0,-14.7],[0,-18]]);
  outline(sunshade,RED,[-25,2],[-20,-12,0,-15],[20,-12,25,2]);
  for(const side of [-1,1]){
    const pen=place(sunshade,0,0,0,side);
    outline(pen,RED,[0,-15],[9,-10,9,2],[15,-3,25,2]);
  }
  outline(sunshade,RED,[-9,2],[0,-3,9,2]);
  for(const x of [-1,1]) sunshade(GOLD,[[x,1],[x,47]]);
  sunshine(draw,26,26,11.8);
  for(const y of [59,62]){
    outline(draw,BLUE,[17,y],[20,y+2,23,y],[26,y+2,29,y]);
    outline(draw,BLUE,[111,y],[114,y+2,117,y],[120,y+2,123,y],[126,y+2,129,y]);
  }
  // The seat sags between the high back and the front crossbar.
  outline(draw,GREEN,[35,42],[26,42],[43,74,59,78],[74,82,93,71],[91,68]);
  outline(draw,GREEN,[29.3,42],[38,60,44,64]);
  outline(draw,GREEN,[32.5,42],[36,49,39,53]);
  outline(draw,GREEN,[41,56],[48,72,60,75],[71,78,92,69.4]);
  outline(draw,GOLD,[26,42],[22,42],[50,90],[54,90],[26,42]);
  outline(draw,GOLD,[46.2,83.4],[30,90],[38,90],[47.9,86]);
  outline(draw,GOLD,[49.7,82.5],[59,78.3],[66,79],[51,85]);
  draw(GOLD,ring(48.5,84.1,.82));
  // Santa cap between two pointed ears.
  outline(draw,RED,[43,30],[44,17,58,16],[71,14,77,25],[70,21,64,27]);
  outline(draw,RED,[42,30],[50,25,64,25],[67,27,65,30],[51,30,43,35],[40,34,42,30]);
  draw(RED,ring(78.5,28,3.8));
  outline(draw,RED,[53,24],[56,19,62,19]);
  outline(draw,GOLD,[41,31],[35.5,29],[36,41],[32,54,48,56],[63,59,69,48],
    [71,42,67,36],[67.7,26],[65.8,27]);
  draw(GOLD,[[38,37],[37.7,32.6],[40.5,35.2]]);
  draw(GOLD,[[62,32.5],[65,30.6],[65,34.5]]);
  for(const i of [-1,0,1]) draw(GOLD,[[52+3*i,32.3-i],[52.4+2*i,36-i]]);
  // Sleepy eyes, a tiny nose and whiskers.
  const face=place(draw,53,43,-.2);
  for(const side of [-1,1]){
    const pen=place(face,0,0,0,side);
    outline(pen,BLUE,[3,-2],[6.4,1.7,9,-2.4]);
    outline(pen,BLUE,[0,2.5],[0,7.5,4.7,4.3]);
    pen(BLUE,[[8,3],[side<0?19:20,1]]);
    pen(BLUE,[[8,5],[side<0?17:19,7.5]]);
  }
  face(RED,[[-2.2,.8],[2.2,.8],[0,3],[-2.2,.8]]);
  // Paws tucked on the tummy, back feet poking over the end.
  outline(draw,GOLD,[43,55.7],[46,69,58,72],[70,75,83,69]);
  outline(draw,GOLD,[62,54],[74,53,79,60],[83,53,86,55],[90,58,83,63]);
  outline(draw,GOLD,[77,65],[89,60,91,64],[93,67,83,69]);
  outline(draw,GOLD,[50,59],[62,64,63,60],[64,56,57,57.5]);
  outline(draw,GOLD,[64,59],[68,56,70,59],[73,65,62,63]);
  for(const x of [53,56,59]) draw(GOLD,[[x,66+(x-53)*.55],[x+2,64+(x-53)*.55]]);
  outline(draw,GOLD,[86,65.5],[87,66,87,67.8]);
  outline(draw,GOLD,[83.5,58],[85,58.5,85.1,60]);
  // Curled tail alongside the chair.
  outline(draw,GOLD,[43.5,79],[25,89,20,77],[17,67,26,67],
    [33,67,31,74],[29,79,26,75],[28,71,25,72],[20,75,27,79],[30,81,41.2,75]);
  outline(draw,GOLD,[21,92],[41,90,57,93],[70,95,90,92]);
  outline(draw,GOLD,[90,82],[101,79,119,83]);
  star(draw,107,89,4.6,RED);
  for(const [x,y] of [[96,88],[99,90],[111,78],[116,89],[32,87]]) draw(GOLD,[[x,y],[x+1.4,y-.25]]);
}
