import {strokeLine} from './studio.mjs?v=21';
import {star,sparkle} from './designs.mjs?v=20';

// Millimetres before fitting to the available strip of the card back.
export const puzzleWidth=122,puzzleHeight=96;
const centre=puzzleWidth/2;

function shape(text,size){
  const line=strokeLine(text,'sans',size);
  const points=line.paths.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const left=Math.min(...xs),top=Math.min(...ys);
  return {...line,left,top,width:Math.max(...xs)-left,height:Math.max(...ys)-top};
}

// Centre on the actual strokes, including the narrow digit 1. Solutions
// travel separately from the pen that draws the question and its grid.
function canvas(solved){
  const paths=[],marks=[],missing=new Set();
  function text(value,x,y,size,max,answer=false,alignLeft=false){
    if(answer && !solved) return;
    const line=shape(value,size),scale=Math.min(1,max/line.width);
    for(const ch of line.missing) missing.add(ch);
    const dx=line.left+(alignLeft?0:line.width/2),dy=line.top+line.height/2;
    for(const path of line.paths) (answer?marks:paths).push(
      path.map(([u,v])=>[x+(u-dx)*scale,y+(v-dy)*scale]));
  }
  const line=(...points)=>paths.push(points);
  const ornament=(_,points)=>paths.push(points);
  return {solved,paths,marks,missing,text,line,ornament};
}

function heading(ink,puzzle){
  const [subject,edition]=puzzle.title.split(' · ');
  const title=(puzzle.kind==='search'?edition+' word search':subject).toUpperCase();
  const width=Math.min(91,shape(title,4).width);
  ink.text(title,centre,3.4,4,91);
  for(const side of [-1,1]){
    const x=centre+side*(width/2+5);
    sparkle(ink.ornament,x,3.4,2.3);
    ink.line([x+side*4,3.4],[centre+side*59,3.4]);
  }
}

function snowflake(ink,x,y,r){
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a);
    const point=(u,v)=>[x+r*(u*c-v*s),y+r*(u*s+v*c)];
    ink.line([x,y],point(1,0));
    ink.line(point(.81,-.23),point(.58,0),point(.81,.23));
  }
}
function flurries(ink,x,y){
  for(const s of [-1,1]){
    const u=centre+s*x;
    snowflake(ink,u,y,5.5);
    sparkle(ink.ornament,u-s*3,y-12,1.8);
    sparkle(ink.ornament,u+s*3,y+12,1.8);
  }
}

function gridLines(ink,x,y,n,step,box=0){
  const side=n*step;
  for(let i=0;i<=n;i++){
    // Parallel lines distinguish Sudoku boxes with a single fixed-width pen.
    const divider=box && i>0 && i<n && i%box===0;
    for(const d of divider?[-.53,.53]:[0]){
      const offset=i*step+d;
      ink.line([x+offset,y],[x+offset,y+side]);
      ink.line([x,y+offset],[x+side,y+offset]);
    }
  }
}
function sudoku(ink,puzzle){
  const n=puzzle.grid.length,step=n===4?18:8.65;
  const x=centre-step*n/2,y=56-step*n/2;
  ink.text('Use 1 to '+n+' once in each row, column and box.',centre,11.3,2.9,119);
  gridLines(ink,x,y,n,step,Math.sqrt(n));
  for(let r=0;r<n;r++) for(let c=0;c<n;c++){
    const given=puzzle.grid[r][c];
    if(given==='.' && !ink.solved) continue;
    ink.text(given==='.'?puzzle.solution[r][c]:given,x+(c+.5)*step,y+(r+.5)*step,
      n===4?7.2:4.1,step*.68,given==='.');
  }
  flurries(ink,50,56);
}

