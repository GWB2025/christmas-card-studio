// Artwork is drawn in a 150-unit square. Each array of points is one pen-down stroke.
const TAU = 2 * Math.PI;
const GOLD = 0, GREEN = 1, RED = 2, BLUE = 3;
const seq = (steps, fn) => Array.from({length: steps + 1}, (_, i) => fn(i / steps));
const polar = (x,y,r,a) => [x + r*Math.cos(a), y + r*Math.sin(a)];
const ring = (x,y,rx,ry=rx) => seq(48, t => [x+rx*Math.cos(TAU*t), y+ry*Math.sin(TAU*t)]);
const along = (a,b,t) => a.map((v,i) => v+(b[i]-v)*t);
function curve(a,b,c,steps=18) {
  return seq(steps,t => along(along(a,b,t),along(b,c,t),t));
}
function frameAt(a,b) {
  const dx=b[0]-a[0], dy=b[1]-a[1], length=Math.hypot(dx,dy);
  return (u,v) => [a[0]+(u*dx-v*dy)/length, a[1]+(u*dy+v*dx)/length];
}
function sparkle(draw, x,y,r, colour=GOLD) {
  draw(colour, [...Array.from({length:8},(_,i)=>polar(x,y,i%2 ? r*.27 : r,i*TAU/8)),[x+r,y]]);
}
function leaf(draw,a,b,w,colour=GREEN) {
  const p=frameAt(a,b), l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  draw(colour,[...curve(a,p(l*.43,-w*1.9),b),...curve(b,p(l*.4,w*1.6),a).slice(1)]);
  draw(colour, curve(a,p(l*.55,-w*.2),along(a,b,.84)));
}
function pine(draw,a,b,spread,count) {
  const p=frameAt(a,b), length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  draw(GREEN,[a,b]);
  for(let i=0;i<count;i++){
    const t=i/count, h=spread*(1-.67*t), u=length*t;
    for(const side of [-1,1]){
      draw(GREEN,curve(p(u,0),p(u+h*.8,side*h*.4),p(Math.min(length+1,u+h*1.55),side*h*(1+.12*Math.sin(i*2.3+side))),6));
    }
  }
}
function berry(draw,x,y,r) {
  draw(RED,ring(x,y,r)); draw(RED,curve([x-r*.57,y-.05*r],[x-r*.49,y-r*.51],[x-.04*r,y-r*.59],6));
}
function baubles(draw) {
  const bough=curve([18,31],[65,12],[129,25],38);
  draw(GREEN,bough);
  for(const [i,tip,w,n] of [[4,[18,20],3.7,7],[8,[32,14.5],3.2,7],[9,[23,34],3.5,7],[13,[42,29.4],3,7],[17,[52,13.5],3.1,7],[21,[65,28.1],3.1,7],[24,[80,13.1],3,6],[29,[88,29],3.1,6],[33,[109,15],3.2,7],[35,[122,32],3.2,6],[37,[132,20.8],2.7,6]]) pine(draw,bough[i],tip,w,n);
  for (const [x,y] of [[29.6,27],[56,21.5],[84,20.5],[117,23.6]]) {
    draw(GREEN,[[x,y],[x+2,y+3]]);
    berry(draw,x+1,y+3.6,1.25); berry(draw,x+3.5,y+2.8,1.1);
  }
  // Strings, suspension loops and crimped metal caps share one pen.
  function cap(x,branchY,top,w) {
    draw(GOLD,[[x,branchY],[x,top-4.6]]);
    draw(GOLD,ring(x,top-3.4,1,1.35));
    draw(GOLD,[[x-w,top],[x-w+.45,top-2.1],[x+w-.45,top-2.1],[x+w,top],[x-w,top]]);
    for(let i=-1;i<=1;i++) draw(GOLD,[[x+i*w*.46,top-.4],[x+i*w*.46,top-1.6]]);
  }
  // The tall blue finial.
  cap(40,23.9,43,2.6);
  const profile=[[0,0],[3,0],[2.9,2.1],[5.2,4],[8.5,8],[9.2,11],[8.4,14.7],[5.4,18.1],[2.6,20.8],[2.1,23],[.7,25.6],[0,27]];
  for(const s of [-1,1]) draw(BLUE,profile.map(([dx,dy])=>[40+s*dx,43+dy]));
  for(const y of [48,49.6,58.9,60.5]) {
    const half = y<50 ? (y-47)*.65+5.3 : (61-y)*.7+5.7;
    draw(GOLD,curve([40-half,y],[40,y+3.2],[40+half,y]));
  }
  for(const dx of [-5,0,5]) {
    const y=54+(1-Math.abs(dx)/5)*.6;
    draw(BLUE,[[40+dx,y-1.55],[41.1+dx,y],[40+dx,y+1.55],[38.9+dx,y],[40+dx,y-1.55]]);
  }
  // Round cranberry bauble with curved bands, lozenges and engraved meridians.
  const x=73, y=71, r=16.4;
  cap(x,19.8,y-r,3.2);
  draw(RED,ring(x,y,r));
  for (const h of [-6,-4.45,4.45,6]) {
    const half=Math.sqrt(r*r-h*h);
    draw(Math.abs(h)===6 ? RED:GOLD,curve([x-half,y+h],[x,y+h+5.0],[x+half,y+h]));
  }
  for(let i=0;i<9;i++){
    const left=-15.7+i*3.49, mid=left+1.745, right=left+3.49;
    const sag=u=>2.25*(1-(u/16)**2);
    draw(RED,[[x+left,y+sag(left)],[x+mid,y+sag(mid)-2.7],[x+right,y+sag(right)],[x+mid,y+sag(mid)+2.7],[x+left,y+sag(left)]]);
  }
  for(const s of [-1,-.67,-.34,.34,.67,1]) {
    draw(RED,curve([x+s*3.1,y-r+.63],[x+s*11.1,y-12.4],[x+s*12,y-6.2+(1-s*s)*1.6]));
    draw(RED,curve([x+s*12,y+7.2+(1-s*s)*1.4],[x+s*11,y+12.6],[x+s*2.6,y+r-.44]));
  }
  // A fluted green drop with a star medallion.
  cap(107,21.9,37.2,2.8);
  const top=[107,37.2], bottom=[107,70.4];
  for(const s of [-1,1]){
    const widest=[107+s*11.6,52.7];
    draw(GREEN,[...curve(top,[107+s*1.2,43.7],[107+s*6.8,46.1]),...curve([107+s*6.8,46.1], [107+s*11.6,48.1],widest).slice(1),...curve(widest,[107+s*11.7,57.3],[107+s*5.9,61.3]).slice(1),...curve([107+s*5.9,61.3],[107+s*1.5,64.8],bottom).slice(1)]);
    draw(GREEN,curve([107+s*1.2,39.5],[107+s*2.5,44.6],[107+s*6.1,47]));
    draw(GREEN,curve([107+s*5.8,60.1],[107+s*2,63.4],[107+s*.45,67.5]));
  }
  for(const [v,w] of [[46.6,7.0],[48.1,9.0],[57.7,9.3],[59.1,8.1]]) draw(GOLD,curve([107-w,v],[107,v+2.8],[107+w,v]));
  sparkle(draw,107,54.4,3.35,GREEN);
  for(const [sx,sy,sr] of [[22,49,1.65],[54,42,2.45],[90,34.5,1.4],[127,48,2.1],[27,75,2.1],[54,79,1.35],[94,85,1.8],[119,74,1.5],[76,95,1.5]]) sparkle(draw,sx,sy,sr);
}
function wreath(draw) {
  const cx=75, cy=54, radius=31;
  for(const r of [radius-1,radius+1]) draw(GREEN,ring(cx,cy,r));
  for(let i=0;i<24;i++){
    const a=i*TAU/24+.12, start=polar(cx,cy,radius,a);
    const outer=polar(cx,cy,radius+7+(i%3),a+.28);
    const inner=polar(cx,cy,radius-6,a+.23);
    if(i%3===0) pine(draw,start,outer,2.65,6);
    else leaf(draw,start,outer,1.55+(i%2)*.3);
    leaf(draw,start,inner,1.45,i%4===1 ? BLUE : GREEN);
    if(i%3===1){
      const [x,y]=polar(cx,cy,radius+.8,a+.08);
      berry(draw,x,y,1.7); berry(draw,x+2.3,y-1.6,1.15); berry(draw,x-1.8,y-2,1.3);
    }
  }
  const bow=[75,85];
  for(const s of [-1,1]){
    const p=(x,y)=>[75+s*x,85+y];
    draw(RED,[...curve(bow,p(7,-7),p(12,-5)),...curve(p(12,-5),p(15,-.5),p(11,2.2)).slice(1),...curve(p(11,2.2),p(7,3.4),bow).slice(1)]);
    draw(RED,curve(p(2,-.1),p(6,-3.6),p(10,-3)));
    draw(RED,[p(.7,1.2),p(6.7,11),p(7.8,8.4),p(11,8.8),p(3.2,.6)]);
  }
  draw(RED,ring(75,85,1.8,1.6));
  sparkle(draw,75,52,8,GOLD); sparkle(draw,84,59,1.6,GOLD); sparkle(draw,66.5,45,1.35,GOLD);
}
function alpine(draw) {
  const upper=[[19,64],[29,57],[37,60],[54,39],[62,48],[77,28],[93,49],[102,40],[127,61]];
  draw(BLUE,upper);
  for(const pts of [[[45,50],[50,47],[52,49],[54,39]],[[54,39],[58,50],[61,48]],[[64,45],[69,40],[72,41],[77,28]],[[77,28],[80,42],[84,40],[90,48]],[[95,47],[100,45],[102,40],[106,48],[109,47]]]) draw(BLUE,pts);
  for(const [x,y,n] of [[49,51,4],[74,44,5],[98,50,3]]) for(let i=0;i<n;i++) draw(BLUE,[[x+i*1.45,y-.25*i],[x-3.5+i*1.3,y+5-i*.2]]);
  draw(GOLD,ring(52,26,6.2));
  for(let i=0;i<12;i++) draw(GOLD,[polar(52,26,7.9,i*TAU/12),polar(52,26,9.1,i*TAU/12)]);
  for(const [x,y,r] of [[28,40,1.2],[94,23,1.7],[118,34,1.35]]) sparkle(draw,x,y,r);
  draw(BLUE,curve([18,75],[39,62],[63,71]));
  draw(BLUE,curve([89,69],[115,57],[131,67]));
  function fir(x,y,h) {
    draw(GREEN,[[x,y-h],[x,y]]);
    for(let i=0;i<5;i++){
      const level=.2+i*.152,w=(.07+level*.22)*h, tip=y-h+level*h;
      draw(GREEN,[[x-w,tip+h*.09],[x-w*.46,tip-h*.005],[x-w*.55,tip+h*.037],[x,tip-h*.13],[x+w*.53,tip+h*.04],[x+w*.45,tip+h*.004],[x+w,tip+h*.09]]);
    }
  }
  for(const [x,y,h] of [[27,75,14],[36,72,24],[44,71,14],[108,70,19],[117,71,14],[126,72,20]]) fir(x,y,h);
  const roof=[[53,75],[66,60],[82,60],[94,74],[70,74],[64.8,66],[57.7,75],[53,75]];
  draw(RED,roof);
  draw(RED,[[57.8,75],[57.8,83],[70,85],[90,81.8],[90,74]]);
  draw(RED,[[70,74],[70,85]]);
  draw(RED,[[79,60],[79,56],[83,56],[83,61]]);
  for(let i=0;i<4;i++) draw(RED,[[71.9,76.8+i*2.1],[76.3,76.5+i*2.1]]);
  draw(RED,[[60.8,83.3],[60.8,75.5],[65.2,75.8],[65.2,84]]);
  draw(GOLD,[[79,76.3],[84.8,75.5],[84.8,79.9],[79,80.8],[79,76.3]]);
  draw(GOLD,[[81.9,76],[81.9,80.3]]); draw(GOLD,[[79,78.5],[84.8,77.7]]);
  draw(BLUE,curve([81,54],[78,51],[83,48])); draw(BLUE,curve([83,48],[87,45],[85,43]));
  for(const pts of [[[18,84],[37,75],[54,81]],[[86,84],[109,70],[132,78]],[[26,89],[41,82],[55,85]],[[79,95],[64,91],[78,86]],[[89,95],[72,91],[82,87]]]) draw(BLUE,curve(...pts));
}
function snowflake(draw){
  const x=75,y=54;
  for(let arm=0;arm<6;arm++){
    const a=arm*TAU/6-Math.PI/2, p=(r,w=0)=>[x+r*Math.cos(a)-w*Math.sin(a),y+r*Math.sin(a)+w*Math.cos(a)];
    draw(BLUE,[p(5),p(35)]);
    for(const side of [-1,1]){
      draw(BLUE,[p(10),p(17,side*6.9),p(20.3,side*6.9),p(12.8)]);
      draw(BLUE,[p(20.7),p(27.9,side*7.5),p(30.5,side*7.5),p(23.4)]);
      draw(GREEN,[p(26.5),p(31.4,side*4.4)]);
    }
    draw(GOLD,[p(33),p(36,1.75),p(39.8),p(36,-1.75),p(33)]);
    const b=a+TAU/12;
    draw(RED,[polar(x,y,12,b),polar(x,y,18.4,b-.12),polar(x,y,23,b),polar(x,y,18.4,b+.12),polar(x,y,12,b)]);
    sparkle(draw,...polar(x,y,32,b),1.75,GOLD);
  }
  for(const [r,c] of [[5.2,BLUE],[8.3,GOLD]]) draw(c,seq(6,t=>polar(x,y,r,t*TAU-Math.PI/2)));
  for(const [sx,sy,r] of [[30,34,2.1],[26,65,1.45],[41,84,2],[117,30,1.6],[124,73,2],[109,86,1.4]]) sparkle(draw,sx,sy,r);
}
// Each four-number segment supplies a quadratic control point and an end point.
// Two-number segments are straight edges in the same continuous pen stroke.
function outline(draw,colour,start,...segments){
  const path=[start];
  for(const s of segments){
    if(s.length===2) path.push(s);
    else path.push(...curve(path.at(-1),s.slice(0,2),s.slice(2),12).slice(1));
  }
  draw(colour,path);
}
function star(draw,x,y,r,colour=GOLD){
  draw(colour,seq(10,t=>polar(x,y,Math.round(t*10)%2?r*.44:r,TAU*t-Math.PI/2)));
}
function present(draw,x,y,w,h,paper,ribbon,pattern){
  // The lid recedes to the right. The ribbon continues over the top face.
  const d=w*.24, rise=d*.7, stripe=w*.18, mid=w*.50;
  const p=(u,v)=>[x+u,y+v];
  draw(paper,[p(0,0),p(w,0),p(w,h),p(0,h),p(0,0),p(d,-rise),p(w+d,-rise),p(w,0)]);
  draw(paper,[p(w+d,-rise),p(w+d,h-rise),p(w,h)]);
  for(const side of [-1,1]){
    const a=mid+side*stripe/2;
    draw(ribbon,[p(a,h),p(a,0),p(a+d,-rise)]);
    const knot=p(mid+d*.52,-rise*.55);
    const loop=(u,v)=>[knot[0]+side*u,knot[1]+v];
    draw(ribbon,[...curve(knot,loop(w*.12,-h*.65),loop(w*.28,-h*.46),10),
      ...curve(loop(w*.28,-h*.46),loop(w*.39,-h*.19),knot,10).slice(1)]);
  }
  if(pattern==='dots'){
    for(const u of [.16,.81]) for(const v of [.28,.72]) draw(paper,ring(x+u*w,y+v*h,.65));
  }else if(pattern==='stripes'){
    for(const u of [.10,.66]) for(const v of [.37,.78]) draw(paper,[p(u*w,v*h),p((u+.21)*w,(v-.25)*h)]);
  }
}
function christmasTree(draw){
  star(draw,75,17.5,6.2);
  // A single silhouette with turned-up branch tips and a scalloped lower skirt.
  const flank=[
    [-2,30,-11.5,38.8],[-8.6,39.8,-5.4,38.6],[-7.8,43.2,-15.7,47.6],
    [-13.3,49,-8.7,47.7],[-12,54.6,-21.8,58.6],[-19,60.8,-13.1,58.4],
    [-16.7,65.3,-29.3,71.4],[-26,74.8,-19.5,71.8],[-20.5,74.2,-22.4,76],
    [-15.4,76.3,-10.8,72.9],[-11.4,75.4,-13.1,77],[-5.8,77.5,0,73.9]
  ];
  for(const side of [1,-1]){
    const absolute=flank.map(([cx,cy,x,y])=>[75+side*cx,cy,75+side*x,y]);
    outline(draw,GREEN,[75,23.2],...absolute);
  }
  draw(GOLD,[[72.5,75.8],[72.5,83],[77.5,83],[77.5,75.8]]);
  draw(GOLD,curve([74.5,78],[75.8,79.4],[75.1,81.7],8));
  // The swags hang from branch tips, each tracing one unbroken strand.
  outline(draw,GOLD,[68.1,36.4],[75,41.2,81.8,34.8]);
  outline(draw,GOLD,[63.5,47.1],[72.4,52.5,85.4,41.2]);
  outline(draw,GOLD,[58.3,58.5],[72,65.5,91.7,51.1]);
  outline(draw,GOLD,[52.6,69.9],[68.5,78.5,97.3,61.8]);
  for(const [x,y,r,c] of [[74,31.7,1.35,RED],[69.1,42.4,1.55,BLUE],[78.6,43.2,1.65,RED],
    [65.6,53.1,1.75,RED],[78.8,53.2,1.75,BLUE],[85,48.9,1.25,RED],[60.7,64.2,1.6,BLUE],
    [72.3,65.1,2,RED],[84.3,62,1.55,BLUE],[89.7,68.9,1.65,RED]]){
    draw(GOLD,[[x,y-r-1.2],[x,y-r]]);
    draw(c,ring(x,y,r));
  }
  for(const [x,y] of [[68,56.2],[80.4,66.9],[75.6,46.4],[56.8,68.6],[88,55.2]]) {
    outline(draw,GREEN,[x-1.6,y+1],[x-.2,y+.3,x+.5,y-.8],[x+.4,y+.2,x+.5,y+1]);
  }
  present(draw,29,80,18,11,BLUE,GOLD,'stripes');
  present(draw,54,86,17,9.3,RED,GREEN,'dots');
  present(draw,92,79.8,15,11.3,GREEN,RED,'stripes');
  present(draw,115,86.5,10.4,8,BLUE,GOLD,'dots');
  for(const [x,y,r] of [[42,41,2.3],[56,28,1.3],[102,34,2.2],[113,53,1.65],[36,59,1.3]]) sparkle(draw,x,y,r);
}
function wheel(draw,x,railY,r,spokes=false){
  const y=railY-r;
  draw(BLUE,ring(x,y,r));
  draw(BLUE,ring(x,y,r*.67));
  draw(BLUE,ring(x,y,r*.24));
  if(spokes) for(let i=0;i<8;i++) draw(BLUE,[polar(x,y,r*.28,i*TAU/8),polar(x,y,r*.63,i*TAU/8)]);
}
function toyTrain(draw){
  const railY=84.5;
  // Little wooden locomotive, facing left.
  outline(draw,GREEN,[53,39.3],[53,36.7,55.4,36.2],[70.3,36.2],[73,36.2,73.2,39.3],[53,39.3]);
  draw(RED,[[55,39.3],[55,67],[71.3,67],[71.3,39.3]]);
  outline(draw,BLUE,[58.2,53],[58.2,46.2],[58.2,42.3,62.9,42.3],[67.7,42.3,67.7,46.2],[67.7,53],[58.2,53]);
  draw(BLUE,[[63,42.5],[63,53]]);
  outline(draw,RED,[55,53.5],[36.2,53.5],[30.8,53.5,30.8,60.2],[30.8,66,36.2,67],[55,67]);
  for(const x of [36.6,50.9]) outline(draw,GOLD,[x,53.9],[x-2.1,60.4,x,66.6]);
  // A flared funnel and brass steam dome.
  draw(BLUE,[[38.2,53.4],[37.6,45],[34.5,41.7],[34.5,40],[43.8,40],[43.8,41.7],[41.2,45],[40.7,53.4]]);
  draw(GOLD,[[37.9,45.4],[41,45.4]]);
  outline(draw,GOLD,[46,53.2],[46,51.2],[46,48.9,48.3,48.9],[50.5,48.9,50.5,51.2],[50.5,53.2]);
  draw(GREEN,[[28.5,67.3],[73.8,67.3],[73.8,70.3],[28.5,70.3],[28.5,67.3]]);
  draw(RED,[[28.8,70.8],[20.4,77.4],[28.6,77.4],[31.8,70.8]]);
  draw(RED,[[25,76.1],[28.3,72.4]]);
  for(const x of [36.4,49.4]){
    const radius=5.6, halfBracket=1.35;
    const shoulderY=railY-radius-Math.sqrt(radius**2-halfBracket**2);
    for(const offset of [-halfBracket,halfBracket]) draw(GREEN,[[x+offset,70.3],[x+offset,shoulderY]]);
    wheel(draw,x,railY,radius);
  }
  wheel(draw,64.9,railY,7.1,true);
  draw(GOLD,[[73.4,72.3],[77.3,72.3],[79.1,74.4],[83,74.4]]);
  // Carriage and alphabet block. The bear's paws rest on its top rail.
  outline(draw,BLUE,[83.2,65.5],[126.3,65.5],[125.1,77.2],[85.4,77.2],[83.2,65.5]);
  draw(GREEN,[[84.3,69.1],[125.6,69.1]]);
  for(const x of [87.5,121.1]) draw(GOLD,ring(x,72.8,.75));
  for(const x of [95.3,104.7,114.1]) star(draw,x,73,2.15,RED);
  for(const x of [91.7,117.7]) wheel(draw,x,railY,3.65);
  draw(RED,[[84.8,64.9],[83.5,55.9],[92.2,54.5],[93.6,64.9]]);
  draw(GOLD,[[86.3,62.8],[87.3,58.1],[89.9,62.3]]);draw(GOLD,[[86.9,61],[89,60.6]]);
  // Bear's face, inset ears and embroidered muzzle.
  const head=[105.7,45.3];
  for(const side of [-1,1]){
    const at=(dx,dy)=>[head[0]+side*dx,head[1]+dy];
    draw(GOLD,[...curve(at(7.6,-6),at(10,-11.3),at(12.5,-7.6)),...curve(at(12.5,-7.6),at(14,-3.5),at(9.7,-2.4)).slice(1)]);
    draw(GOLD,curve(at(9.7,-6.4),at(12.4,-7.8),at(11.9,-5.2)));
  }
  draw(GOLD,ring(...head,10,8.7));
  for(const x of [101.8,109.5]) draw(BLUE,ring(x,44.3,.66));
  draw(GOLD,ring(105.7,48.2,4.7,3));
  outline(draw,BLUE,[104,46.9],[105.7,46.1,107.3,46.9],[105.7,48.3],[104,46.9]);
  outline(draw,BLUE,[105.7,48.3],[105.7,49.2],[104.8,50,104,49.2]);
  outline(draw,BLUE,[105.7,49.2],[106.7,50,107.6,49.1]);
  outline(draw,GOLD,[100.5,53],[98,54,96.5,58.5],[95.3,60.1,95,62.7]);
  outline(draw,GOLD,[110.9,53],[114,54.1,115.3,58.5],[116.1,60,116.3,62.7]);
  // Soft neck ribbon and two rounded paws.
  outline(draw,RED,[100,54.8],[103,54.4,105.5,56.2],[109,54.4,111.5,54.7],[112,58.9],[109.7,59.5,106,57.6],[102,59.9,99.7,58.6],[100,54.8]);
  draw(RED,ring(105.8,57,1,1.2));
  for(const x of [96.8,114.6]){
    outline(draw,GOLD,[x-2.5,65],[x-3,61.4,x,61.3],[x+3.2,61.3,x+2.6,65]);
    draw(GOLD,[[x-.7,63.7],[x-.7,64.9]]);
  }
  // Rising puffs, then a few isolated stars above the toys.
  outline(draw,BLUE,[39.4,36.7],[35.8,32.3,40.6,31.6],[42.6,31.3,43.1,29.8]);
  outline(draw,BLUE,[43.4,27.2],[39.7,27.8,39.8,24.5],[40,21.5,43.7,21.8],[46.1,17.7,49.4,20.1],[52.3,18.7,54.7,20.8],[57.6,24.2,53,25.6],[51.6,28.7,47.5,26.7],[46.8,29,43.4,27.2]);
  for(const [x,y,r] of [[27,29,2.4],[64,24,1.6],[84,32,2.6],[119,25,1.75],[129,44,1.5]]) sparkle(draw,x,y,r);
  draw(GREEN,[[23,railY],[129,railY]]);
}
function snowman(draw){
  // A gently tapered crown and curved brim, cocked towards the robin.
  outline(draw,BLUE,[63.8,29.6],[60.6,16.1],[59.8,14.6,62,14],[78.7,11.2],[80.5,11,80.7,12.4],[82.2,26.7]);
  outline(draw,RED,[63.2,26],[71.2,25.8,81.8,22.6]);
  outline(draw,BLUE,[60.3,30.3],[71.5,29.4,84.7,25.9],[87.5,25,88,26.7],[88.4,28.1,85.5,29.2],[72.2,33.4,60.9,33.6],[57.8,33.8,57.9,32],[58,30.8,60.3,30.3]);
  leaf(draw,[78.4,22.4],[83.3,15.5],1.1);
  berry(draw,80.3,21.9,1.2);berry(draw,82.3,22.7,.9);
  // Open contours stop at the scarf, nose and hat.
  outline(draw,BLUE,[62.1,33.7],[58.8,41.7,64.5,46.1]);
  outline(draw,BLUE,[81.7,30.7],[84.4,33.1,84.7,35.7]);
  outline(draw,BLUE,[84.7,39.7],[83.9,44.2,79.5,46.3]);
  draw(BLUE,ring(73.8,36.9,.9));draw(BLUE,ring(80.8,35.8,.83));
  outline(draw,GOLD,[78.8,38.2],[85.3,36.8,92.1,36.5],[86.3,39.2,79.6,40],[78.3,39.3,78.8,38.2]);
  for(const [x,y] of [[71.3,40.7],[73.6,42.1],[76.2,42.6],[78.7,42.1]]) draw(BLUE,ring(x,y,.52));
  // Knitted scarf, one end hanging clear of the coal buttons.
  outline(draw,RED,[64,45.8],[72.1,48.1,80.8,45.8],[83.3,45,84.2,47.4],[85,50.4,81.7,51.3],[72.2,54.1,62.7,50.6],[60.2,49.6,61,47.4],[61.8,45.2,64,45.8]);
  for(const x of [65.2,69,72.8,76.6,80.4]) draw(RED,curve([x,47.7],[x+.7,49.1],[x+.3,50.4],7));
  outline(draw,RED,[65.5,51.6],[65.5,57.1,62.1,63.1],[65.1,65.1],[67.7,66],[72.6,59.4,72.6,52.6]);
  draw(RED,curve([63.6,60.7],[66.5,63.4],[69.2,63.6],10));
  for(const [x,y] of [[62.4,63.6],[64,64.7],[65.8,65.6],[67.5,66.4]]) draw(RED,[[x,y],[x-1.1,y+2]]);
  // Sweeping outer silhouette of one large snowball under the collar.
  outline(draw,BLUE,[63.2,51.3],[56.4,54.5,53.1,63.2],[46.9,78,56.1,85.6],[63,92,78,90.7],[93.6,90.3,98.2,81.5],[104,68.8,91.5,57.1],[86.4,52.6,82.9,51.4]);
  outline(draw,BLUE,[55.8,75.2],[55.6,81,61,83.7]);
  for(const [x,y] of [[78,57.8],[80,66.1],[80.5,74.5]]){
    draw(BLUE,ring(x,y,1.6)); draw(BLUE,[[x-.65,y+.25],[x+.6,y-.3]]);
  }
  draw(GOLD,[[54.9,59],[47.5,55],[42,46.5],[36.8,42.6]]);
  draw(GOLD,[[47.5,55],[40.9,52.1],[36.2,52.3]]);
  draw(GOLD,[[42,46.5],[42.7,41.9]]);
  draw(GOLD,[[94.3,60.3],[103.3,54.5],[110.4,46.2],[118,45.1]]);
  draw(GOLD,[[103.3,54.5],[112.4,53.3],[117.4,50.6]]);
  // A robin perched on the twig, looking back at the snowman.
  outline(draw,BLUE,[107.4,40.2],[105.6,34.5,109.6,33.5],[112.9,32.5,114.4,36.4],[116,38.2,118.1,38.9],[123.6,37.1],[120.8,40.5],[115.5,42.7],[111.6,45,108.5,42.4],[107.4,40.2]);
  draw(GOLD,[[107,37.1],[104.1,37.9],[107.2,38.8]]);
  draw(BLUE,ring(109.5,36.3,.53));
  outline(draw,RED,[107.7,38.9],[111.8,38.1,112.3,42.9]);
  outline(draw,BLUE,[113.2,37.5],[116,40,118.3,39.8]);
  for(const x of [111.8,114.2]) draw(GOLD,[[x,43.4],[x-.2,45.5]]);
  outline(draw,BLUE,[32,90.3],[43,87.4,55.1,88.3]);
  outline(draw,BLUE,[89,90.5],[105.8,86,120.2,89]);
  for(const [x,y,r] of [[32,29,2.35],[48,17.4,1.6],[108,19.9,2.7],[128,62,1.8],[35.5,71.8,1.65]]) sparkle(draw,x,y,r,GREEN);
}
// Local coordinates face right. Reflect the second figure so the two carrot
// tips point towards each other while their feet share the same snowbank.
function snowFriend(draw,x,y,scale,facing,topHat,{showOuterArm=true,surprised=false}={}){
  const pen=(ink,points)=>draw(ink,points.map(([u,v])=>[x+facing*u*scale,y+v*scale]));
  const scarf=topHat?GREEN:RED, hat=topHat?RED:GREEN;
  if(topHat){
    outline(pen,BLUE,[-10,-9],[-12,-22],[-12.4,-23.4,-10.8,-23.5],
      [2,-25],[3.5,-25.3,3.8,-23.8],[6.7,-11.6]);
    outline(pen,hat,[-10.6,-14.7],[-3.6,-14.5,5.7,-16.8]);
    outline(pen,BLUE,[-13,-8.9],[-1,-9.7,10.3,-12.8],[13,-13.5,13.2,-11.6],
      [13.6,-10,10.8,-9.4],[-1,-6.2,-13,-5.9],[-15.4,-6,-15.3,-7.6],[-15.4,-8.8,-13,-8.9]);
  }else{
    outline(pen,hat,[-11,-10],[-10,-20,-3,-21.1],[4,-23,9.4,-12.1]);
    pen(hat,ring(-4.2,-24.2,3));
    outline(pen,hat,[-11,-10],[-3,-8.6,10.2,-12.4],[12.1,-12.8,12.3,-10.9],
      [12.7,-8.9,10.8,-8.6],[-2,-5.3,-11.4,-6.4],[-13.3,-6.7,-12.9,-8.5],[-12.7,-10.3,-11,-10]);
    for(const u of [-9,-5,-1,3,7]){
      const v=-7.4-.009*(u+7)**2;
      pen(hat,[[u,v],[u-.45,v-1.5]]);
    }
    outline(pen,hat,[-7.1,-12.2],[-6.7,-16.6,-3.8,-19.2]);
  }

  // Break the snow outline where the hat, nose and scarf cover it.
  outline(pen,BLUE,[-9.4,-6.1],[-13.1,2.6,-7.6,9.2]);
  outline(pen,BLUE,[8.3,-8.4],[10.3,-6.2,10.5,-2.9]);
  outline(pen,BLUE,[10.6,2.3],[10.2,6.1,6.8,8.6]);
  pen(BLUE,ring(6,-4,.82,1.02));
  if(surprised){
    outline(pen,BLUE,[2.8,-6.9],[4.8,-7.4,7.3,-5.8]);
    pen(BLUE,ring(5.3,4.4,1.15,1.6));
  }else{
    outline(pen,BLUE,[3.3,-6.4],[4.5,topHat?-8.2:-6.8,6.8,-6.7]);
    for(const [u,v] of [[2.1,3.2],[4,4.6],[6.1,4.9],[7.8,4.2]]) pen(BLUE,ring(u,v,.49));
  }
  // Keep each tapered carrot and its score marks in the same pen pass.
  outline(pen,GOLD,[9.1,-2.4],[13,-3,22,-2.2],[15.3,.9,9.8,1.9],
    [8.5,2.2,8.4,.7],[7.9,-1.4,9.1,-2.4]);
  pen(GOLD,[[11.6,-1.8],[12,-.4]]); pen(GOLD,[[14.3,.2],[14.1,-.8]]);

  outline(pen,scarf,[-7.9,8.5],[.3,11,7.7,8.1],[10.8,7.2,10.3,11.4],
    [10.2,12.8,8.2,13.2],[-.8,16.2,-9.2,13.2],[-11.3,12.3,-10.4,9.7],[-10,8,-7.9,8.5]);
  for(const u of [-6.5,-2.8,1,4.9]) pen(scarf,[[u,10.8],[u-.55,12.7]]);
  outline(pen,scarf,[-6.1,14.2],[-6.6,21.3,-10.4,24.9],[-6.2,27.3],
    [-.5,22.2,-.2,14.7]);
  pen(scarf,[[-9,23.5],[-5.2,25.6]]);
  for(const [u,v] of [[-10.2,25.3],[-8.6,26.2],[-6.9,27.1]]) pen(scarf,[[u,v],[u-.95,v+1.7]]);

  outline(pen,BLUE,[-8.7,13.8],[-17.6,18.3,-18.2,30.1],[-20,45.7,-7,48.1],
    [2.3,50.3,11.2,46.4],[20.1,42.6,17.7,30.1],[16.2,19.6,8.6,13.7]);
  outline(pen,BLUE,[-14.7,35.7],[-14.1,41.5,-9.3,43]);
  for(const [u,v] of [[4.1,19.1],[5.5,27.3],[5.4,35.7]]){
    pen(BLUE,ring(u,v,1.35));
    pen(BLUE,[[u-.46,v+.38],[u+.42,v-.34]]);
  }
  // One friend raises a twig in greeting. The other holds theirs out in reply.
  const palm=topHat?[24,14]:[23.8,22.5];
  pen(BLUE,[[15.2,22.3],palm,[palm[0]+2,palm[1]-4.6]]);
  pen(BLUE,[palm,[palm[0]+3.6,palm[1]-1.6]]);
  if(!showOuterArm) return;
  pen(BLUE,[[-15.9,22.4],[-22.3,18.5],[-27.2,12.3]]);
  pen(BLUE,[[-22.3,18.5],[-27.8,17.4]]);
  pen(BLUE,[[-25.3,14.8],[-24.9,11.8]]);
}
function dogWithTwig(draw){
  // Floppy ear, raised tail and outstretched paws, all on the Detail pass.
  outline(draw,BLUE,[130.6,70.1],[132.9,67.5,134.9,69.1],[135.9,69.8,136,71],
    [138.2,71.2],[138.6,73.9,135.9,74.2],[134,74.5,133.3,76.5],
    [132.9,78.1,131.8,79.2],[135.5,80.1],[137.5,80.3,137.1,81.9],
    [136.6,82.6,135.1,82],[130.5,81],[128.4,79.8,126.9,80.3],
    [124.4,82.6,121,82.9],[119.1,83.5,119.3,82],[119.6,81.3,120.7,81.2],
    [122.1,81.1,122.8,79.1],[121.2,77.2,122.2,75.4],
    [119.5,73.9,119.1,70.1],[119.2,68.1,120.2,69.9],[121.3,72.6,123.8,73.9],
    [126.1,73,128.8,73.7],[130.2,73.5,130.6,72.3]);
  outline(draw,BLUE,[130.6,70.1],[128.5,70.4,127.4,72.1],[130.9,73.7,132,70.9]);
  draw(BLUE,ring(134,70.9,.44));
  draw(BLUE,[[137.2,71.3],[138,72.1]]);
  outline(draw,BLUE,[126.2,76.1],[127.7,77.3,126.9,80.3]);
  outline(draw,BLUE,[132.3,81.5],[133.9,83.6],[134.2,85.2,132.8,84.9],[129.3,80.6]);
  draw(BLUE,[[134.7,78.5],[137.5,73.7],[139,69.7],[138.5,66.8]]);
  draw(BLUE,[[139,69.7],[140.6,68.2]]);
  draw(BLUE,[[136,76.3],[135.3,75.2]]);
}
function snowmen(draw,animal){
  const withDog=animal==='dog';
  snowFriend(draw,49,39,1,1,true);
  snowFriend(draw,101.7,44.6,.88,-1,false,{showOuterArm:!withDog});
  if(withDog) dogWithTwig(draw);
  outline(draw,BLUE,[19,90.8],[28,86.7,37.4,87.8]);
  outline(draw,BLUE,[58.8,89.1],[69.2,87.2,80,89.3],[84.2,90,88.3,89.5]);
  outline(draw,BLUE,[109.4,88.6],[120.7,86,131,89.2]);
  for(const [x,y,r] of [[25,31,1.8],[75.5,17.7,2.4],[79.9,33.2,1.15],[123,29.3,1.65],[129,withDog?55:67.3,1.5],[21.9,71,1.25]]){
    sparkle(draw,x,y,r,BLUE);
  }
}
// A seated rabbit in profile, looking up towards the carrots. The origin is
// between its feet. All features use the same pen as the outline.
export function rabbit(draw,x,y,scale){
  const pen=(ink,points)=>draw(ink,points.map(([u,v])=>[x+u*scale,y+v*scale]));
  outline(pen,BLUE,[-4.1,-16.2],
    [-5.8,-16.3,-7.2,-15.4],[-8,-15.2,-8.8,-15.4],[-9.8,-15.5,-9.2,-14.2],
    [-8.3,-12,-5.2,-11.4],[-4.5,-10.9,-5.2,-9.6],[-6.2,-7.2,-4.5,-3.1],
    [-4.2,-2.2,-5.6,-1.9],[-7.6,-1.1,-6.5,-.2],[-5.8,.1,-3,0],
    [2.7,0],[6.7,-.1,7,-4.2],[9.3,-3.2,9.8,-5.4],[10.3,-7.7,8.1,-7.7],
    [7.3,-7.6,6.9,-7],[6.9,-11.1,2.3,-13],[.9,-13.5,1,-15.4],
    [4.6,-19.1,5.2,-22.8],[5.4,-24.6,4,-23.7],[1,-21.9,-1.5,-17.3],
    [-1.5,-22,-3.4,-25],[-4.8,-27,-4.9,-24.5],[-5.4,-20.8,-4.1,-16.2]);
  outline(pen,BLUE,[-3.6,-22.5],[-3,-20.5,-3.1,-18.6]);
  outline(pen,BLUE,[1.3,-18.4],[2.6,-20.3,3.7,-21.5]);
  pen(BLUE,ring(-5.2,-14.4,.55));
  pen(BLUE,[[-8.9,-14.7],[-8.3,-14.5]]);
  outline(pen,BLUE,[-6.7,-12.9],[-8.5,-12.8,-10.8,-13.5]);
  outline(pen,BLUE,[-6.5,-12.4],[-8.6,-12,-10,-11.6]);
  outline(pen,BLUE,[4.8,-6.8],[1.2,-8.8,-.1,-5.7],[-.9,-3.9,.3,-2.4],
    [-1.5,-2,-2.4,-1.8],[-3.6,-1.2,-3,0]);
  outline(pen,BLUE,[-3.8,-7.4],[-2.8,-5.7,-3.3,-3.3]);
}
function fatherChristmas(draw){
  // The cap folds over to the left, with a pompom clear of the fur trim.
  outline(draw,RED,[22,29],[23,24,27,21],[21.4,21.6,18.8,25.1],
    [18.7,16,28.6,15.6],[38.6,14.5,42.4,28.1]);
  draw(RED,ring(17.9,27.8,2.8));
  outline(draw,RED,[22.5,28.6],[32.1,25.8,42.3,28],[44.4,28.8,43.5,32.1],
    [43,33.4,41,32.8],[32,30.5,22.4,33.3],[20.3,33.9,20.3,31.3],[20.1,29.2,22.5,28.6]);
  outline(draw,RED,[27,21],[29.8,19.2,32.5,20.6]);
  // Cheeks, twinkling eyes, round nose and the two curls of the moustache.
  outline(draw,BLUE,[24.1,33.2],[23.9,37],[20.9,35,21.1,38.6],[21.4,40.9,23.6,40.4]);
  outline(draw,BLUE,[40.9,33.2],[42.1,35.7,41.4,38.3]);
  for(const x of [31.6,38.4]){
    outline(draw,BLUE,[x-1.7,34.9],[x,33.2,x+1.4,34.6]);
    draw(BLUE,ring(x+.3,36.8,.59,.79));
  }
  draw(RED,ring(35.5,39.4,2.35,1.7));
  outline(draw,BLUE,[33,39.9],[30.8,39.3,29,42.1],[27.4,44.3,25.4,42.7],
    [28.6,48,35.4,41.4],[39.1,45.4,43.6,42.1],[41.3,42.4,40.2,40.9],[39.2,39.7,38,39.9]);
  outline(draw,BLUE,[33.8,44.7],[35.8,47,37.8,44.5]);
  outline(draw,BLUE,[23.6,40.4],[21,45.1,25,47.1],[24.5,51,28,51.3],
    [28.2,55.2,31.7,54.3],[35.2,58.9,39,54.1],[42.7,54.4,42.8,50.6],
    [46.4,48.8,44.1,45.7],[46.5,40.3,41.4,38.3]);
  outline(draw,BLUE,[29.4,47.8],[29.8,50,32.1,50.5]);
  outline(draw,BLUE,[40.4,46.7],[40.4,48.7,38.6,49.2]);

  // Red sleeves, turned-back cuffs and green mittens.
  outline(draw,RED,[22.6,45.5],[15.2,48.2,15.5,59.2],[20,60.5],[20.8,55,23.5,53.7]);
  outline(draw,RED,[15.5,59.2],[14.9,62.3],[19.6,63.8],[20,60.5]);
  outline(draw,GREEN,[15.6,62.9],[14.5,68.6,17.5,68.5],[19.1,68.3,19.2,66.4],
    [21.3,66.2,19.8,64.1]);
  outline(draw,RED,[44.6,46.8],[47.2,47.8,48.4,51.3],[50,50.8],[52.3,55.2],
    [47.6,59.9,45.2,57.2]);
  draw(RED,[[49.8,51.1],[47.6,52.5],[50,56.8]]);
  outline(draw,GREEN,[50.4,50.2],[48.6,47.1,50.4,47.1],[51.6,47.3,52.5,48.5],
    [56.5,44.1,57.4,47.7],[58.2,51.3,52.4,54.5]);
  // The coat breaks at the belt. Its buckle and tongue share one stroke colour.
  outline(draw,RED,[23.5,53.7],[21.6,57.3,21.6,60.8]);
  outline(draw,RED,[43,51.7],[45.6,56.2,46.3,60.8]);
  draw(RED,ring(35.1,58.4,.77));
  outline(draw,BLUE,[31.1,61.2],[21.4,60.6],[21.1,64.8],[31.1,65.4]);
  outline(draw,BLUE,[38.7,61.2],[46.8,60.6],[47.1,64.8],[38.7,65.4]);
  draw(GOLD,[[31.5,60.6],[38.3,60.6],[38.3,66.1],[31.5,66.1],[31.5,60.6]]);
  draw(GOLD,[[38.3,63.4],[35.4,63.4]]);
  outline(draw,RED,[21.4,65.1],[19.8,68.4,19.6,71.4],[33.6,74,49.2,71.3],[49.2,68.8,46.9,65.2]);
  outline(draw,RED,[19.6,71.4],[18.6,73.8,19.8,75.4],[33,78.3,49.1,75.2],[50.4,73.7,49.2,71.3]);
  draw(RED,[[35.1,66.7],[35.1,72.4]]);
  for(const x of [24,38]){
    outline(draw,BLUE,[x,76.6],[x,82.3],[x-1,86.5,x+1.2,86.5],[x+10.6,86.5],
      [x+12.7,86.3,x+11.1,84],[x+10.1,82.4,x+6.7,82.1],[x+6.7,76.9]);
    draw(BLUE,[[x,80.1],[x+6.7,80.1]]);
  }
}

