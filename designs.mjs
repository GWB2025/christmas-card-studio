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
export const DESIGNS={
  baubles:{name:'Heirloom baubles', draw:baubles},
  wreath:{name:'Woodland wreath', draw:wreath},
  alpine:{name:'Alpine village', draw:alpine},
  snowflake:{name:'Nordic snowflake', draw:snowflake}
};
export function border(draw) {
  const low=7.2,high=150-low;
  draw(GOLD,[[low+3,low],[high-3,low],[high,low+3],[high,high-3],[high-3,high],[low+3,high],[low,high-3],[low,low+3],[low+3,low]]);
  for(const x of [low,high]) for(const y of [low,high]){
    const sx=x===low?1:-1, sy=y===low?1:-1;
    draw(GOLD,[[x+sx*1.6,y+sy*8],[x+sx*1.6,y+sy*3.7],[x+sx*3.7,y+sy*1.6],[x+sx*8,y+sy*1.6]]);
  }
}
