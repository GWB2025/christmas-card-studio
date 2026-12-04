// Original decorative prints. Each polyline is one uninterrupted pen stroke.
const sample=(steps,point)=>Array.from({length:steps+1},(_,i)=>point(i/steps));

function smooth(knots,closed=false){
  const count=knots.length;
  const at=i=>knots[closed?(i+count)%count:Math.min(count-1,Math.max(0,i))];
  const result=[knots[0]];
  for(let i=0;i<(closed?count:count-1);i++){
    const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);
    result.push(...sample(7,t=>b.map((v,k)=>
      v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*v-a[k]-3*c[k]+d[k]))))).slice(1));
  }
  return result;
}

function fingerPad(base,tip,radius){
  const dx=tip[0]-base[0],dy=tip[1]-base[1],length=Math.hypot(dx,dy);
  return sample(36,t=>{
    const angle=t*2*Math.PI, along=(1-Math.cos(angle))/2;
    const side=radius*Math.sin(angle)*(1+.10*Math.cos(angle)+.035*Math.sin(3*angle));
    return [base[0]+along*dx-side*dy/length,base[1]+along*dy+side*dx/length];
  });
}
function handprint(){
  const paths=[
    smooth([[-6,15.8],[-4.7,14.6],[-2,14.4],[.8,14.7],[3.8,14.4],
      [6.2,15.1],[7.2,17.4],[6.9,21],[5.3,24.4],[2.5,26.1],
      [-1,26.4],[-4.2,25.6],[-6.4,23.5],[-8,21.6],[-9.6,19.3],
      [-9.7,17.8],[-8.6,17.3],[-6.7,18.0]],true),
    smooth([[-4.7,17.2],[-2.4,17.8],[.3,18.1],[3.4,17.7]]),
    smooth([[-6.8,19.1],[-4.8,20],[-3.3,21.7],[-2.6,23.7]]),
    smooth([[-.8,22.9],[1.7,21.2],[4.6,20.3]])
  ];
  // Gaps at the finger joints suggest a hand dipped in paint.
  for(const [base,tip,radius] of [
    [[-8.8,16.7],[-13.4,11.4],1.26], [[-5.4,14],[-7.8,4.1],1.42],
    [[-1.8,13.65],[-2.4,.5],1.52], [[1.75,13.85],[3.45,2.7],1.43],
    [[5.5,14.65],[8.65,7.1],1.18]
  ]){
    const along=t=>base.map((v,k)=>v+(tip[k]-v)*t);
    paths.push(fingerPad(base,along(.44),radius*.83),fingerPad(along(.52),tip,radius));
  }
  return paths;
}
function thumbprint(){
  const paths=[];
  // An asymmetric whorl opens out into short ridges at the edges of the pad.
  let stroke=[];
  const finish=()=>{if(stroke.length>2) paths.push(stroke);stroke=[];};
  for(let step=0;step<=12*110;step++){
    const turn=step/110, a=turn*2*Math.PI, radius=.25+1.22*turn;
    const y=-2.2+radius*(1.31*Math.sin(a)-.12*Math.cos(2*a));
    const x=-1.6+radius*(.92*Math.cos(a)+.11*Math.sin(2*a))+.025*(y+2.2)**2;
    const edge=(x/(8.9-.075*y))**2+((y-.1)/12.3)**2;
    const seam=(turn>2.28&&turn<2.34)||(turn>4.73&&turn<4.77)||(turn>6.46&&turn<6.50);
    if(edge>1||seam){finish();continue;}
    const angle=.17;
    stroke.push([x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle)]);
  }
  finish();
  return paths;
}
function printGeometry(label,paths,height){
  const points=paths.flat(), xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys);
  const scale=height/(Math.max(...ys)-top);
  return {label,height,width:(right-left)*scale,paths:paths.map(path=>
    path.map(([x,y])=>[(x-(left+right)/2)*scale,(y-top)*scale]))};
}
export const PRINTS={
  none:{label:'None',width:0,height:0,paths:[]},
  handprint:printGeometry('Handprint',handprint(),26),
  thumbprint:printGeometry('Thumbprint',thumbprint(),21)
};