function rudolph(draw,glowing=true){
  // Branching antlers, swept-back ear and forelock.
  outline(draw,GOLD,[74.6,33.5],[73.2,27,67,25],[61.8,23.3,60.5,18.6]);
  outline(draw,GOLD,[67,25],[64.9,21.3,65.5,15.6]);
  outline(draw,GOLD,[71.5,27.9],[69.8,23,71.4,18.9]);
  outline(draw,GOLD,[78.8,33.4],[79.5,27.6,84.5,24.8],[89,22,89.5,17.2]);
  outline(draw,GOLD,[84.5,24.8],[84.1,19.5,85.3,14.9]);
  outline(draw,GOLD,[80.1,29.1],[77.9,25.6,78.5,20.4]);
  outline(draw,GOLD,[72.9,35.6],[68,29.9,61.7,31.7],[65.1,39.6,71.5,38.3]);
  outline(draw,GOLD,[65.6,33.8],[68.1,34,70,36.2]);
  outline(draw,GOLD,[72.9,35.6],[73.9,33.8,76.4,33.7],[75.6,31.5],
    [78.7,32.7,80.2,35.2],[83.4,35.5,84.7,40.6],[85,42.1,87.1,42.3]);
  // Keep the glint on the same pen pass as the nose.
  outline(draw,BLUE,[77,38.2],[78.5,36.7,80.3,37.5]);
  draw(BLUE,ring(79.5,40.4,1.3,1.6));
  draw(BLUE,[[80,40.1],[80,41]]);
  const nose=glowing?RED:BLUE;
  draw(nose,ring(90.3,43.6,3.05,2.78));
  outline(draw,nose,[88.6,43.5],[88.9,42,90.3,42]);
  if(glowing){
    for(const [a,b] of [[[89,39],[88.6,37.3]],[[92.5,39.5],[93.6,37.9]],[[94.1,41.1],[95.5,40.4]]]) draw(RED,[a,b]);
  }
  outline(draw,GOLD,[89,46.5],[87,51.1,79.9,49],[78.9,51.4,79.3,53.4]);
  outline(draw,BLUE,[83.1,45.5],[84.5,47.3,86.1,46]);
  outline(draw,GOLD,[71.5,38.3],[69.3,42.8,71.4,46.5],[72.4,48.3,70.9,51.2]);
  // Collar, bell, back, rump and tail.
  outline(draw,GREEN,[70.4,51.1],[74.8,53.8,80.2,53.2],[80.5,56.5],
    [73.3,57.6,69.1,54.4],[70.4,51.1]);
  draw(GREEN,ring(81.4,58.6,1.72));
  draw(GREEN,[[81.4,60.3],[81.4,59]]);
  outline(draw,GOLD,[69.3,54.9],[67.7,57,61,56.8],[56.6,56.7,55.3,60.7],
    [53.8,65.5,56,70.3],[57.4,72.6,55.3,76.3],[56.2,83.9]);
  outline(draw,GOLD,[56.3,58.4],[53.9,54.9,50.6,57.9],[51.1,61.6,54.6,62.3]);
  outline(draw,GOLD,[79,57.4],[80.8,65.2,77.5,70.1],[77.3,76.2,78.5,83.9]);
  outline(draw,GOLD,[59.5,83.9],[59.3,77],[63,72.6,63.1,68.3]);
  outline(draw,GOLD,[63,70.3],[67.1,72.1,72.4,70.9],[74.4,77,75.3,83.9]);
  // The far legs are set slightly back from the near pair.
  outline(draw,GOLD,[64.8,71.1],[62.2,77.6],[63.2,82.9]);
  outline(draw,GOLD,[68.1,71.4],[65.7,77.6],[66.2,82.9]);
  outline(draw,GOLD,[70.2,71.3],[69.4,77.5],[69.6,82.9]);
  outline(draw,GOLD,[72.4,70.9],[72.2,82.9]);
  for(const [x,y,w] of [[56.2,84,3.3],[63.2,83.1,3],[69.6,83.1,2.6],[75.3,84,3.2]]){
    outline(draw,BLUE,[x,y],[x+w,y],[x+w+1.1,y+.6,x+w+1.2,y+2.5],[x-.3,y+2.5],[x,y]);
  }
  for(const [x,y] of [[59.1,61.6],[62.4,60.4],[64.3,63.1],[60.8,64.6]]) draw(GOLD,ring(x,y,.64));
}

