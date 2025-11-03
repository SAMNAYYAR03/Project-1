// NAYYARPROJECT1 - final build: unique JS interactions per module with audio cues and speech
const colorList = [
  {name:'Red', code:'#ff6f61'},
  {name:'Orange', code:'#ff9a3c'},
  {name:'Yellow', code:'#ffd93d', text:'#333'},
  {name:'Green', code:'#5cd68f'},
  {name:'Blue', code:'#4da6ff'},
  {name:'Purple', code:'#b388ff'},
  {name:'Pink', code:'#ff9ccf'},
  {name:'White', code:'#ffffff', text:'#333'}
];

// animal audio files (Wikimedia Commons)
const animalSounds = {
  Dog: 'https://upload.wikimedia.org/wikipedia/commons/7/76/Sound-of-dog.ogg',
  Cat: 'https://upload.wikimedia.org/wikipedia/commons/6/6b/Meow_domestic_cat.ogg',
  Cow: 'https://upload.wikimedia.org/wikipedia/commons/8/8b/Single_Cow_Moo.ogg',
  Sheep: 'https://upload.wikimedia.org/wikipedia/commons/9/98/Sheep_bleating.ogg'
};

const animals = [
  {emoji:'🐶', name:'Dog', info:'Dogs say woof and love to play.'},
  {emoji:'🐱', name:'Cat', info:'Cats purr and like cozy naps.'},
  {emoji:'🐮', name:'Cow', info:'Cows say moo and live on farms.'},
  {emoji:'🐑', name:'Sheep', info:'Sheep say baa and have fluffy wool.'}
];

const transports = [
  {emoji:'🚗', name:'Car', info:'Cars drive on roads.'},
  {emoji:'✈️', name:'Plane', info:'Planes fly in the sky.'},
  {emoji:'🚂', name:'Train', info:'Trains run on tracks.'},
  {emoji:'🚲', name:'Bicycle', info:'Bikes have two wheels.'}
];

// tiny audio cues (public domain / commons where possible)
const audioCues = {
  success: 'https://upload.wikimedia.org/wikipedia/commons/4/4f/Small_bell_ring.ogg', // soft ding
  error: 'https://upload.wikimedia.org/wikipedia/commons/8/8f/Buttons_click.ogg', // brief click/buzz-like
  pop: 'https://upload.wikimedia.org/wikipedia/commons/6/6d/Pop_sound_effect.ogg'
};

function speak(text){ 
  if(!('speechSynthesis' in window)) return;
  const ut = new SpeechSynthesisUtterance(text);
  ut.rate = 0.95;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(ut);
}

function playCue(url){ try{ const a=new Audio(url); a.play().catch(()=>{});}catch(e){} }

// modal helper
let modalEl, modalBody, modalClose;
document.addEventListener('DOMContentLoaded', ()=>{
  modalEl = document.getElementById('modal');
  modalBody = document.getElementById('modalBody');
  modalClose = document.getElementById('modalClose');
  modalClose.addEventListener('click', closeModal);

  setupNavButtons();
  setupColors();
  setupNumbers();
  setupAnimals();
  setupShapes();
  setupTransport();
  setupSplash();
});

function openModal(html){ modalBody.innerHTML = html; modalEl.setAttribute('aria-hidden','false'); }
function closeModal(){ modalEl.setAttribute('aria-hidden','true'); }

function setupNavButtons(){
  document.querySelectorAll('.main-nav button').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.getElementById(btn.dataset.target).scrollIntoView({behavior:'smooth'});
    });
  });
  document.getElementById('startColors').addEventListener('click', ()=> document.getElementById('colors').scrollIntoView({behavior:'smooth'}));
  document.getElementById('startNumbers').addEventListener('click', ()=> document.getElementById('numbers').scrollIntoView({behavior:'smooth'}));
}

