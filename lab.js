(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const element=(tag,value,classes='')=>{const n=document.createElement(tag);n.textContent=value;n.className=classes;return n};
const link=(label,url)=>{const a=element('a',label);a.href=url;return a};
if(matchMedia('(max-width: 480px)').matches)$('#query').placeholder='Search papers…';
const menu=$('.menu');
function nav(open){menu.setAttribute('aria-expanded',open);$('#nav').classList.toggle('open',open);menu.textContent=open?'Close':'Menu'}
menu.onclick=()=>nav(menu.getAttribute('aria-expanded')!=='true');
$('#nav').onclick=()=>nav(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){nav(false);menu.focus()}});
const themes=[
 ['How does a stem cell choose its fate?', 'The cerebral cortex has six layers, each with a distinctive mix of neurons. We study how a progenitor cell decides when to divide and which kind of neuron to become.', 'research-microscopy','A fluorescence micrograph showing red branching processes and blue and green labeling','Mao et al., Cell (2009)','10.1016/j.cell.2008.12.044'],
 ['How do early changes affect adult behavior?', 'Mouse models let us follow brain development over time. We also study cells derived from patients to understand how genetic changes can affect developing neurons.','research-mouse-model','Two chimeric mice','McSweeney et al., Translational Psychiatry (2020)','10.1038/s41398-020-01065-0'],
 ['What tells a progenitor when to divide?', 'Wnt signals help regulate the growth of neural progenitors. We study how DISC1 and other genes linked to schizophrenia influence these signals and the development of neural circuits.','research-wnt','Comparison of Wnt signaling with and without a Wnt signal','Dong et al., Human Molecular Genetics (2016)','10.1093/hmg/ddw131'],
 ['How does RNA regulation shape the brain?', 'RBM8A helps regulate RNA after splicing. We study its role in neurons and astrocytes, and how changes in RBM8A contribute to thrombocytopenia–absent radius (TAR) syndrome.','research-rbm8a-heatmaps','Gene expression heatmaps from the lab’s RBM8A studies','Zou et al., Neural Development (2015)','10.1186/s13064-015-0045-7'],
 ['Can we target one role of a protein?', 'GSK3 helps control neural stem cell growth and many other processes. We ask whether it is possible to influence the signals involved in brain development while preserving its other functions.','progenitor-microscopy','Fluorescent labeling of neural progenitor cells','Singh et al., Neuron (2011)','10.1016/j.neuron.2011.09.030']
];
function showTheme(n){
 $$('.topics button').forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
 const [q,p,image,alt,label,doi]=themes[n],img=$('#topic img');
 img.src='assets/'+image+'.webp';img.alt=alt;img.style.objectFit=[2,3].includes(n)?'contain':'cover';
 $('#topic h3').textContent=q;$('#topic p').textContent=p;$('#topic a').href='https://doi.org/'+doi;$('#topic a').textContent=label+' →';
}
$$('.topics button').forEach((b,i)=>b.onclick=()=>showTheme(i));showTheme(0);
const covers=$('#coverDialog');
$('#covers').onclick=e=>{if(covers.showModal){e.preventDefault();covers.showModal()}};
$('#coverDialog button').onclick=()=>covers.close();
covers.onclick=e=>{if(e.target===covers)covers.close()};
const query=$('#query'),year=$('#year'),sort=$('#sort'),chips=$$('.chips button'),pageSize=6;
let scholar=window.SCHOLAR, extras=[],all=[],page=0,chip='';
const norm=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/β/g,'beta').replace(/α/g,'alpha').replace(/[^a-z0-9]/g,'');
const key=p=>norm(p.title);
const format=n=>n.toLocaleString('en-US');
// Keep the real text in the link throughout. Only the decorative faces change.
const metrics=['count','citations','h'].map(name=>$('#'+name));
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)');
function flipMetrics(){
 if(lessMotion.matches||!window.IntersectionObserver)return;
 const states=metrics.map(node=>{
  const drum=element('span','','drum');
  drum.setAttribute('aria-hidden','true');
  drum.dataset.next='0';
  node.append(drum);
  node.classList.add('flipping');
  return {node,drum};
 });
 let frame;
 function finish(){
  cancelAnimationFrame(frame);
  for(const {node,drum} of states){
   node.classList.remove('flipping');
   drum.remove();
  }
  observer.disconnect();
  lessMotion.removeEventListener('change',finish);
 }
 function roll(start,now){
  let running=false;
  states.forEach(({node,drum},i)=>{
   const t=(now-start-100-i*85)/1450;
   if(t>=1){node.classList.remove('flipping');return}
   running=true;
   if(t<=0)return;
   // Short flips at first, then a longer landing on the final number.
   const steps=13,turn=(1-Math.pow(1-t,1.35))*steps;
   const step=Math.floor(turn);
   const goal=scholar[node.id];
   const value=k=>format(Math.floor(goal*(1-(1-k/steps)**2)));
   drum.dataset.prev=value(step);
   drum.dataset.next=value(step+1);
   const phase=Math.min(1,(turn-step)*1.4);
   drum.style.setProperty('--angle',phase*90+'deg');
   drum.style.setProperty('--phase',phase);
  });
  if(running)frame=requestAnimationFrame(now=>roll(start,now));
  else finish();
 }
 const observer=new IntersectionObserver(([entry])=>{
  if(entry.intersectionRatio<.55)return;
  observer.disconnect();
  frame=requestAnimationFrame(start=>roll(start,start));
 },{threshold:.55});
 observer.observe(metrics[1]);
 lessMotion.addEventListener('change',finish);
}
function refresh(){
 for(const node of metrics)node.firstChild.nodeValue=format(scholar[node.id]);
 const when=new Date(scholar.checked);
 const checked=$('#checked');
 const date=when.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'America/New_York'});
 checked.textContent=(hosted?'Verified ':'Snapshot · ')+date;
 checked.title=when.toLocaleString('en-US',{timeZone:'America/New_York',timeZoneName:'short'});
 $('#cadence').hidden=!hosted;
 if(hosted)$('#cadence').textContent=Date.now()-when.getTime()>36*3600000?'Last saved figures · retry daily':'Auto-update daily · 7 AM ET';
 if(scholar.papersChecked){
   const listDate=new Date(scholar.papersChecked).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'America/New_York'});
   checked.textContent='Metrics · '+date;
   checked.title+=' · Publication list verified '+listDate;
   $('#list-date').textContent='Publication list verified '+listDate+'. ';
 }else $('#list-date').textContent='';
 const byId=new Map(window.LAB_PAPERS.map(p=>[p.id,p]));
 const byTitle=new Map([...window.LAB_PAPERS,...extras].map(p=>[key(p),p]));
 all=scholar.papers.map(p=>{
  const curated=byId.get(p.id)||byTitle.get(key(p));
  return {...p,authors:curated?.authors||p.authors,doi:curated?.doi,pmid:curated?.pmid,keywords:curated?.journal||''};
 });
 const ids=new Set(all.map(p=>p.id)),titles=new Set(all.map(key));
 for(const p of [...extras,...window.LAB_PAPERS])if(!ids.has(p.id)&&!titles.has(key(p))){all.push(p);titles.add(key(p))}
 for(const p of all)p.search=norm([p.title,p.authors,p.year,p.journal,p.keywords,p.doi,p.pmid].join(' '));
 const previous=year.value;
 year.replaceChildren(new Option('All years',''));
 for(const y of [...new Set(all.map(p=>p.year).filter(Boolean))].sort().reverse())year.add(new Option(y,y));
 if([...year.options].some(o=>o.value===previous))year.value=previous;
 render();
}
function record(p){
 const li=element('li',''),ref=element('div','','ref');
 ref.append(element('span',(p.year||'Undated')+' · '+(p.journal||'Google Scholar')));
 if(p.cited!=null)ref.append(element('span',format(p.cited)+(p.cited===1?' citation':' citations')));
 const sc=p.id?'https://scholar.google.com/citations?view_op=view_citation&user=RPRd0S4AAAAJ&citation_for_view='+encodeURIComponent(p.id):'';
 const doi=p.doi?'https://doi.org/'+p.doi:'';
 const title=element('h3','');title.append(link(p.title,doi||sc));
 const urls=element('div','','links');
 if(doi)urls.append(link('DOI →',doi));
 if(p.pmid||p.doi&&!/biorxiv/i.test(p.journal))urls.append(link(p.pmid?'PubMed →':'Find in PubMed →',p.pmid?'https://pubmed.ncbi.nlm.nih.gov/'+p.pmid+'/':'https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent(p.doi)));
 if(sc)urls.append(link('Scholar →',sc));
 li.append(ref,title,element('p',p.authors),urls);return li;
}
function render(){
 const words=query.value.trim().split(/\s+/).concat(chip).map(norm).filter(Boolean);
 const result=all.filter(p=>(!year.value||year.value===p.year)&&words.every(word=>p.search.includes(word)));
 result.sort((a,b)=>sort.value==='cited'?(b.cited??-1)-(a.cited??-1)||b.year-a.year:sort.value==='old'?(+a.year||9999)-(+b.year||9999):b.year-a.year);
 const pages=Math.ceil(result.length/pageSize);
 page=Math.min(page,Math.max(0,pages-1));
 $('#result').textContent=result.length===0?'No matching publications':result.length+' publication'+(result.length===1?'':'s');
 $('#papers').replaceChildren(...result.slice(page*pageSize,(page+1)*pageSize).map(record));
 $('.paging').hidden=pages<2;$('.paging span').textContent='Page '+(page+1)+' of '+pages;
 $('#prev').disabled=!page;$('#next').disabled=page+1>=pages;
}
function filter(){page=0;render()}
function choose(i){chips.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));chip=i?chips[i].textContent:'';filter()}
chips.forEach((b,i)=>b.onclick=()=>choose(i));
query.oninput=filter;sort.onchange=year.onchange=filter;
$('.clear').onclick=()=>{query.value=year.value='';sort.value='new';choose(0);query.focus()};
for(const [id,step] of [['prev',-1],['next',1]])$('#'+id).onclick=()=>{page+=step;render();$('.filters').scrollIntoView({block:'center'})};
const hosted=false;
refresh();flipMetrics();
})();