function giftSleigh(draw){
  // Two parcels sit just inside the curved lip of the sleigh.
  present(draw,58.8,52.7,12.2,10.8,GREEN,RED,'stripes');
  present(draw,75.3,58.1,9.8,7.7,BLUE,GOLD,'dots');
  outline(draw,RED,[54.7,63.9],[65.6,64.3,72.3,66.4],[85.7,69.9,88.2,64],
    [89.7,59.7,92.3,61.2],[94.6,62.6,92.4,64.8],[91.2,65.8,90.3,64.7]);
  outline(draw,RED,[54.7,63.9],[57.5,66.1,58.5,72],[59.4,79.3,66.5,79.4],
    [79,79.4],[88.2,79.4,90.3,64.7]);
  outline(draw,RED,[57.6,67],[68.3,67.4,73,69.2],[83.3,72,89,68.9]);
  for(const x of [65,74,82]) sparkle(draw,x,74,1.85,GREEN);
  for(const x of [65.6,80.8]) draw(GOLD,[[x,79.8],[x-1.6,85.8]]);
  outline(draw,GOLD,[54.3,85.8],[83.9,85.8],[92.8,85.8,93.6,80.3],
    [94.2,76.3,91.6,77.5],[90.2,78.2,91,79.8]);
}

function santaAndRudolph(draw){
  fatherChristmas(draw);
  giftSleigh(draw);
  rudolph((ink,points)=>draw(ink,points.map(([x,y])=>[185.5-x,y])));
  for(const [x,y,r] of [[49.8,22,1.7],[63,32.8,2.1],[76,19.4,2.5],[87.5,29,1.35],[128,41.5,2]]) sparkle(draw,x,y,r,BLUE);
  outline(draw,BLUE,[17,90.7],[34.4,89,47.4,90.4]);
  outline(draw,BLUE,[62.3,90.6],[81.6,89.5,97.4,91]);
  outline(draw,BLUE,[102.5,90.6],[112,89.1,122.4,90.6]);
}
function carrotRequest(draw){
  fatherChristmas(draw);
  rudolph(draw);
  snowFriend(draw,113.5,47.2,.8,-1,false,{surprised:true});
  for(const [x,y,r] of [[51.4,24.4,2],[57.7,36.5,1.25],[100.8,20,2.35],[129.4,35.6,1.55],[88.5,76.9,1.5]]) sparkle(draw,x,y,r,BLUE);
  outline(draw,BLUE,[16.4,90.2],[31.3,88.7,46.6,90.2]);
  outline(draw,BLUE,[52,90.8],[67,89.1,84.2,90.9]);
  outline(draw,BLUE,[90.3,89.9],[101.3,88.4,121.7,90.4]);
}
export {GOLD,GREEN,RED,BLUE,ring,outline,sparkle,star,leaf,berry,rudolph,polar,seq};
export const DESIGNS={
  baubles:{name:'Heirloom baubles', draw:baubles},
  wreath:{name:'Woodland wreath', draw:wreath},
  alpine:{name:'Alpine village', draw:alpine},
  snowflake:{name:'Nordic snowflake', draw:snowflake},
  parcels:{name:'Parcels under the tree', draw:christmasTree},
  toys:{name:'Toybox express', draw:toyTrain},
  snowman:{name:'Snowman and robin', draw:snowman},
  snowmen:{name:'Two snowmen, two carrots', draw:snowmen},
  santa:{name:'Santa and Rudolph', draw:santaAndRudolph},
  carrotRequest:{name:'Santa’s carrot request', draw:carrotRequest}
};
export function border(draw,width=150,height=150) {
  const low=7.2,right=width-low,bottom=height-low;
  draw(GOLD,[[low+3,low],[right-3,low],[right,low+3],[right,bottom-3],[right-3,bottom],[low+3,bottom],[low,bottom-3],[low,low+3],[low+3,low]]);
  for(const x of [low,right]) for(const y of [low,bottom]){
    const sx=x===low?1:-1, sy=y===low?1:-1;
    draw(GOLD,[[x+sx*1.6,y+sy*8],[x+sx*1.6,y+sy*3.7],[x+sx*3.7,y+sy*1.6],[x+sx*8,y+sy*1.6]]);
  }
}
