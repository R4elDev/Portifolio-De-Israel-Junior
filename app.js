'use strict';
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover: hover) and (pointer: fine)');
let calm=reduced.matches;
let language='pt';
try{language=localStorage.getItem('rael-language')==='en'?'en':'pt';}catch{}
const t=text=>language==='en'?(english[text]??text):text;
const languageButton=document.querySelector('#language-toggle');
const heroTitle=document.querySelector('h1'),heroTitlePT=heroTitle.innerHTML;
const copyNodes=[];
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
while(walker.nextNode()){
  const node=walker.currentNode;
  if(!node.parentElement.closest('script,style,h1')&&node.textContent.trim())copyNodes.push([node,node.textContent]);
}
const copyAttributes=[];
document.querySelectorAll('[aria-label],[aria-roledescription],[alt],[title]').forEach(el=>{
  ['aria-label','aria-roledescription','alt','title'].forEach(attr=>{if(el.hasAttribute(attr))copyAttributes.push([el,attr,el.getAttribute(attr)]);});
});
function applyLanguage(){
  root.lang=language==='en'?'en':'pt-BR';
  copyNodes.forEach(([node,original])=>{if(node.isConnected)node.textContent=original.replace(original.trim(),t(original.trim()));});
  copyAttributes.forEach(([el,attr,original])=>el.setAttribute(attr,t(original)));
  heroTitle.innerHTML=language==='en'?'AI<br/>Engineering<span class="violet">,</span><br/><span class="red italic">in practice.</span>':heroTitlePT;
  document.title=t('Israel Junior | Engenharia de IA');
  document.querySelector('meta[name="description"]').content=language==='en'?'Israel Junior: AI Engineering, Python, RAG, LangChain and agents. Explore my projects, background and development approach.':'Israel Junior: foco em Engenharia de IA, Python, RAG, LangChain e agentes. Conheça meus projetos, minha trajetória e minha abordagem de desenvolvimento.';
  languageButton.textContent=language==='en'?'PT':'EN';
  const label=language==='en'?'Switch to Portuguese':'Mudar para inglês';
  languageButton.setAttribute('aria-label',label);languageButton.title=label;
  updateConcept();resetDemo();
  if(projectDialog.open&&openProject)renderProject(openProject);
}
languageButton.addEventListener('click',()=>{
  language=language==='en'?'pt':'en';
  try{localStorage.setItem('rael-language',language);}catch{}
  applyLanguage();
  document.querySelector('#language-status').textContent=language==='en'?'Website language changed to English.':'Idioma do site alterado para português.';
});
function syncMotion(){root.classList.toggle('calm',calm);if(calm)document.body.classList.remove('slime-on');}
syncMotion();reduced.addEventListener('change',e=>{calm=e.matches;syncMotion();});
const navObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting)document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('nav-active',a.hash==='#'+entry.target.id));});
},{rootMargin:'-15% 0px -60% 0px'});
document.querySelectorAll('main>section').forEach(el=>navObserver.observe(el));