// ------------------- Colors -------------------
function setupColors(){
  const swatches = document.getElementById('colorSwatches');
  const mixA = document.getElementById('mixA');
  const mixB = document.getElementById('mixB');
  const mixBtn = document.getElementById('mixBtn');
  const clearMix = document.getElementById('clearMix');
  const mixResult = document.getElementById('mixResult');

  colorList.forEach(c=>{
    const b=document.createElement('button');
    b.className='swatch';
    b.style.background=c.code;
    b.textContent=c.name;
    b.style.color=c.text||'#fff';
    b.addEventListener('click', ()=>{ document.body.style.background=`linear-gradient(180deg, ${c.code}22, #fff)`; speak(c.name); });
    swatches.appendChild(b);

    const opt=document.createElement('option'); opt.value=c.code; opt.text=c.name;
    mixA.appendChild(opt.cloneNode(true)); mixB.appendChild(opt.cloneNode(true));
  });

  mixBtn.addEventListener('click', ()=>{
    const aName = mixA.options[mixA.selectedIndex].text;
    const bName = mixB.options[mixB.selectedIndex].text;
    if(!aName || !bName){ mixResult.textContent='Pick two colors'; playCue(audioCues.error); return; }
    const combo = [aName,bName].sort().join('+');
    const mixMap = {
      'Blue+Red':'Purple',
      'Red+Yellow':'Orange',
      'Blue+Yellow':'Green',
      'Red+White':'Pink',
      'Blue+White':'Light Blue',
      'Pink+Blue':'Lavender',
      'Yellow+Green':'Lime',
      'Red+Green':'Brown'
    };
    const resultName = mixMap[combo] || 'Mixed Color';
    mixResult.style.background = blendHex(mixA.value, mixB.value);
    mixResult.style.color = '#222';
    mixResult.textContent = `Result: ${resultName}`;
    mixResult.setAttribute('aria-hidden','false');
    speak(resultName);
    playCue(audioCues.success);
    flashMessage(resultName,'success');
  });

  clearMix.addEventListener('click', ()=>{ mixResult.style.background='transparent'; mixResult.textContent=''; document.body.style.background='linear-gradient(180deg,#fff8f0,#fff)'; speak('Cleared'); playCue(audioCues.pop); });
}

// blend hex colors (simple averaging)
function blendHex(h1,h2){
  function hexToRgb(h){ h=h.replace('#',''); return [parseInt(h.substring(0,2),16),parseInt(h.substring(2,4),16),parseInt(h.substring(4,6),16)]; }
  function rgbToHex(r,g,b){ return '#'+[r,g,b].map(x=>x.toString(16).padStart(2,'0')).join(''); }
  const a=hexToRgb(h1), b=hexToRgb(h2);
  const r=Math.round((a[0]+b[0])/2), g=Math.round((a[1]+b[1])/2), bl=Math.round((a[2]+b[2])/2);
  return rgbToHex(r,g,bl);
}

// flash message helper (top of page or near control)
function flashMessage(text, type){
  const msg = document.createElement('div');
  msg.className = 'message ' + (type==='success' ? 'success' : 'fail');
  msg.textContent = (type==='success' ? '✅ ' : '❌ ') + text;
  document.body.appendChild(msg);
  // position near top-center
  msg.style.position='fixed'; msg.style.left='50%'; msg.style.top='14px'; msg.style.transform='translateX(-50%)'; msg.style.zIndex=9998;
  setTimeout(()=>{ msg.style.opacity='0'; msg.style.transition='opacity .6s'; setTimeout(()=> msg.remove(),700); }, 1400);
  if(type==='success') playCue(audioCues.success); else playCue(audioCues.error);
}

// ------------------- Numbers (Counting Quiz) -------------------
function setupNumbers(){
  const quizArea = document.getElementById('quizArea');
  const guessInput = document.getElementById('guessInput');
  const checkGuess = document.getElementById('checkGuess');
  const nextQuiz = document.getElementById('nextQuiz');
  const quizMessage = document.getElementById('quizMessage');

  function newQuiz(){
    quizArea.innerHTML='';
    const count = Math.floor(Math.random()*6)+1; // 1..6
    for(let i=0;i<count;i++){ const el=document.createElement('div'); el.textContent='🍎'; el.className='apple'; quizArea.appendChild(el); }
    quizArea.dataset.answer = count;
    quizMessage.textContent='';
  }
  nextQuiz.addEventListener('click', newQuiz);
  checkGuess.addEventListener('click', ()=>{
    const ans = Number(quizArea.dataset.answer);
    const guess = Number(guessInput.value);
    if(guess===ans){
      quizMessage.textContent='Correct!';
      flashMessage('Success', 'success');
      speak('Correct!');
    } else {
      quizMessage.textContent=`Try again! The answer was ${ans}`;
      flashMessage('Try again', 'fail');
      speak('Try again');
    }
  });
  newQuiz();
}

