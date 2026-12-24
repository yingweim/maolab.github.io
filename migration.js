// An illustrative time-lapse of radial migration, not a recording or a quantitative model.
(()=>{
 if(document.documentElement.dataset.style!=='migration')return;
 const canvas=document.querySelector('#migration'),g=canvas.getContext('2d');
 if(!g)return;
 const field=canvas.parentElement,hero=field.parentElement,pause=hero.querySelector('.motion');
 const choices=Array.from(hero.querySelectorAll('.process-bar button'));
 const captions=[
  'Gold progenitors divide at the ventricular surface before their daughters move upward.',
  'Gold progenitors divide at the ventricular surface. Neurons migrate along radial glial fibers.',
  'As neurons settle, their branches grow toward neighboring cells and form a network.'
 ];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const period=16.8,opening=4.7;
 const tau=Math.PI*2,{sin,cos,pow}=Math;
 let seed=31;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const clamp=v=>Math.max(0,Math.min(1,v));
 const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
 const blue='#469aff',mint='#37fac1',cyan='#58ddff',aqua='#47edfa',green='#8bff7b',lilac='#bd8bff';
 const surface=document.createElement('canvas'),bg=surface.getContext('2d',{willReadFrequently:true});
 let w,h,dpr,size,top,span,lanes=[],time=opening,frame,last,visible=true,stage=1,paused=reduce.matches;

 function spot(ctx,x,y,r,color,alpha){
  ctx.fillStyle=color;ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
 }
 function halo(ctx,x,y,r,color,alpha){
  const fill=ctx.createRadialGradient(x,y,0,x,y,r);
  fill.addColorStop(0,color);fill.addColorStop(.42,color+'65');fill.addColorStop(1,color+'00');
  ctx.fillStyle=fill;ctx.globalAlpha=alpha;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 function trace(ctx,pts,color,thickness,alpha){
  ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
  pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=thickness;ctx.stroke();
 }
 // Texture the cytoplasm and nucleus separately. The membrane can elongate
 // while the nucleus keeps its volume and travels with the soma.
 function tissue(color,variant,core){
  const tile=document.createElement('canvas');tile.width=224;tile.height=300;
  const s=tile.getContext('2d',{willReadFrequently:true});
  s.translate(112,150);
  const u=.9+variant*2.25;
  if(!core)halo(s,0,0,107,color,.27);
  s.beginPath();
  for(let k=0;k<=128;k++){
   const a=k*tau/128,up=Math.max(0,-sin(a)),down=Math.max(0,sin(a));
   const rough=1+.039*cos(a*3+u)+.027*sin(a*5+u)+.018*rand();
   const x=(core?29:43)*cos(a)*rough*(1+.095*sin(a))+(core?0:5*sin(u)*pow(up,6));
   const y=sin(a)*(core?38:51)*rough+(core?0:23*pow(down,16)-40*pow(up,18));
   if(k)s.lineTo(x,y);else s.moveTo(x,y);
  }
  s.closePath();s.globalAlpha=1;s.fillStyle='#061633';s.fill();
  const fill=s.createRadialGradient(-5,-6,1,0,0,core?42:69);
  if(core){
   fill.addColorStop(0,'#505ec5');fill.addColorStop(.62,'#273889');fill.addColorStop(1,'#060f37');
  }else{
   fill.addColorStop(0,color+'60');fill.addColorStop(.55,color+'ac');
   fill.addColorStop(.74,color);fill.addColorStop(1,color+'72');
  }
  s.fillStyle=fill;s.fill();s.strokeStyle=core?'#536dfa':color;s.lineWidth=core?1.3:2.5;s.stroke();s.clip();
  for(let i=0;i<(core?980:2100);i++){
   const x=(core?72:105)*(rand()-.5),y=(core?86:166)*(rand()-.5)-4;
   const light=rand()>.3;
   spot(s,x,y,.35+rand()**4*2.25,core?(light?'#afbcff':'#01052d'):(light?'#ffffff':'#0f2449'),rand()*(core?.45:.54));
  }
  if(core)for(let i=0;i<3;i++)spot(s,rand()*30-15,rand()*33-16,rand()*4+3,'#080d46',.78);
  return tile;
 }
 const amber='#ffbd61';
 const colors=[mint,cyan,green,aqua,lilac,amber];
 const bodies=colors.map(col=>[0,1,2].map(v=>tissue(col,v,false)));
 const nuclei=[0,1,2].map(v=>tissue(blue,v,true));
 function cell(ctx,id,x,y,r,a,alpha,stretch=1,variant=0,shift=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=alpha;
  ctx.drawImage(bodies[id][variant],-r*2.24,-3*r*stretch,r*4.48,r*6*stretch);
  ctx.translate(0,shift*r);ctx.rotate(.14*sin(variant*3+id));
  ctx.drawImage(nuclei[variant],-r*2.24,-3*r,r*4.48,r*6);
  ctx.restore();
 }
 // The ventricular surface is f=0 and the pia is f=1. Use the same
 // curved coordinate system for the anatomy, radial fibers and cell paths.
 const arc=x=>span*(.24*(x/w-.57)**2-.035);
 function point(l,f,offset=0){
  const x=w*(.53+(l.u-.53)*(1+.19*f)+.024*f)+size*(.78*sin(5*f+l.phase)+.17*sin(10*f+l.phase));
  return [x+offset,top+span*(1-f)+arc(x+offset)];
 }
 function angle(l,f){
  const a=point(l,f),b=point(l,f+.005);
  return Math.atan2(b[0]-a[0],a[1]-b[1]);
 }
 function fixed(){
  seed=81;lanes=[];
  const rect=field.getBoundingClientRect();
  w=rect.width;h=rect.height;dpr=Math.min(2,devicePixelRatio,2200/w);
  canvas.width=surface.width=Math.round(w*dpr);canvas.height=surface.height=Math.round(h*dpr);
  bg.setTransform(dpr,0,0,dpr,0,0);g.setTransform(dpr,0,0,dpr,0,0);
  const small=innerWidth<=860;
  top=h*(small?.175:.112);span=h*(small?.49:.615);
  size=Math.min(w/(small?26:43),span/21.8);
  bg.globalCompositeOperation='lighter';
  for(let k=0;k<900;k++){
   const x=w*rand(),y=top+span*(rand()*1.4-.2),r=size*(.03+.31*rand()**3);
   const col=rand()>.72?lilac:blue;
   halo(bg,x,y,r*2,col,.1+rand()*.23);
   if(rand()>.2)spot(bg,x,y,r*.72,col,rand()*.22);
  }
  // Curved bands, with a cell-sparse marginal zone just beneath the pia.
  for(const [f,color,opacity] of [[1,cyan,.55],[.92,cyan,.15],[.58,cyan,.13],[.26,lilac,.13],[0,lilac,.52]]){
   const pts=[];
   for(let i=0;i<=200;i++){
    const x=w*i/200,y=top+(1-f)*span+arc(x);
    pts.push([x,y+sin(i*.3)*.56]);
    if(f===0||f===1)spot(bg,x,y,rand()*2,color,rand()*.48);
   }
   trace(bg,pts,color,9,opacity*.13);trace(bg,pts,color,1.2,opacity);
  }
  // Each fiber supports successive migrating neurons. Offset adjacent fibers
  // in time so there are always several distinct somata in transit.
  const count=small?(w<500?6:8):w<710?7:9;
  const left=small?.09:.218,right=small?(w<500?.72:.795):.8;
  for(let i=0;i<count;i++){
   const u=left+(right-left)*i/(count-1)+(rand()-.5)*.013;
   const l={u,phase:5*u+rand()*.72,clock:period*((i*.381966+.035)%1),
    r:size*(.73+.24*rand()),cells:[]};
   lanes.push(l);
   for(let wave=0;wave<3;wave++){
    // Later arrivals pass the deeper neurons before settling nearer the pia.
    l.cells.push({id:[2,0,3][wave],variant:(i+wave)%3,start:wave*5.35+rand()*.64,
     duration:6.2+rand()*2.25+wave*.59,end:.606+.121*wave+rand()*.041,
     r:l.r*(.86+rand()*.17),side:[-1,1,1][wave],phase:rand()*tau});
   }
   const first=i===Math.floor(count*.32),second=i===Math.floor(count*.64);
   l.divide=first||second;
   if(l.divide)l.clock=period-opening+l.cells[0].start+(first?2.46:.82);
   for(const c of l.cells){
    c.birth=l.divide?3.42:.83+.18*c.duration;
    if(l.divide){
     c.r=size*.96;
     c.sister={...c,side:-c.side,id:c.id===0?3:0,phase:c.phase+1.11,sibling:true,
      end:c.end-.032,duration:c.duration*1.19};
    }
   }
   for(let k=0;k<6;k++){
    const pts=[],offset=k?size*(rand()-.5)*3.2:0;
    for(let j=0;j<=90;j++){
     const f=j/90;
     const p=point(l,f,k?offset+size*(.18*sin(j*.24+k)+.13*(rand()-.5)):0);
     if(j%2===0)spot(bg,...p,rand()*.95,cyan,.06+rand()*.12);
     pts.push(p);
    }
    trace(bg,pts,blue,3.7,.027);trace(bg,pts,k?cyan:mint,k?.62:1.1,k?.061:.29);
    const [x,y]=pts[90];
    trace(bg,[[x-size*.29,y],[x,y+1],[x+size*.27,y]],cyan,k?1.3:2,k?.22:.6);
   }
   for(let j=0;j<48;j++){
    const f=j<23?.026+rand()*.205:j<44?.59+rand()*.328:.25+rand()*.32;
    const [x,y]=point(l,f,(rand()-.5)*size*3.55);
    const r=(.16+.19*rand())*size;
    cell(bg,rand()>.82?1:4,x,y,r,angle(l,f),.09+rand()*.15,1.15,0);
   }
  }
  for(let i=0;i<2350;i++)spot(bg,w*rand(),h*rand(),rand()**3*1.5+.2,rand()>.7?mint:blue,rand()*.45);
  fieldCells();paint();
 }
 // Smaller, more distant neurons have their own paths and intermittent
 // movement. Their processes and nuclei travel with the cell bodies.
 let distant=[];
 function fieldCells(){
  distant=[];
  const count=Math.min(165,Math.round(w*.16));
  for(let i=0;i<count;i++){
   const u=rand();
   distant.push({u,phase:rand()*tau,clock:rand(),life:13+rand()*22,
    end:.6+.29*rand(),r:size*(.17+rand()*.26),id:rand()<.68?2:0,
    alpha:.17+rand()*.42,drift:rand()*.8+.4,variant:i%3});
  }
 }
 function farLayer(){
  for(const c of distant){
   const p=(time/c.life+c.clock)%1,cycle=11*p,step=cycle%1;
   const rise=(Math.floor(cycle)+ease((step-.16)/.7))/11;
   const f=.025+(c.end-.025)*(.8*rise+.2*p);
   const dx=size*c.drift*sin(7*f+c.phase);
   const [x,y]=point(c,f,dx);
   const a=c.alpha*ease(p*12)*(1-ease((p-.87)*8));
   const theta=angle(c,f)+.22*cos(c.phase+f*7)+.16*sin(c.phase+p*17);
   const {r,id}=c;
   const v=r*sin(theta),u=r*cos(theta);
   trace(g,[[x-v*2,y+u*2],[x,y],[x+v*2,y-u*2],
    [x+v*4+r*.43*sin(c.phase+cycle),y-4*u]],colors[id],r*.23,a*.86);
   cell(g,id,x,y,r,theta,a,1.35+.19*sin(tau*step),c.variant);
  }
 }
 function process(pts,color,width,a){
  trace(g,pts,color,width*3,.12*a);trace(g,pts,color,width,.8*a);
  trace(g,pts,'#edffff',width*.32,.54*a);
 }
 // Reveal a fixed path from its origin. Each tip advances to the next
 // vertex without redrawing a shorter copy of the branch on each step.
 function grow(pts,t,color,width,alpha){
  if(t<=0||alpha<=0)return;
  if(t>=1){process(pts,color,width,alpha);return}
  const u=(pts.length-1)*t,i=Math.floor(u),s=u-i;
  const a=pts[i],b=pts[i+1];
  process([...pts.slice(0,i+1),[a[0]+s*(b[0]-a[0]),a[1]+s*(b[1]-a[1])]],color,width,alpha);
 }
 function twig(x,y,theta,len,phase,color,a,t){
  if(t<=0)return;
  const pts=[[x,y]];
  for(let j=0;j<8;j++){
   const ang=theta+.37*sin(phase+j*1.7);
   x+=len*sin(ang)/8;y-=len*cos(ang)/8;pts.push([x,y]);
  }
  grow(pts,t,color,size*.047,a);
  if(t>.5){
   const [u,v]=pts[4],turn=theta+(sin(phase)>0?.76:-.76);
   grow([[u,v],[u+len*.28*sin(turn),v-len*.28*cos(turn)],
    [u+len*.51*sin(turn+.13),v-len*.51*cos(turn+.13)]],(t-.5)*2,color,size*.032,a*.86);
  }
 }
 function lateral(c,f,p){
  const pass=c.side*(1-(c.end>.8?1.86*ease((f-.645)/.07):0));
  return pass*c.r*(1.01-.13*ease(p/.18));
 }
 function destination(l,c){
  return point(l,c.end,lateral(c,c.end,1));
 }
 // Offset birth dates continue across the loop. A settled cell leaves
 // a persistent arbor behind it as a new cohort migrates into the scene.
 const sinceStart=(l,c)=>(opening+l.clock-c.start+period)%period+time-opening;
 const arrival=c=>c.birth+.82*c.duration;
 function settled(l,c){
  return sinceStart(l,c)-arrival(c);
 }
 function connect(l,c,next,other){
  const u=settled(l,c),v=settled(next,other);
  if(u<-2.6||v<-2.6)return;
  const [x,y]=destination(l,c),[tx,ty]=destination(next,other);
  const phase=c.phase+other.phase;
  const pts=[];
  for(let j=0;j<=24;j++){
   const k=j/24,bend=sin(k*Math.PI);
   pts.push([x+(tx-x)*k+size*bend*.28*sin(phase+6*k),
    y+(ty-y)*k+size*bend*(1.06*sin(phase)+.38*sin(phase+7*k)+.12*cos(j*1.7))]);
  }
  const alpha=stage===2?.97:stage===1?.72:.29;
  const half=(node,t,path,dir)=>{
   const color=colors[node.id];
   grow(path,t,color,size*.078,alpha);
   if(t>.42){
    twig(...path[5],dir+phase*.12,size*1.44,phase,color,alpha,(t-.42)*1.73);
    twig(...path[9],dir+2.53,size*.96,phase+1,color,alpha,(t-.75)*4);
   }
  };
  // Adjacent arbors grow into contact. This diagram compresses development
  // and does not depict a measured synapse or an electrical signal.
  const ready=ease((Math.min(u,v)+2.6)/1.8);
  const a=clamp((u+1)/3.1)*ready,b=clamp((v+1)/3.1)*ready;
  half(c,a,pts.slice(0,13),.39);
  half(other,b,pts.slice(12).reverse(),3.55);
  if(a===1&&b===1){
   const [mx,my]=pts[12];
   halo(g,mx,my,size*.43,mint,alpha*.42);spot(g,mx,my,size*.091,'#d5fff4',alpha);
  }
 }
 function resting(l,c){
  const t=settled(l,c);
  if(t<=0)return;
  const [x,y]=destination(l,c);
  const alpha=(stage===2?.84:stage===1?.5:.25)*(c.sibling?.78:1);
  const retained=alpha*ease((sinceStart(l,c)-period+3.1)/3.1);
  if(retained>0){
   processes(l,c,c.end,lateral(c,c.end,1),1,retained);
   cell(g,c.id,x,y,c.r*.88,angle(l,c.end),retained,1,c.variant);
  }
  for(const sign of [-1,1]){
   twig(x,y,angle(l,c.end)+sign*2.26,c.r*2.35,c.phase+2*sign,colors[c.id],alpha,t/2.2);
  }
 }
 function network(){
  for(let i=0;i<lanes.length;i++){
   const l=lanes[i],next=lanes[i+1];
   l.cells.forEach((c,j)=>{
    resting(l,c);
    if(c.sister){
     resting(l,c.sister);
     connect(l,c,l,c.sister);
    }
    if(!next)return;
    connect(l,c,next,next.cells[j]);
    if(j<2&&(i+j)%2===0)connect(l,c,next,next.cells[j+1]);
   });
  }
 }
 // The ventricular (apical) surface is the curved f=0 boundary.
 // The same offset places the two daughter somata at the end of cleavage
 // and at the start of their migration, regardless of canvas dimensions.
 const daughterStart=c=>1.36*c.r/span;
 // An apical progenitor rounds up at the ventricular surface for division.
 // A single continuous membrane develops a cleavage furrow around two
 // separating nuclei, then gives way to two independently moving daughters.
 function division(l,c,age){
  const round=ease((age-.4)/.96);
  const separate=ease((age-1.62)/1.25),pinch=ease((age-2.14)/.91);
  const handoff=ease((age-2.96)/.46);
  const r=c.r,alpha=(stage===2?.5:1)*ease(age/.39);
  const col=amber;
  const radius=r*(1.32-.44*separate);
  const height=radius*(1.04+.39*(1-round));
  const clearance=(height+.07*r)/span;
  const f=clearance+(daughterStart(c)-clearance)*handoff+.046*(1-ease(age/1.36));
  const [x,y]=point(l,f);
  const dx=1.01*r*separate;
  const amp=(1-handoff)*alpha;
  g.save();g.translate(x,y);g.rotate(angle(l,f)*(1-round));
  halo(g,0,0,3*r,col,.32*amp);
  g.beginPath();
  for(let j=0;j<=100;j++){
   const q=j/100*tau,s=sin(q),z=cos(q);
   const halfWidth=radius+dx;
   const indent=1-.98*pinch*pow(1-z*z,5);
   const bulge=1+separate*.56*z*z;
   const px=halfWidth*z,py=height*s*indent*bulge;
   if(j)g.lineTo(px,py);else g.moveTo(px,py);
  }
  g.closePath();g.globalAlpha=amp;g.fillStyle='#4d321c';g.fill();
  const fill=g.createLinearGradient(0,-radius*1.2,0,radius*1.2);
  fill.addColorStop(0,'#fff1ae');fill.addColorStop(.48,'#db7723');fill.addColorStop(1,'#ffc466');
  g.fillStyle=fill;g.fill();g.strokeStyle='#ffe9ac';g.lineWidth=r*.105;g.stroke();g.clip();
  for(let i=0;i<62;i++)spot(g,2*r*sin(i*71.5),r*1.25*cos(i*3.11),r*(.018+.035*cos(i)**2),'#fff9d3',amp*.61);
  function core(cx,scale,opacity){
   const d=r*scale;g.globalAlpha=amp*opacity;
   g.drawImage(nuclei[c.variant],cx-d*2.24,-3*d,4.48*d,6*d);
  }
  const dual=ease((age-1.73)/.43);
  core(0,1.23,1-dual);
  for(const sign of [-1,1])core(sign*dx,.86,dual);
  g.restore();
  if(handoff>0)for(const sign of [-1,1]){
   const [cx,cy]=point(l,f,sign*1.01*r);
   cell(g,5,cx,cy,r,angle(l,f),alpha*handoff,.88,c.variant);
  }
 }
 function processes(l,c,f,off,p,alpha){
  const {r,phase}=c,color=colors[c.id];
  const length=Math.min(.943-c.end,3.62*r/span);
  const head=length*(.67+.33*ease(p/.8));
  const tail=r/span*(1.75+1.58*ease(p/.9));
  const sprout=ease(p/.22);
  for(const reach of [head,-tail]){
   const pts=[];
   for(let j=0;j<=18;j++){
    const s=j/18;
    pts.push(point(l,f+reach*s,off*(1-.78*s)+sin(s*5+phase)*r*.19*s));
   }
   const width=r*(reach>0?.122:.075);
   for(let j=0;j<3;j++)grow(pts.slice(j*6,j*6+7),sprout*3-j,color,width*[2.35,1.22,.68][j],alpha*.95);
   if(reach>0&&p>.21){
    const theta=angle(l,f+head);
    for(const sign of [-1,1]){
     const len=Math.min(r*1.67,(.998-c.end-length)*span);
     twig(...pts[18],theta+.65*sign,len,phase+sign,color,alpha,(p-.21)/.73);
    }
   }
  }
 }
 function neuron(l,c,age){
  const {id,end,r,phase,duration}=c;
  const divisionCell=l.divide;
  const split=divisionCell?1:ease(age/.94);
  const p=clamp((age-c.birth)/(.82*duration));
  const start=divisionCell?daughterStart(c):.202;
  const steps=c.sibling?7:6;
  const cycle=p*steps,step=cycle%1,base=Math.floor(cycle),stride=(end-start)/steps;
  const rest=.19+.12*sin(phase+base*2.7);
  const advance=.08*step+.92*ease((step-rest)/(.94-rest));
  const f=(divisionCell?start:.061+.077*split+.064*ease((age-.83)/(c.birth-.83)))+(base+advance)*stride;
  const mature=ease((age-arrival(c))/1.85);
  const off=lateral(c,f,p)*split;
  const [x,y]=point(l,f,off),rot=angle(l,f);
  const active=stage===0?1-ease((f-.22)/.21):stage===1?1-.47*mature:ease((f-.44)/.2);
  const a=split*(1-ease((age-period+3.1)/3.1))*(.29+.71*active);
  if(a<=0)return;
  processes(l,c,f,off,p,a);
  const travel=ease(p/.15)*(1-mature);
  const stretch=(divisionCell?.88+.12*ease(p/.1):1)+travel*(.43+.11*sin(step*tau));
  const shift=.045+travel*(step-advance)*.49;
  const gold=divisionCell?1-ease((p-.035)/.22):0;
  if(gold)cell(g,5,x,y,r,rot,a*gold,stretch,c.variant,shift);
  cell(g,id,x,y,r*(1-.12*mature),rot+.12*travel*cos(phase+f*10),a*(1-gold),stretch,c.variant,shift);
 }
 function paint(){
  g.clearRect(0,0,w,h);g.drawImage(surface,0,0,w,h);
  farLayer();network();
  const dividing=[];
  for(const l of lanes){
   const ages=l.cells.map(c=>(time+l.clock-c.start+period)%period);
   if(!l.divide){
    const [x,y]=point(l,.055);
    cell(g,1,x,y,l.r*.76,angle(l,0),stage===0?.87:.41,1.1);
   }
   l.cells.forEach((c,j)=>{
    const age=ages[j];
    if(l.divide&&age<c.birth)dividing.push([l,c,age]);
    else{
     neuron(l,c,age);
     if(l.divide)neuron(l,c.sister,age);
    }
   });
  }
  for(const args of dividing)division(...args);
  g.globalAlpha=1;
 }
 function loop(now){
  if(!last||now-last>=30){
   time+=last?Math.min((now-last)/1000,.125):0;last=now;
   paint();
  }
  frame=requestAnimationFrame(loop);
 }
 function sync(){
  cancelAnimationFrame(frame);last=0;
  pause.classList.toggle('still',paused);pause.title=(paused?'Play':'Pause')+' background motion';pause.setAttribute('aria-label',pause.title);
  if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(loop);
 }
 function select(i){
  stage=i;
  choices.forEach((choice,k)=>{choice.setAttribute('aria-pressed',k===stage)});
  document.querySelector('#caption').textContent=captions[i];
 }
 choices.forEach((b,i)=>b.addEventListener('click',()=>{
  select(i);paint();
 }));
 pause.hidden=false;pause.onclick=()=>{paused=!paused;sync()};
 reduce.addEventListener('change',()=>{paused=reduce.matches;sync()});
 document.addEventListener('visibilitychange',sync);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(hero);
 let timer;
 new ResizeObserver(()=>{clearTimeout(timer);timer=setTimeout(fixed,120)}).observe(field);
 fixed();sync();
})();
