 'use strict';
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover: hover) and (pointer: fine)');
let calm=reduced.matches;
try{calm ||= localStorage.getItem('rael-calm')==='true';}catch{}
const toggle=document.querySelector('#motion-toggle');
const guide=document.querySelector('#scientist-guide');
const main=document.querySelector('main');
const sections=[...document.querySelectorAll('main>section')];
const speech=guide.querySelector('.traveller-speech');
const speechText=guide.querySelector('#traveller-comment');
const portraitHead=document.querySelector('.portrait-head');
const leftLeg=guide.querySelector('.leg-left');
const rightLeg=guide.querySelector('.leg-right');
const bodyPart=guide.querySelector('.body-part');
let scrollFrame=0,stopFrame=0,lastScroll=scrollY;

function syncMotion(){
  root.classList.toggle('calm',calm);root.classList.toggle('js-motion',!calm);
  toggle.setAttribute('aria-pressed',String(calm));
  toggle.title=calm?'Ativar animações':'Reduzir animações';
  toggle.querySelector('.motion-label').textContent=calm?'Ativar animações':'Modo tranquilo';
  if(calm){document.body.classList.remove('slime-on');document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));}
  updateTraveller();
}
const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));

// A single character travels in document space. No fixed overlay, rail or new column.
// Crossings use existing section padding; the long vertical legs use outer whitespace.
// Scroll position alone controls both travel and foot pose, so stopping freezes both.
function updateTraveller(){
  const heroChapter=document.querySelector('#inicio');
  guide.hidden=scrollY<heroChapter.offsetTop+heroChapter.offsetHeight-innerHeight*.45;
  const mobile=innerWidth<=760,w=mobile?27:72,h=mobile?36:96;
  const pageWidth=main.clientWidth,sectionWidth=Math.min(pageWidth,1440);
  const outer=(pageWidth-sectionWidth)/2;
  const left=mobile?0:outer+12,right=mobile?pageWidth-w:pageWidth-outer-w-12;
  const progress=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
  const baseY=90+progress*Math.max(0,main.offsetHeight-h-180)+Math.sin(progress*Math.PI*2)*Math.min(innerHeight*.08,65);
  let index=0;sections.forEach((s,i)=>{if(s.offsetTop<=baseY)index=i;});
  let x=index%2===0?left:right,y=baseY,commentSection=sections[index],speaking=false;
  const band=mobile?125:160;
  for(let i=1;i<sections.length;i++){
    const boundary=sections[i].offsetTop;
    if(baseY<boundary-band||baseY>boundary+band)continue;
    const p=clamp((baseY-(boundary-band))/(band*2));
    const before=(i-1)%2===0?left:right,after=i%2===0?left:right;
    const crossY=boundary-h*.7;
    if(p<.25){x=before;y=(boundary-band)+(crossY-(boundary-band))*(p/.25);}
    else if(p>.75){x=after;y=crossY+(boundary+band-crossY)*((p-.75)/.25);}
    else {const t=(p-.25)/.5;x=before+(after-before)*(t*t*(3-2*t));y=crossY;}
    speaking=p>.3&&p<.7;commentSection=sections[i];break;
  }
  guide.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
  guide.classList.toggle('speaking',speaking&&!calm);
  speechText.textContent=commentSection.dataset.comment;
  const bubbleWidth=Math.min(255,mobile?235:255);
  speech.style.left=`${clamp(x+w/2-bubbleWidth/2,12,pageWidth-bubbleWidth-12)-x}px`;
  const phase=calm?0:Math.sin(scrollY*.055)*11;
  leftLeg.style.transform=`rotate(${phase}deg)`;rightLeg.style.transform=`rotate(${-phase}deg)`;
  bodyPart.style.transform=`translateY(${calm?0:Math.abs(Math.sin(scrollY*.055))*-2}px)`;
}
function updatePortrait(){
  const rect=document.querySelector('#sobre').getBoundingClientRect();
  const progress=clamp((innerHeight*.8-rect.top)/(innerHeight*.95));
  const scale=calm?1:1+Math.sin(progress*Math.PI)*(innerWidth<=760?.25:.38);
  portraitHead.style.transform=`translateX(-50%) scale(${scale.toFixed(4)})`;
}

