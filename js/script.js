// Navegação entre telas
document.addEventListener('click', e=>{
  const t = e.target;
  if(t.matches('[data-target]')){
    e.preventDefault();
    const target = t.dataset.target;
    showScreen(target);
    highlightTab(target);
  }
});

// Mostra tela por id
function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  const el = document.getElementById(id);
  if(el) el.classList.add('active');
  // garantir scrollTop
  if(el) el.scrollTop = 0;
}
function highlightTab(id){
  document.querySelectorAll('.bottom-bar .tab').forEach(b=>b.classList.remove('active'));
  const tab = Array.from(document.querySelectorAll('.bottom-bar .tab')).find(x=>x.dataset.target===id);
  if(tab) tab.classList.add('active');
}

// inicial
showScreen('tela-login');

// dados simulados (troque imagens em assets/images para fidelidade)
const CATEGORIES = [
  {id:'c1',name:'Reformas',img:'assets/images/tela04.png'},
  {id:'c2',name:'Limpeza',img:'assets/images/tela05.png'},
  {id:'c3',name:'Beleza',img:'assets/images/tela06.png'},
  {id:'c4',name:'Serviços',img:'assets/images/tela07.png'},
];
const PROFESSIONALS = [
  {id:'p1',name:'Thiago Almeida',desc:'Eletricista com 10 anos de experiência',avatar:'assets/images/tela03.png'},
  {id:'p2',name:'João Souza',desc:'Encanador experiente',avatar:'assets/images/tela08.png'},
];

// preencher UI
const catRow = document.getElementById('cat-row');
const proList = document.getElementById('pro-list');
const categoriesGrid = document.getElementById('categories-grid');

function renderCategories(){
  catRow.innerHTML='';
  categoriesGrid.innerHTML='';
  CATEGORIES.forEach(c=>{
    // horizontal
    const cc = document.createElement('div');
    cc.className='cat-card';
    cc.innerHTML = `<img src="${c.img}" alt="${c.name}"><h4>${c.name}</h4>`;
    cc.addEventListener('click', ()=> showScreen('tela-categorias'));
    catRow.appendChild(cc);
    // grid
    const li = document.createElement('div');
    li.className='card';
    li.innerHTML = `<img src="${c.img}" style="width:100%;height:110px;object-fit:cover;border-radius:10px"><h4>${c.name}</h4>`;
    categoriesGrid.appendChild(li);
  });
}

function renderProfessionals(){
  proList.innerHTML='';
  PROFESSIONALS.forEach(p=>{
    const div = document.createElement('div');
    div.className='pro-item';
    div.innerHTML = `<img src="${p.avatar}" class="avatar"><div><strong>${p.name}</strong><p class="muted">${p.desc}</p></div><div style="margin-left:auto"><button class="btn btn-primary btn-view-pro" data-id="${p.id}">Ver</button></div>`;
    proList.appendChild(div);
  });
}
renderCategories();
renderProfessionals();

// event delegation: abrir profissional
document.addEventListener('click', e=>{
  if(e.target.matches('.btn-view-pro')){
    const id = e.target.dataset.id;
    openProfessional(id);
  }
});

function openProfessional(id){
  const p = PROFESSIONALS.find(x=>x.id===id);
  if(!p) return;
  document.getElementById('pro-avatar').src = p.avatar;
  document.getElementById('pro-name').innerText = p.name;
  document.getElementById('pro-desc').innerText = p.desc;
  sessionStorage.setItem('currentPro', id);
  showScreen('tela-profissional');
}

// LOGIN / CADASTRO
document.getElementById('btn-login').addEventListener('click', ()=>{
  const email = document.getElementById('login-email').value.trim();
  if(!email){ alert('Informe seu e-mail'); return; }
  localStorage.setItem('userEmail', email);
  document.getElementById('profile-email').value = email;
  showScreen('tela-principal');
});
document.getElementById('btn-cad').addEventListener('click', ()=>{
  const email = document.getElementById('cad-email').value.trim();
  const name = document.getElementById('cad-name').value.trim();
  if(!email || !name){ alert('Preencha nome e e-mail'); return; }
  localStorage.setItem('userEmail', email);
  localStorage.setItem('userName', name);
  document.getElementById('profile-email').value = email;
  document.getElementById('profile-name').value = name;
  showScreen('tela-principal');
});

// salvar perfil
document.getElementById('save-profile').addEventListener('click', ()=>{
  localStorage.setItem('userName', document.getElementById('profile-name').value || '');
  localStorage.setItem('userPhone', document.getElementById('profile-phone').value || '');
  alert('Perfil salvo');
});

// pagamento (simulado)
document.getElementById('payment-form').addEventListener('submit', e=>{
  e.preventDefault();
  alert('Pagamento simulado efetuado');
  showScreen('tela-principal');
});

// contratar / contatar
document.getElementById('btn-contact').addEventListener('click', ()=> showScreen('tela-contato'));
document.getElementById('btn-hire').addEventListener('click', ()=>{
  const current = sessionStorage.getItem('currentPro') || PROFESSIONALS[0].id;
  const hires = JSON.parse(localStorage.getItem('hires') || '[]');
  hires.push({proId:current,when:Date.now(),client:localStorage.getItem('userEmail') || 'anon'});
  localStorage.setItem('hires', JSON.stringify(hires));
  alert('Profissional contratado (simulado)');
});

// enviar proposta
document.getElementById('send-hire').addEventListener('click', ()=>{
  const txt = document.getElementById('hire-message').value.trim();
  if(!txt){ alert('Escreva uma mensagem'); return; }
  const proId = sessionStorage.getItem('currentPro') || PROFESSIONALS[0].id;
  const chats = JSON.parse(localStorage.getItem('chats') || '{}');
  if(!chats[proId]) chats[proId] = [];
  chats[proId].push({from:'cliente',text:txt,at:Date.now()});
  localStorage.setItem('chats', JSON.stringify(chats));
  alert('Proposta enviada (simulada)');
  showScreen('tela-chat');
  populateChat();
});

// chat
const chatMessages = document.getElementById('chat-messages');
const chatText = document.getElementById('chat-text');
document.getElementById('chat-send').addEventListener('click', ()=>{
  const txt = chatText.value.trim();
  if(!txt) return;
  const proId = sessionStorage.getItem('currentPro') || PROFESSIONALS[0].id;
  const chats = JSON.parse(localStorage.getItem('chats') || '{}');
  if(!chats[proId]) chats[proId] = [];
  chats[proId].push({from:'cliente',text:txt,at:Date.now()});
  localStorage.setItem('chats', JSON.stringify(chats));
  chatText.value = '';
  populateChat();
});

function populateChat(){
  const proId = sessionStorage.getItem('currentPro') || PROFESSIONALS[0].id;
  const chats = JSON.parse(localStorage.getItem('chats') || '{}');
  const msgs = chats[proId] || [];
  chatMessages.innerHTML = '';
  msgs.forEach(m=>{
    const li = document.createElement('li');
    li.className = m.from === 'cliente' ? 'me' : 'them';
    li.innerText = m.text;
    chatMessages.appendChild(li);
  });
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// carregar perfil salvo
window.addEventListener('load', ()=>{
  const email = localStorage.getItem('userEmail');
  if(email) document.getElementById('profile-email').value = email;
  const name = localStorage.getItem('userName');
  if(name) document.getElementById('profile-name').value = name;
});