// A short, balanced pair of lines for each clue. Keep the enumeration with
// its last word, and leave the same writing space for all six answers.
function clueLines(hint){
  const words=hint.split(' ');
  words[words.length-1]+=' (5)';
  let best,score=Infinity;
  for(let i=1;i<words.length;i++){
    const pair=[words.slice(0,i).join(' '),words.slice(i).join(' ')];
    const width=Math.max(...pair.map(s=>shape(s,2.65).width));
    if(width<score){score=width;best=pair;}
  }
  return best;
}
function cryptic(ink,puzzle){
  const step=9.4,x=centre-step*2.5,y=9;
  gridLines(ink,x,y,5,step);
  flurries(ink,43,32.5);
  for(let r=0;r<5;r++) for(let c=0;c<5;c++){
    const u=x+c*step,v=y+r*step;
    if(r%2 && c%2){
      for(let i=1;i<12;i++){
        const a=step*Math.max(0,i/6-1),b=step*Math.min(1,i/6);
        ink.line([u+a,v+b],[u+b,v+a]);
      }
      continue;
    }
    if(!r && !(c%2) || !c && !(r%2)){
      const number=r?3+r/2:1+c/2;
      ink.text(String(number),u+1.9,v+1.9,2.05,2.4);
    }
    if(ink.solved) ink.text(puzzle.solution[r][c],u+5.2,v+5.6,4.2,5.5,true);
  }
  ink.line([centre,60],[centre,95]);
  for(const [col,caption] of ['ACROSS','DOWN'].entries()){
    const start=col*63+1;
    ink.text(caption,start+28.5,62.1,3.05,51);
    for(let i=0;i<3;i++){
      const {hint,number}=puzzle.clues[col*3+i],top=68.1+i*10.4;
      ink.text(String(number),start+1.5,top,2.75,3.1);
      clueLines(hint).forEach((str,j)=>ink.text(str,start+5,top+j*4.3,2.65,51.9,false,true));
    }
  }
}
function search(ink,puzzle){
  ink.text('Find all eight words in any direction.',centre,11.1,2.9,118);
  const step=7.05,cell=(x,y)=>[centre+(x-4)*step,19.5+step*y];
  ink.line([28,15.5],[94,15.5],[94,80],[28,80],[28,15.5]);
  for(const [r,row] of puzzle.grid.entries()) for(let c=0;c<row.length;c++)
    ink.text(row[c],...cell(c,r),3.35,4.3);
  flurries(ink,48,47.5);
  puzzle.words.forEach(({word,start,end},i)=>{
    ink.text(word,16+30*(i%4),85.6+6.8*Math.floor(i/4),3,28);
    if(!ink.solved) return;
    const [x,y]=cell(...start),[u,v]=cell(...end);
    const angle=Math.atan2(v-y,u-x),arc=[];
    for(const [cx,cy,base] of [[x,y,angle+Math.PI/2],[u,v,angle-Math.PI/2]]){
      for(let j=0;j<=12;j++){
        const a=base+Math.PI*j/12;
        arc.push([cx+2.68*Math.cos(a),cy+2.68*Math.sin(a)]);
      }
    }
    ink.marks.push([...arc,arc[0]]);
  });
}
function maze(ink,{width,height,links,route}){
  ink.text('Find a way from the tree to the star.',centre,11.1,2.9,119);
  const step=Math.min(99/width,78/height),x=centre-width*step/2,y=56-height*step/2;
  const open=new Set(links.map(([a,b])=>Math.min(a,b)*width*height+Math.max(a,b)));
  const wall=(a,b)=>!open.has(a*width*height+b);
  // Merge neighbouring walls into continuous pen strokes.
  function runs(count,closed,point){
    let start=null;
    for(let i=0;i<=count;i++){
      if(i<count && closed(i)) start??=i;
      else if(start!==null){ink.line(point(start),point(i));start=null;}
    }
  }
  for(let r=0;r<=height;r++)
    runs(width,c=>!r || r===height || wall((r-1)*width+c,r*width+c),c=>[x+c*step,y+r*step]);
  for(let c=0;c<=width;c++)
    runs(height,r=>!c?r!==0:c===width?r!==height-1:wall(r*width+c-1,r*width+c),r=>[x+c*step,y+r*step]);
  const a=x-6,b=y+step/2,exitY=y+(height-.5)*step;
  ink.line([a,b-4],[a-2.8,b],[a-1.4,b],[a-3.8,b+2.5],[a+3.8,b+2.5],[a+1.4,b],[a+2.8,b],[a,b-4]);
  ink.line([a,b+2.5],[a,b+4.5]);
  star(ink.ornament,x+width*step+6,exitY,4.15);
  if(ink.solved) ink.marks.push([[x-1,b],...route.map(i=>
    [x+(i%width+.5)*step,y+(Math.floor(i/width)+.5)*step]),[x+width*step+1,exitY]]);
}

export function puzzleArtwork(puzzle,solved=false){
  const ink=canvas(solved);
  heading(ink,puzzle);
  const draw={sudoku,junior:sudoku,cryptic,maze,search}[puzzle.kind];
  draw(ink,puzzle);
  return {paths:ink.paths,marks:ink.marks,missing:[...ink.missing]};
}