// Parallax and narrative state derive directly from native scroll coordinates.
// No smooth-scroll proxy, inertial chase or autonomous scene animations.
function updateScrollStory(){
  const mobile=innerWidth<=760;
  const atmosphere=document.querySelector('.scroll-atmosphere');
  const hero=document.querySelector('#inicio'),hr=hero.getBoundingClientRect();
  const heroProgress=mobile?clamp(-hr.top/Math.max(hr.height,1)):clamp(-hr.top/Math.max(hero.offsetHeight-innerHeight,1));
  const depth=calm?0:1;
  atmosphere.querySelector('.atmo-far').style.transform=`translate3d(0,${-scrollY*.022*depth}px,0)`;
  atmosphere.querySelector('.atmo-mid').style.transform=`translate3d(0,${-scrollY*.065*depth}px,0) rotate(${scrollY*.002*depth}deg)`;
  atmosphere.querySelector('.atmo-near').style.transform=`translate3d(${-heroProgress*35*depth}px,${-scrollY*.012*depth}px,0)`;
  const copy=hero.querySelector('.hero-copy'),figure=hero.querySelector('.hero-character'),grid=hero.querySelector('.lab-grid');
  copy.style.transform=`translate3d(0,${-heroProgress*(mobile?18:90)*depth}px,0)`;
  copy.style.opacity=String(1-heroProgress*(mobile?.08:.25)*depth);
  figure.style.transform=`translate3d(${heroProgress*(mobile?12:42)*depth}px,${-heroProgress*(mobile?25:90)*depth}px,0) scale(${1+heroProgress*.2*depth})`;
  grid.style.transform=`translate3d(0,${heroProgress*95*depth}px,0) scale(${1+heroProgress*.1*depth})`;
  hero.querySelector('.orbit-one').style.transform=`translate(-50%,-50%) rotate(${heroProgress*65*depth}deg) scale(${1+heroProgress*.22*depth})`;
  hero.querySelector('.orbit-two').style.transform=`translate(-50%,-50%) rotateX(58deg) rotateZ(${-24-heroProgress*35*depth}deg)`;
  hero.querySelector('.label-python').style.transform=`translate3d(${-heroProgress*30*depth}px,${heroProgress*35*depth}px,0) rotate(-7deg)`;
  hero.querySelector('.label-ai').style.transform=`translate3d(${heroProgress*25*depth}px,${-heroProgress*50*depth}px,0) rotate(8deg)`;
  const heroLines=['Primeiro, entender a pergunta.','Depois, recuperar o contexto certo.','Por fim, construir uma aplicação verificável.'];
  document.querySelector('#hero-story-line').textContent=heroLines[Math.min(2,Math.floor(heroProgress*3))];
  const names={inicio:'CONTEXTO',sobre:'CURIOSIDADE',projetos:'APLICAÇÕES',engenharia:'RACIOCÍNIO',jornada:'EVOLUÇÃO',contato:'PRÓXIMO'};
  let active='inicio';
  sections.forEach(section=>{
    const r=section.getBoundingClientRect();
    if(r.top<innerHeight*.55)active=section.id;
    const offset=clamp((innerHeight*.5-r.top)/innerHeight,-1.5,1.5)*depth;
    const backdrop=section.querySelector('.chapter-backdrop');
    if(backdrop)backdrop.style.transform=`translate3d(${offset*(mobile?8:24)}px,${offset*(mobile?22:65)}px,0)`;
    const heading=section.querySelector('.section-heading');
    if(heading)heading.style.transform=`translate3d(0,${-offset*(mobile?8:22)}px,0)`;
  });
  atmosphere.querySelector('.ambient-word').textContent=names[active];
  const aboutRect=document.querySelector('#sobre').getBoundingClientRect();
  const ap=clamp((innerHeight*.6-aboutRect.top)/Math.max(aboutRect.height,1),0,1)*depth;
  document.querySelector('.portrait-grid').style.transform=`translate3d(0,${ap*40}px,0)`;
  document.querySelector('.about-copy').style.transform=`translate3d(0,${-ap*(mobile?10:35)}px,0)`;
  document.querySelectorAll('.project-card').forEach((card,i)=>{
    const r=card.getBoundingClientRect();
    const amount=clamp((innerHeight*.55-r.top)/innerHeight,-.5,1)*depth;
    card.style.transform=`translate3d(0,${amount*(mobile?12:(i===0?-36:36))}px,0)`;
    const illustration=card.querySelector('.rag-demo,.hub-demo');
    illustration.style.transform=`translate3d(0,${-amount*(mobile?8:20)}px,0)`;
  });
  const steps=[...document.querySelectorAll('.story-step')];
  const trigger=mobile?innerHeight*.75:innerHeight*.5;
  let current=0,best=Infinity;
  steps.forEach((step,i)=>{
    const r=step.getBoundingClientRect();
    const heading=step.querySelector('h3').getBoundingClientRect();
    const paragraph=step.querySelector('p:last-child').getBoundingClientRect();
    const center=mobile?(heading.top+paragraph.bottom)*.5:r.top+r.height*.5;
    const distance=Math.abs(center-trigger);
    if(distance<best){best=distance;current=i;}
    const opacity=calm?1:clamp(1-distance/innerHeight,.35,1);
    step.style.opacity=String(opacity);
  });
  const phases=[
    ['Recuperar contexto','RAG','Recuperar informações relevantes antes de gerar uma resposta.'],
    ['Controlar o raciocínio','LANGGRAPH','Representar estado, decisões e ferramentas em um fluxo explícito.'],
    ['Verificar a qualidade','AVALIAÇÃO','Definir critérios e observar quando a base não sustenta uma resposta.'],
    ['Entender a execução','TRACES','Investigar o caminho percorrido, chamadas, falhas e consumo de recursos.']
  ];
  const phase=phases[current];
  document.querySelector('#concept-phase-name').textContent=phase[0];document.querySelector('#concept-phase-tag').textContent=phase[1];document.querySelector('#concept-description').textContent=phase[2];
  steps.forEach((step,i)=>step.classList.toggle('is-current',i===current));
  document.querySelectorAll('[data-concept]').forEach(node=>node.classList.toggle('focused',Number(node.dataset.concept)===current));
  const story=document.querySelector('.engineering-story'),sr=story.getBoundingClientRect();
  const sp=clamp((innerHeight*.35-sr.top)/Math.max(story.offsetHeight-innerHeight*.4,1));
  document.querySelector('.concept-progress i').style.transform=`scaleX(${calm?1:Math.max(.03,sp)})`;
  document.querySelector('.signal-path').style.strokeDashoffset=String(-sp*1100*depth);
  document.querySelectorAll('.timeline article').forEach((article,i)=>{
    const r=article.getBoundingClientRect();const p=clamp((innerHeight*.65-r.top)/innerHeight,-.4,.6)*depth;
    article.style.transform=`translate3d(0,${-p*(mobile?12:25)*(i+1)}px,0)`;
  });
  const cr=document.querySelector('#contato').getBoundingClientRect();
  const cp=clamp((innerHeight-cr.top)/innerHeight)*depth;
  document.querySelector('.contact-decoration').style.transform=`translate3d(0,${-cp*40}px,0)`;
}
function scrollUpdate(){
  scrollFrame=0;const moved=scrollY!==lastScroll;
  updateTraveller();updatePortrait();updateScrollStory();guide.classList.toggle('walking',moved&&!calm);
  lastScroll=scrollY;
  cancelAnimationFrame(stopFrame);
  stopFrame=requestAnimationFrame(()=>{if(scrollY===lastScroll)guide.classList.remove('walking');});
  const probe=scrollY+innerHeight*.4;
  let active='inicio';document.querySelectorAll('main>section').forEach(s=>{if(s.offsetTop<=probe)active=s.id;});
  document.querySelectorAll('.header nav a').forEach(a=>a.classList.toggle('nav-active',a.hash==='#'+active));
}
function requestScrollUpdate(){if(!scrollFrame)scrollFrame=requestAnimationFrame(scrollUpdate);}
window.addEventListener('scroll',requestScrollUpdate,{passive:true});
window.addEventListener('resize',requestScrollUpdate);
window.addEventListener('load',requestScrollUpdate);
document.fonts.ready.then(requestScrollUpdate);
syncMotion();
toggle.addEventListener('click',()=>{calm=!calm;try{localStorage.setItem('rael-calm',String(calm));}catch{}syncMotion();updatePortrait();updateScrollStory();});
reduced.addEventListener('change',e=>{calm=e.matches;syncMotion();updatePortrait();updateScrollStory();});
document.querySelector('#guide-character').addEventListener('click',()=>{
  guide.classList.toggle('speaking');
});
const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target);}
}),{threshold:.08});
document.querySelectorAll('.reveal').forEach(el=>revealObserver.observe(el));