// Native horizontal scrolling, with optional mouse dragging and keyboard controls.
const carousel=document.querySelector('#engineering-carousel');
const cards=[...carousel.querySelectorAll('[data-card]')];
const previous=document.querySelector('#carousel-prev'),next=document.querySelector('#carousel-next');
let activeCard=0,carouselFrame=0,drag=null;
const phases=[
  ['Recuperar contexto','RAG','Recuperar informações relevantes antes de gerar uma resposta.'],
  ['Controlar o raciocínio','LANGGRAPH','Representar estado, decisões e ferramentas em um fluxo explícito.'],
  ['Verificar a qualidade','AVALIAÇÃO','Definir critérios e observar quando a base não sustenta uma resposta.'],
  ['Entender a execução','TRACES','Investigar o caminho percorrido, chamadas, falhas e consumo de recursos.']
];
function updateConcept(){
  const phase=phases[activeCard];
  document.querySelector('#concept-phase-name').textContent=t(phase[0]);
  document.querySelector('#concept-phase-tag').textContent=t(phase[1]);
  document.querySelector('#concept-description').textContent=t(phase[2]);
  cards.forEach((card,i)=>card.classList.toggle('is-current',i===activeCard));
  document.querySelectorAll('[data-concept]').forEach(node=>node.classList.toggle('focused',Number(node.dataset.concept)===activeCard));
  document.querySelector('.concept-progress i').style.transform=`scaleX(${(activeCard+1)/4})`;
  document.querySelector('#carousel-position').textContent=`${activeCard+1} / 4`;
  previous.disabled=activeCard===0;next.disabled=activeCard===3;
}
function readCarousel(){
  carouselFrame=0;
  const left=carousel.getBoundingClientRect().left;
  let best=Infinity;
  cards.forEach((card,i)=>{const distance=Math.abs(card.getBoundingClientRect().left-left);if(distance<best){activeCard=i;best=distance;}});
  updateConcept();
}
function goCard(index,keyboard=false){
  const target=Math.max(0,Math.min(3,index));
  const left=cards[target].getBoundingClientRect().left-carousel.getBoundingClientRect().left+carousel.scrollLeft-2;
  carousel.scrollTo({left,behavior:keyboard||calm?'instant':'smooth'});
}
carousel.addEventListener('scroll',()=>{if(!carouselFrame)carouselFrame=requestAnimationFrame(readCarousel);},{passive:true});
previous.addEventListener('click',()=>goCard(activeCard-1));next.addEventListener('click',()=>goCard(activeCard+1));
carousel.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();goCard(e.key==='Home'?0:e.key==='End'?3:activeCard+(e.key==='ArrowRight'?1:-1),true);
});
cards.forEach((card,i)=>{
  card.addEventListener('click',()=>{if(!drag?.moved)goCard(i);});
  card.addEventListener('focus',()=>goCard(i,true));
});
carousel.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,left:carousel.scrollLeft,moved:false};
});
carousel.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const delta=e.clientX-drag.x;
  if(Math.abs(delta)>5&&!drag.moved){drag.moved=true;carousel.setPointerCapture(e.pointerId);carousel.classList.add('dragging');}
  if(drag.moved){e.preventDefault();carousel.scrollLeft=drag.left-delta;}
});
function endDrag(e){
  if(!drag||e.pointerId!==drag.id)return;
  const moved=drag.moved;
  if(carousel.hasPointerCapture(e.pointerId))carousel.releasePointerCapture(e.pointerId);
  carousel.classList.remove('dragging');
  if(moved){readCarousel();goCard(activeCard);}
  // Keep the moved flag through the synthetic click, then release it.
  setTimeout(()=>{drag=null;},0);
}
carousel.addEventListener('pointerup',endDrag);carousel.addEventListener('pointercancel',endDrag);
window.addEventListener('resize',()=>goCard(activeCard,true));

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
  run.disabled=true;question.disabled=true;languageButton.disabled=true;runId++;
  const supported=question.value==='supported',start=performance.now();
  trace.replaceChildren();source.hidden=true;result.classList.remove('no-context');
  answer.textContent=t('Acompanhando o fluxo da pergunta.');
  document.querySelector('#rag-result-label').textContent=t('EXECUTANDO');
  evaluation.textContent=`${t('Execução local')} ${String(runId).padStart(2,'0')}.`;
  document.querySelectorAll('[data-node]').forEach(n=>n.classList.remove('active','done'));
  traceStep('retrieve',t('retrieve_context: buscando na base demonstrativa'),start);
  await pause(350);
  traceStep('validate',supported?t('check_context: descrição do projeto encontrada'):t('check_context: nenhuma informação sobre SLA'),start);
  await pause(350);
  traceStep('answer',supported?t('answer_with_source: responder com referência'):t('no_context: reconhecer informação ausente'),start);
  await pause(250);
  answer.textContent=supported?t('O Capivarinha utiliza Python, Flask, LangChain, ChromaDB e Gemini. A recuperação de trechos de PDFs fornece contexto para as respostas.'):t('Não há informação suficiente na base para afirmar um SLA de produção do Capivarinha.');
  source.textContent=supported?t('Referência: descrição e código público do Capivarinha.'):t('Nenhuma referência encontrada para esta pergunta.');
  source.hidden=false;result.classList.toggle('no-context',!supported);
  document.querySelector('#rag-result-label').textContent=supported?t('RESPOSTA COM CONTEXTO'):t('LIMITE RECONHECIDO');
  evaluation.textContent=supported?t('Verificação: resposta apoiada na base demonstrativa.'):t('Verificação: não atribuir ao projeto um compromisso não documentado.');
  document.querySelectorAll('[data-node]').forEach(n=>{if(n.classList.contains('active'))n.classList.replace('active','done');});
  run.disabled=false;question.disabled=false;languageButton.disabled=false;run.firstChild.textContent=t('Executar novamente')+' ';

});

