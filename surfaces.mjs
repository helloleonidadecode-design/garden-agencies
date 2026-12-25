// Texture atlases for the three-dimensional parts. All coordinates are local to the part.
let seed=19691;
export function rand() {
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/4294967296;
}
export function paint(w,h,draw) {
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  const ctx=c.getContext('2d');
  draw(ctx,w,h);
  return c;
}
function shade(ctx,colors,x,y,u,v) {
  const g=ctx.createLinearGradient(x,y,u,v);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
  return g;
}
function fill(ctx,color,x,y,w,h=w) {ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function path(ctx,coords,color,weight=1) {
  ctx.strokeStyle=color; ctx.lineWidth=weight;ctx.beginPath();
  for(let i=0;i<coords.length;i+=2)ctx.lineTo(coords[i],coords[i+1]);
  ctx.stroke();
}
function sides(ctx,n,fn){
  ctx.save();
  for(let i=0;i<4;i++){fn(i);ctx.translate(n,0);ctx.rotate(Math.PI/2)}
  ctx.restore();
}
const gold=['#88501f','#ffd675','#fff4c8','#e8ad46','#733b19','#edb256','#fff2b9'];
const metal=['#32445c','#c6d2e1','#f7fcff','#818fa4','#37465a','#a9b7c8','#fbffff','#708197','#182536','#ceddec'];
export const strip=(colors=metal)=>paint(512,40,(c,w,h)=>{
  fill(c,shade(c,colors,0,0,w,28),0,0,w,h);
  fill(c,shade(c,['#ffffffee','#faffff10','#ffffff08','#0005154d','#020b1fcf'],0,0,0,h),0,0,w,h);
});
export function ceramic(){
  return paint(1024,1024,(c,n)=>{
    fill(c,shade(c,['#687281','#172335','#060c18','#0e233c','#68809a'],0,0,n,n*.79),0,0,n);
    fill(c,'#071125',7,7,n-14);
    sides(c,n,()=>{
      for(let i=0;i<48;i++){
        const x=44+i*19.9;
        fill(c,shade(c,gold,x,0,x+11,0),x,12,11,37);
        fill(c,'#020613',x-2,62,13,55);
        path(c,[x+6,47,x+6,67,x+Math.sign(512-x)*22,87,x+Math.sign(512-x)*22,115],'#977443',1.7);
      }
      fill(c,'#fed787',87,90,n-174,2);
    });
    path(c,[17,61,17,17,61,17,17,61],'#fff2bc',5);
  });
}
export function carrier(){
  return paint(1024,1024,(c,n)=>{
    fill(c,shade(c,['#314259','#0b1527','#030613','#0c162e','#2a405c'],10,0,n,n),0,0,n);
    sides(c,n,side=>{
      for(let j=0;j<3;j++){
        fill(c,['#b8d2ec','#475777','#9a7548'][j],23+j*6,18+j*6,n-46-j*12,2);
      }
      for(let i=0;i<88;i++){
        const x=85+9.8*i,drift=(512-x)*.29;
        const y=75+(i%12)*2;
        path(c,[x,45,x,y,x+drift*.48,y+26,x+drift*.48,131,x+drift,192],i%6===0?'#a3bbd4':i%4===0?'#56759c':'#ab804b',i%4===0?2:1.1);
        fill(c,i%3?'#e8b971':'#95d1ed',x-2,45,4,10);
        if(i%4===2)fill(c,'#ffdba2',x+drift*.48-2,y+27,4,4);
      }
      for(let j=0;j<16;j++){
        const x=182+j*42;
        if(j%5===4)continue;
        fill(c,'#01040a',x-3,85,37,24);
        fill(c,shade(c,['#381e09','#ddb270','#ffedb3','#9d7139'],x,85,x,104),x,85,31,17);
        fill(c,shade(c,['#c2c8cb','#8a7771','#3a3337','#2a252d'],x,85,x,102),x+5,84,21,19);
      }
      for(let i=0;i<5;i++){
        const x=57+i*13;
        fill(c,'#b7c6d9',x,62,8,8);
        fill(c,'#475469',x+1,63,6,6);
      }
      fill(c,'#111c36',157,149,n-314,28);
      fill(c,'#85a0c5',157,152,n-314,3);
      fill(c,'#ffe0a4',169,161,n-338,2);
    });
  });
}
export function die(){
  return paint(1024,1024,(c,n)=>{
    fill(c,shade(c,['#030e42','#2159ea','#092985','#071139','#235aca'],12,0,n,n),0,0,n);
    // Blocks of logic, interconnect and dense memory arrays with fine bonding pads.
    const palette=['#16327e','#0852dd','#286abb','#07298d','#08329e','#100d5f','#1347bd','#040f52','#244acb'];
    function block(x,y,w,h,level){
      if(level && Math.max(w,h)>105){
        const split=w>h;
        const cut=Math.round((.3+.4*rand())*(split?w:h)/8)*8;
        const gap=level>4?12:6;
        block(x,y,split?cut-gap:w,split?h:cut-gap,level-1);
        block(x+(split?cut:0),y+(split?0:cut),split?w-cut:w,split?h:h-cut,level-1);
        return;
      }
      fill(c,'#02082d',x-2,y-2,w+4,h+4);
      fill(c,palette[Math.floor(rand()*palette.length)],x,y,w,h);
      const spacing=3+Math.floor(rand()*4);
      const bar=rand()>.5;
      for(let i=3;i<(bar?w:h)-1;i+=spacing)
        fill(c,rand()>.65?'#66ecff88':'#0005439c',bar?x+i:x+2,bar?y+2:y+i,bar?1.5:w-4,bar?h-4:1.5);
      for(let j=7;j<h-8;j+=12)for(let i=9;i<w-9;i+=14)if(rand()<.57)
        fill(c,rand()<.1?'#ffcb79':'#b2deff88',x+i,y+j,4,2);
      path(c,[x,y+h,x,y,x+w,y],rand()<.18?'#efa577':'#75aaff',1.5);
    }
    block(46,46,932,932,8);
    for(let b=0;b<5;b++){
      const d=15+b*3;
      path(c,[46,516+d,240,516+d,314+d,442,525+d,442,627+d,340,627+d,46],'#6dd9ff',1.7);
      path(c,[46,634+d,381,634+d,446+d,569,566+d,569,636+d,499,974,499+b*3],'#efa673',1.3);
    }
    sides(c,n,()=>{
      for(let i=0;i<120;i++)fill(c,i%6?'#99c7ff':'#fff0bd',35+8*i,15,4.5,16);
      path(c,[9,9,n-9,9],'#a8eeff',4);
      path(c,[30,37,n-30,37],'#fcbd7c',2);
    });
    fill(c,shade(c,['#a9eaff99','#496bf911','#009aff20','#00004411','#85f1ff80','#0646ee30','#46eaff30'],0,n*.25,n,n*.64),0,0,n);
  });
}
export function frame(){
  return paint(1024,1024,(c,n)=>{
    const band=(size,t,colors)=>{
      fill(c,shade(c,colors,0,100,n,n*.43),size,size,n-2*size);
      c.clearRect(size+t,size+t,n-2*(size+t),n-2*(size+t));
    };
    band(0,9,['#fffffc','#919dae','#172135','#fdfdff','#7387a9']);
    band(9,56,metal);
    band(65,7,['#536483','#121a29','#eeeef8','#ffffff','#2e384c']);
    for(let i=0;i<1000;i++) {
      const x=rand()*n,y=rand()*n;
      if(x<53||x>n-60||y<52||y>n-52)fill(c,'#ffffff1f',x,y,6*rand(),.75);
    }
    sides(c,n,()=>{
      for(let i=0;i<2;i++){
        const x=i?944:80;
        fill(c,'#131a25',x-8,28,16,18);
        fill(c,'#c9cfd9',x-7,32,14,15);
        fill(c,'#495368',x-6,32,12,12);
      }
    });
    fill(c,'#e6b45d',0,0,38,38);
  });
}
export function contacts(){
  return paint(1024,50,(c,n,h)=>{
    for(let i=0;i<48;i++){
      const x=8+i*21;
      fill(c,shade(c,gold,x,0,x+15,0),x,0,14,h);
      fill(c,shade(c,['#07081144','#ffef9777','#07081155','#ffffff99','#100b0a99'],0,0,0,h),x,0,14,h);
    }
  });
}
export function crystal(){
  return paint(1024,1024,(c,n)=>{
    c.beginPath();c.arc(512,512,509,0,Math.PI*2);c.clip();
    fill(c,shade(c,metal,0,0,n*.7,n),0,0,n);
    c.beginPath();c.arc(512,512,504,0,Math.PI*2);c.clip();
    fill(c,shade(c,['#0b183e','#233c76','#70dbfd','#7d7ce7','#7a77b6','#f2c087','#4d8ceb','#131a45','#294b91','#3bd3fd','#16368c'],0,108,n,750),0,0,n);
    c.globalCompositeOperation='multiply';
    const sample=die();
    for(let x=-0.5;x<17;x++)for(let y=-0.5;y<17;y++) {
      c.globalAlpha=.52+rand()*.32;
      c.drawImage(sample,512+(x-8)*64,512+(y-8)*64,63,63);
    }
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    for(let i=32;i<n;i+=64){
      fill(c,'#cedcffad',i,0,1.7,n);fill(c,'#cedcffcc',0,i,n,1.7);
      fill(c,'#010625',i+2,0,1,n);fill(c,'#0a1339',0,i+2,n,1);
    }
    const radial=c.createConicGradient?.(.25,512,512);
    if(radial){['#09134711','#d4e9ff8c','#0d327022','#f6c1df82','#32456a12','#74cfff87','#09134711'].forEach((s,i)=>radial.addColorStop(i/6,s));fill(c,radial,0,0,n)}
    c.clearRect(506,0,12,13);
    c.clearRect(480,480,64,64);
  });
}