// Purple slime pointer, only on devices with a fine pointer.
const slime=document.querySelector('.slime-main');
const trails=[...document.querySelectorAll('.slime-trail i')];
let pointerX=-100,pointerY=-100,slimeX=-100,slimeY=-100,pointerInside=false;
const trailPositions=trails.map(()=>({x:-100,y:-100}));
window.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||!fine.matches||calm)return;
  pointerX=e.clientX;pointerY=e.clientY;pointerInside=true;document.body.classList.add('slime-on');
},{passive:true});
document.addEventListener('pointerleave',()=>{pointerInside=false;document.body.classList.remove('slime-on');});
document.addEventListener('pointerdown',()=>slime.style.opacity='.8');
document.addEventListener('pointerup',()=>slime.style.opacity='1');
let lastFrame=performance.now();
function frame(now){
  const dt=Math.min((now-lastFrame)/16.67,2);lastFrame=now;
  if(!document.hidden&&!calm&&pointerInside&&fine.matches){
    const dx=pointerX-slimeX,dy=pointerY-slimeY;
    slimeX+=dx*Math.min(.35*dt,1);slimeY+=dy*Math.min(.35*dt,1);
    const speed=Math.min(Math.hypot(dx,dy)/70,.45),angle=Math.atan2(dy,dx)*180/Math.PI;
    slime.style.transform=`translate3d(${slimeX-14}px,${slimeY-15}px,0) rotate(${angle}deg) scale(${1+speed},${1-speed*.5}) rotate(${-angle}deg)`;
    let prev={x:slimeX,y:slimeY};
    trailPositions.forEach((p,i)=>{p.x+=(prev.x-p.x)*Math.min(.3*dt,1);p.y+=(prev.y-p.y)*Math.min(.3*dt,1);trails[i].style.transform=`translate3d(${p.x-10}px,${p.y-10}px,0) scale(${1-i*.13})`;prev=p;});
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A deterministic, explicitly labelled local demonstration, not a hosted LLM/agent.
const question=document.querySelector('#rag-question'),run=document.querySelector('#rag-run');
const trace=document.querySelector('#trace-log'),answer=document.querySelector('#rag-answer');
const source=document.querySelector('#rag-source'),result=document.querySelector('.rag-result');
const evaluation=document.querySelector('#rag-evaluation');
let runId=0;
function traceStep(name,text,start){
  const li=document.createElement('li'),mark=document.createElement('span'),content=document.createElement('span'),time=document.createElement('small');
  mark.className='trace-mark';mark.textContent='✓';content.textContent=text;time.textContent=`+${Math.round(performance.now()-start)}ms`;
  li.append(mark,content,time);trace.append(li);
  document.querySelectorAll('[data-node]').forEach(n=>{if(n.classList.contains('active'))n.classList.replace('active','done');});
  document.querySelector(`[data-node="${name}"]`).classList.add('active');
}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,calm?0:ms));
run.addEventListener('click',async()=>{
  run.disabled=true;question.disabled=true;runId++;
  const supported=question.value==='supported',start=performance.now();
  trace.replaceChildren();source.hidden=true;result.classList.remove('no-context');
  answer.textContent='Acompanhando o fluxo da pergunta.';
  document.querySelector('#rag-result-label').textContent='EXECUTANDO';
  evaluation.textContent=`Execução local ${String(runId).padStart(2,'0')}.`;
  document.querySelectorAll('[data-node]').forEach(n=>n.classList.remove('active','done'));
  traceStep('retrieve','retrieve_context: buscando na base demonstrativa',start);
  await pause(350);
  traceStep('validate',supported?'check_context: descrição do projeto encontrada':'check_context: nenhuma informação sobre SLA',start);
  await pause(350);
  traceStep('answer',supported?'answer_with_source: responder com referência':'no_context: reconhecer informação ausente',start);
  await pause(250);
  answer.textContent=supported?'O Capivarinha utiliza Python, Flask, LangChain, ChromaDB e Gemini. A recuperação de trechos de PDFs fornece contexto para as respostas.':'Não há informação suficiente na base para afirmar um SLA de produção do Capivarinha.';
  source.textContent=supported?'Referência: descrição e código público do Capivarinha.':'Nenhuma referência encontrada para esta pergunta.';
  source.hidden=false;result.classList.toggle('no-context',!supported);
  document.querySelector('#rag-result-label').textContent=supported?'RESPOSTA COM CONTEXTO':'LIMITE RECONHECIDO';
  evaluation.textContent=supported?'Verificação: resposta apoiada na base demonstrativa.':'Verificação: não atribuir ao projeto um compromisso não documentado.';
  document.querySelectorAll('[data-node]').forEach(n=>{if(n.classList.contains('active'))n.classList.replace('active','done');});
  run.disabled=false;question.disabled=false;run.firstChild.textContent='Executar novamente ';
  requestScrollUpdate();
});

