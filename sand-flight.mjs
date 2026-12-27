// Both renderers use the same motion in world space. The nine floats per sample
// store the settled position, delay, wafer angle and radius, spin, wave and lift.
const {sin,cos,min,max,sqrt}=Math;
const tau=2*Math.PI;
const clamp=x=>max(0,min(1,x));
const lerp=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,t){
  const p=clamp((t-a)/(b-a));
  return p*p*(3-2*p);
}

export function seedSand(samples,colors,sizes,rand,cpu){
  const grainCount=sizes.length;
  for(let i=0;i<grainCount;i++){
    const k=i*9,a=rand()*tau;
    const r=Math.pow(rand(),.66),edge=i%17===0;
    const radius=r*(2.15+.12*sin(a*4)+.08*cos(7*a))+(edge ? .56*rand() : 0);
    const ripple=.035*cos(a*8+r*8)+.025*cos(16*a+12*r)+.01*sin(40*a+r*10);
    const hill=max(0,1-r+sin(r*9+a*2)*.038+ripple*sin(Math.PI*r));
    const x=radius*cos(a)-.12*hill, z=radius*sin(a)*.81;
    const y=hill*1.63-.84-.28*z+rand()*.045;
    const amt=rand(),end=2.217*sqrt(rand()),b=a+rand()*1.5;
    samples.set([x,y,z,amt,b,end,rand(),rand(),rand()],k);
    const shade=clamp(.55-.22*cos(a)-.06*sin(a)+ripple*1.65+.53*(rand()-.5)+.09*hill);
    const red=min(1,.41+shade*.88),green=.235+shade*.68,blue=.099+shade*.62;
    colors.set([red,green,blue],3*i);
    sizes[i]=(.008+.019*rand())*(edge ? .58 : 1)*(cpu?1.15:1);
  }
}

export function moveSand(points,samples,m,t){
  for(let k=0,j=0;k<samples.length;k+=9,j+=3){
    const x=samples[k],y=samples[k+1],z=samples[k+2],delay=samples[k+3];
    const end=samples[k+5],spin=samples[k+6],wave=samples[k+7],lift=samples[k+8];
    const fall=smooth(-.85+delay*1.17,.1+delay*1.17,t);
    const move=smooth(.91+delay*.98,2.84+delay*.90,t);
    const phase=samples[k+4]+(move-1)*(4.74+spin*2.2);
    const c=cos(phase),s=sin(phase);
    const u=end*c,v=end*s;
    // Project each grain onto the rotating wafer at the end of its arc.
    const tx=m[0]*u+m[4]*v+m[12],ty=m[1]*u+m[5]*v+m[13],tz=m[2]*u+m[6]*v+m[14];
    const drift=1-fall;
    const radius=sin(Math.PI*move)*(.76+wave*1.04);
    // Vary the release height and the control point of the quadratic arc.
    // Shaping the flight keeps the top rounded without flattening high grains
    // or shifting their final positions away from the wafer.
    const release=1.03+.34*lift+.22*wave+.12*spin-.042*(x*x+z*z);
    const start=lerp(release,y,fall);
    const control=-.58+1.14*wave+1.08*lift+.45*s;
    const left=1-move;
    points[j]=lerp(x*(.23+.77*fall)+.16*drift,tx,move)+radius*.56*c;
    points[j+1]=left*left*start+2*left*move*control+move*move*ty;
    points[j+2]=lerp(z,tz+.012,move)+radius*.62*s;
  }
}