// ------------------- Animals -------------------
function setupAnimals(){
  const animalCard = document.getElementById('animalCard');
  let idx=0;
  function render(){ const a=animals[idx]; animalCard.textContent=a.emoji; animalCard.setAttribute('aria-label', a.name); }
  render();
  document.getElementById('prevAnimal').addEventListener('click', ()=>{ idx=(idx-1+animals.length)%animals.length; render(); playAnimal(); });
  document.getElementById('nextAnimal').addEventListener('click', ()=>{ idx=(idx+1)%animals.length; render(); playAnimal(); });
  document.getElementById('animalSpeak').addEventListener('click', ()=> playAnimal());
  document.getElementById('animalInfo').addEventListener('click', ()=> openModal(`<h3>${animals[idx].name}</h3><p>${animals[idx].info}</p>`));
  animalCard.addEventListener('click', ()=> playAnimal());

  function playAnimal(){
    const name = animals[idx].name;
    const url = animalSounds[name];
    if(url){
      const audio = new Audio(url);
      audio.play().catch(()=> speak(name));
    } else {
      speak(name);
    }
    // pulse animation
    animalCard.animate([{transform:'scale(1)'},{transform:'scale(1.05)'},{transform:'scale(1)'}], {duration:420});
  }
}

// ------------------- Shapes -------------------
function setupShapes(){
  const btns = document.querySelectorAll('.shape-btn');
  const playground = document.getElementById('playground');
  btns.forEach(b=> b.addEventListener('click', ()=>{
    const shape = b.dataset.shape;
    const el = document.createElement('div');
    el.className='spawned';
    el.style.position='relative';
    el.style.margin='12px';
    el.style.display='inline-block';
    el.style.width='160px';
    el.style.height='160px';
    el.style.borderRadius='12px';
    el.style.background='#fff';
    el.style.boxShadow='0 8px 20px rgba(0,0,0,0.07)';

    if(shape==='circle'){
      const c=document.createElement('div'); c.style.width='100%'; c.style.height='100%'; c.style.borderRadius='50%'; c.style.background='#ff8f66'; el.appendChild(c);
    } else if(shape==='square'){
      const c=document.createElement('div'); c.style.width='100%'; c.style.height='100%'; c.style.background='#66c2ff'; el.appendChild(c);
    } else if(shape==='triangle'){
      const tri=document.createElement('div'); tri.style.width='0'; tri.style.height='0'; tri.style.borderLeft='80px solid transparent'; tri.style.borderRight='80px solid transparent'; tri.style.borderBottom='160px solid #ffd166'; el.appendChild(tri);
    } else if(shape==='star'){
      const s=document.createElement('div'); s.textContent='★'; s.style.fontSize='96px'; s.style.color='#c3ff66'; s.style.display='flex'; s.style.alignItems='center'; s.style.justifyContent='center'; el.appendChild(s);
    }

    playground.appendChild(el);
    speak(shape);
    playCue(audioCues.pop);
    el.animate([{transform:'translateY(20px)', opacity:0},{transform:'translateY(0)', opacity:1}], {duration:500, easing:'cubic-bezier(.2,.8,.2,1)'});

    // limit shapes for performance
    if(playground.children.length>12){
      flashMessage('Too many shapes!','fail');
    }
  }));
}

// ------------------- Transport (drag & drop) -------------------
function setupTransport(){
  const grid = document.getElementById('transportGrid');
  const pool = document.getElementById('transportPool');
  const matchMessage = document.getElementById('matchMessage');
  const reset = document.getElementById('resetMatch');

  transports.forEach((t)=>{
    const card=document.createElement('div'); card.className='transport-card'; card.innerHTML=`<div style="font-size:40px">${t.emoji}</div><div style="font-weight:700">${t.name}</div>`;
    grid.appendChild(card);
    card.addEventListener('dragover', e=> e.preventDefault());
    card.addEventListener('drop', e=>{
      const data = e.dataTransfer.getData('text/plain');
      if(data===t.name){ matchMessage.textContent='Correct!'; flashMessage('Success','success'); speak('Correct'); }
      else { matchMessage.textContent='Try again!'; flashMessage('Try again','fail'); speak('Try again'); }
    });
  });

  const names = transports.map(t=>t.name).sort(()=>Math.random()-.5);
  names.forEach(n=>{
    const d=document.createElement('div'); d.className='draggable'; d.textContent=n; d.draggable=true;
    d.addEventListener('dragstart', e=> e.dataTransfer.setData('text/plain', n));
    pool.appendChild(d);
  });

  reset.addEventListener('click', ()=> location.reload());
}

// splash behavior
function setupSplash(){
  const splash = document.getElementById('splash');
  setTimeout(()=>{ splash.classList.add('hide'); setTimeout(()=> splash.style.display='none',400); }, 1600);
}

// keyboard accessibility & toTop
document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeModal(); });
document.getElementById('toTop').addEventListener('click', ()=> window.scrollTo({top:0,behavior:'smooth'}));