const projects={
  capivarinha:{type:'INTELIGÊNCIA ARTIFICIAL · PROJETO PESSOAL',name:'Capivarinha',intro:'Um assistente de perguntas e respostas que utiliza documentos PDF como contexto para um modelo de linguagem.',points:['A base reúne roteiros de viagem em São Paulo.','Os PDFs são carregados e divididos em chunks.','Embeddings e ChromaDB permitem recuperar trechos relevantes.','O Gemini recebe esse contexto para formular a resposta.','A aplicação web utiliza Flask.'],tags:['Python','Flask','LangChain','ChromaDB','Gemini'],links:[['Ver repositório','https://github.com/R4elDev/RAGPDF']]},
  infohub:{type:'DESENVOLVIMENTO WEB + IA · TCC EM EQUIPE',name:'InfoHub',intro:'Plataforma de descoberta de promoções desenvolvida como trabalho de conclusão de curso em equipe no SENAI Jandira.',points:['O projeto conecta interface web, API e banco de dados.','A proposta é ajudar usuários a descobrir produtos e estabelecimentos com recursos de IA.','O front-end utiliza React e TypeScript.','O back-end utiliza Node.js, Express, Prisma e MySQL.','Os repositórios permitem explorar a estrutura e a documentação do projeto.'],tags:['React','TypeScript','Node.js','Express','Prisma','MySQL'],links:[['Ver interface web','https://github.com/R4elDev/FRONT-INFOHUB'],['Ver API e documentação','https://github.com/R4elDev/INFOHUB---BACKEND']]}
};
const dialog=document.querySelector('#project-dialog');let dialogTrigger;
document.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',()=>{
  const p=projects[button.dataset.project];dialogTrigger=button;
  document.querySelector('#dialog-type').textContent=p.type;
  document.querySelector('#dialog-title').textContent=p.name;
  document.querySelector('#dialog-intro').textContent=p.intro;
  document.querySelector('#dialog-points').replaceChildren(...p.points.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
  document.querySelector('#dialog-tags').replaceChildren(...p.tags.map(text=>{const span=document.createElement('span');span.textContent=text;return span;}));
  document.querySelector('#dialog-links').replaceChildren(...p.links.map(([text,url])=>{const a=document.createElement('a');a.textContent=text;a.href=url;a.target='_blank';a.rel='noreferrer';return a;}));
  dialog.setAttribute('aria-labelledby','dialog-title');dialog.showModal();document.body.style.overflow='hidden';
  document.body.classList.remove('slime-on');pointerInside=false;
}));
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.body.style.overflow='';dialogTrigger?.focus();});

requestScrollUpdate();