const projects={
  capivarinha:{type:'INTELIGÊNCIA ARTIFICIAL · PROJETO PESSOAL',name:'Capivarinha',intro:'Um assistente de perguntas e respostas que utiliza documentos PDF como contexto para um modelo de linguagem.',points:['A base reúne roteiros de viagem em São Paulo.','Os PDFs são carregados e divididos em chunks.','Embeddings e ChromaDB permitem recuperar trechos relevantes.','O Gemini recebe esse contexto para formular a resposta.','A aplicação web utiliza Flask.'],tags:['Python','Flask','LangChain','ChromaDB','Gemini'],links:[['Ver repositório','https://github.com/R4elDev/RAGPDF']]},
  infohub:{type:'DESENVOLVIMENTO WEB + IA · TCC EM EQUIPE',name:'InfoHub',intro:'Plataforma de descoberta de promoções desenvolvida como trabalho de conclusão de curso em equipe no SENAI Jandira.',points:['O projeto conecta interface web, API e banco de dados.','A proposta é ajudar usuários a descobrir produtos e estabelecimentos com recursos de IA.','O front-end utiliza React e TypeScript.','O back-end utiliza Node.js, Express, Prisma e MySQL.','Os repositórios permitem explorar a estrutura e a documentação do projeto.'],tags:['React','TypeScript','Node.js','Express','Prisma','MySQL'],links:[['Ver interface web','https://github.com/R4elDev/FRONT-INFOHUB'],['Ver API e documentação','https://github.com/R4elDev/INFOHUB---BACKEND']]}
};

const projectDialog=document.querySelector('#project-dialog');
projectDialog.setAttribute('aria-labelledby','dialog-title');
let openProject=null,dialogTrigger=null;
function renderProject(key){
  const p=projects[key];
  document.querySelector('#dialog-type').textContent=t(p.type);
  document.querySelector('#dialog-title').textContent=p.name;
  document.querySelector('#dialog-intro').textContent=t(p.intro);
  document.querySelector('#dialog-points').replaceChildren(...p.points.map(text=>{const li=document.createElement('li');li.textContent=t(text);return li;}));
  document.querySelector('#dialog-tags').replaceChildren(...p.tags.map(text=>{const span=document.createElement('span');span.textContent=text;return span;}));
  document.querySelector('#dialog-links').replaceChildren(...p.links.map(([text,url])=>{const a=document.createElement('a');a.textContent=t(text);a.href=url;a.target='_blank';a.rel='noreferrer';return a;}));
}
document.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',()=>{
  openProject=button.dataset.project;dialogTrigger=button;renderProject(openProject);projectDialog.showModal();lockDialog();
}));
document.querySelector('.dialog-close').addEventListener('click',()=>projectDialog.close());
const resumeDialog=document.querySelector('#resume-dialog');
let resumeTrigger=null;
document.querySelectorAll('#resume-open,.resume-shortcut').forEach(button=>button.addEventListener('click',()=>{
  resumeTrigger=button;resumeDialog.showModal();lockDialog();
}));
document.querySelector('.resume-close').addEventListener('click',()=>resumeDialog.close());
function lockDialog(){document.body.style.overflow='hidden';document.body.classList.remove('slime-on');pointerInside=false;}
[projectDialog,resumeDialog].forEach(dialog=>{
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
  dialog.addEventListener('close',()=>{document.body.style.overflow='';(dialog===resumeDialog?resumeTrigger:dialogTrigger)?.focus();});
});
function resetDemo(){
  trace.replaceChildren();
  const li=document.createElement('li'),mark=document.createElement('span'),text=document.createElement('span'),time=document.createElement('small');
  mark.className='trace-mark';mark.textContent='·';text.textContent=t('Pronto para receber uma pergunta.');time.textContent=t('aguardando');li.append(mark,text,time);trace.append(li);
  answer.textContent=t('Escolha uma pergunta e execute o fluxo para acompanhar cada etapa.');
  source.hidden=true;result.classList.remove('no-context');
  document.querySelector('#rag-result-label').textContent=t('RESPOSTA');
  evaluation.textContent=t('Verificação: aguardando execução.');
  run.firstChild.textContent=t('Executar fluxo')+' ';
  document.querySelectorAll('[data-node]').forEach(n=>n.classList.remove('active','done'));
}
applyLanguage();
