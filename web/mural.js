'use strict';
const $ = s => document.querySelector(s), st = $('#st'), rt = document.documentElement;
const host = window.chrome && window.chrome.webview;
const falar = m => host && host.postMessage(JSON.stringify(m));
const MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const SEM = ['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const CORES = ['#ffd53d','#f58f7c','#a9d6c5','#a8cbe8','#f7f7f1','#f9b9cd','#cfc0f2','#ffd2a1'];
const NCORES = ['amarela','coral','verde','azul','branca','rosa','lilás','pêssego'];
// Modelos de recado. O desenho usa var(--c), então acompanha a cor escolhida.
const TRACO = 'fill="none" stroke="#3a3034" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"', BOCHECHA = '<g fill="#ef7f8d" opacity=".55"><ellipse cx="25" cy="33" rx="8" ry="5"/><ellipse cx="95" cy="33" rx="8" ry="5"/></g>';
const orelhas = o => `<svg class="oe" viewBox="0 0 60 60">${o}</svg><svg class="oe od" viewBox="0 0 60 60">${o}</svg>`;
const MODELOS = {
  postit: ['Post-it', ''],
  gato: ['Gatinho', orelhas('<path d="M4 60C4 34 6 14 11 5 14 0 19 1 23 5L58 40V60Z" fill="var(--c)"/><path d="M14 44C14 31 15 23 18 17L38 38Z" fill="#ef7f8d" opacity=".6"/>') + `<svg class="cara" viewBox="0 0 120 50">${BOCHECHA}<g fill="#3a3034"><ellipse cx="38" cy="20" rx="5.5" ry="7.5"/><ellipse cx="82" cy="20" rx="5.5" ry="7.5"/><path d="M55 28h10l-5 6Z"/></g><g fill="#fff"><circle cx="40" cy="17" r="2.2"/><circle cx="84" cy="17" r="2.2"/></g><path d="M60 34c0 9-12 9-13 2M60 34c0 9 12 9 13 2M14 22L-2 18M14 31L-2 33M106 22l16-4M106 31l16 2" ${TRACO}/></svg>`],
  urso: ['Ursinho', orelhas('<circle cx="29" cy="30" r="26" fill="var(--c)"/><circle cx="29" cy="30" r="13" fill="#fff" opacity=".55"/>') + `<svg class="cara" viewBox="0 0 120 50">${BOCHECHA}<ellipse cx="60" cy="33" rx="21" ry="16" fill="#fff" opacity=".7"/><g fill="#3a3034"><circle cx="35" cy="20" r="5.5"/><circle cx="85" cy="20" r="5.5"/><ellipse cx="60" cy="26" rx="7" ry="5"/></g><g fill="#fff"><circle cx="37" cy="18" r="2"/><circle cx="87" cy="18" r="2"/></g><path d="M60 31v5M52 38q8 6 16 0" ${TRACO}/></svg>`],
  coracao: ['Coração', '<svg class="fu" viewBox="0 0 100 92" preserveAspectRatio="none"><path d="M50 91C20 70 1 51 1 28 1 12 12 1 26 1c11 0 19 6 24 16C55 7 63 1 74 1c14 0 25 11 25 27 0 23-19 42-49 63Z" fill="var(--c)"/><path d="M11 30C10 18 17 10 27 10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7" vector-effect="non-scaling-stroke"/></svg>'],
  nuvem: ['Nuvem', `<svg class="fu" viewBox="0 0 120 90" preserveAspectRatio="none"><path d="M26 88C10 88 1 77 1 64 1 52 9 44 18 42 16 24 28 12 42 13 49 3 72-2 83 16 98 14 108 26 105 41 114 44 119 53 119 63 119 77 109 88 94 88Z" fill="var(--c)"/></svg><svg class="cara cb" viewBox="0 0 120 50">${BOCHECHA}<path d="M33 22q6-8 12 0M75 22q6-8 12 0M53 31q7 8 14 0" ${TRACO}/></svg>`],
  flor: ['Florzinha', '<i class="reb"></i>' + ['fa', 'fb'].map(c => `<svg class="${c}" viewBox="0 0 70 70"><path d="M36 40Q52 48 58 64M40 46q12-4 20 2" fill="none" stroke="#4f8a5b" stroke-width="4" stroke-linecap="round"/><g fill="#fff" stroke="#e9a9b8" stroke-width="1.5">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="28" cy="15" rx="9" ry="12" transform="rotate(${a} 28 28)"/>`).join('')}</g><circle cx="28" cy="28" r="7" fill="#f3b52f"/></svg>`).join('')],
  xadrez: ['Piquenique', '<svg class="laco" viewBox="0 0 90 50"><g fill="#d6493f"><path d="M44 22C28 2 6 0 5 10 4 22 6 36 12 38 22 40 36 32 44 26Z"/><path d="M46 22C62 2 84 0 85 10 86 22 84 36 78 38 68 40 54 32 46 26Z"/><path d="M41 27L28 49 38 46ZM49 27L62 49 52 46Z"/></g><g fill="none" stroke="#9f2d27" stroke-width="2.5" stroke-linecap="round"><path d="M38 22Q26 12 16 13M52 22Q64 12 74 13"/></g><rect x="37" y="15" width="16" height="16" rx="5" fill="#b8372f"/></svg>'],
  caderno: ['Caderninho', '<i class="esp"></i><svg class="est" viewBox="0 0 90 44"><path d="M22 3l5.5 12 13 1.5-9.6 9 2.6 13L22 32l-11.5 6.5 2.6-13-9.6-9 13-1.5Z" fill="#ffd53d" stroke="#d99a12" stroke-width="2" stroke-linejoin="round"/><path d="M66 38C50 28 48 18 53 13c5-4 10-1 13 4 3-5 8-8 13-4 5 5 3 15-13 25Z" fill="#f58fa6" stroke="#cf5f7b" stroke-width="2" stroke-linejoin="round"/></svg>'],
  prazo: ['Prazo', ''],
  habito: ['Hábito', ''],
  aviso: ['Não esquecer', '<div class="fx"><svg viewBox="0 0 34 32"><path d="M17 2L32 29H2Z" fill="#26313c" stroke="#26313c" stroke-width="3" stroke-linejoin="round"/><path d="M17 11v9M17 24.5v.5" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg><span>não esquecer</span></div>'],
  balao: ['Balão', '<svg class="rabo" viewBox="0 0 60 44"><path d="M6 0C10 18 8 32 1 42 22 38 40 24 48 0Z" fill="var(--c)"/><path d="M6 1C10 18 8 32 1 42 22 38 40 24 48 1" fill="none" stroke="#3a3034" stroke-width="3.2" stroke-linejoin="round"/></svg>']
};
const APOSENTADOS = ['coracao', 'flor', 'urso'];   // fora do seletor; quem já usa continua igual
const modelo = d => MODELOS[d.modelo] ? d.modelo : 'postit';

/* recados que fazem alguma coisa: prazo e hábito */
const segunda = d => so(d, -((d.getDay() + 6) % 7));
const EXTRA = {
  prazo(d, mini) {
    const x = el('div', 'px'), alvo = d.prazo ? new Date(...d.prazo.split('-').map((v, i) => i === 1 ? v - 1 : +v)) : null, n = mini ? 5 : alvo ? Math.round((alvo - hoje) / 864e5) : null;
    const num = el('b', '', n == null ? '?' : n === 0 ? 'hoje' : String(Math.abs(n))), q = el('span', '', n == null ? 'até quando?' : n === 0 ? 'é o dia!' : n < 0 ? (n === -1 ? 'dia de atraso' : 'dias de atraso') : n === 1 ? 'dia, é amanhã' : 'dias restantes');
    x.className = 'px ' + (n == null ? '' : n < 0 ? 'at' : n <= 1 ? 'ur' : n <= 3 ? 'pe' : ''); x.append(num, q);
    if (mini) return x;
    const b = el('button', '', alvo ? `${SEM[alvo.getDay()].slice(0, 3)}, ${alvo.getDate()}/${alvo.getMonth() + 1}` : 'escolher data'), i = el('input'); i.type = 'date'; i.tabIndex = -1; i.setAttribute('aria-label', 'Data do prazo');
    if (alvo) i.value = [alvo.getFullYear(), alvo.getMonth() + 1, alvo.getDate()].map(v => String(v).padStart(2, '0')).join('-');
    b.setAttribute('aria-label', alvo ? 'Mudar a data, agora ' + b.textContent : 'Escolher a data'); b.onclick = () => { try { i.showPicker(); } catch (_) { i.focus(); } };
    i.onchange = () => { d.prazo = i.value; salvar(); const p = b.closest('.it'); if (p) vestir(p, 'prazo'); };
    x.append(b, i); return x;
  },
  habito(d, mini) {
    const x = el('div', 'hx'), sem = chave(segunda(hoje)), f = mini ? [1, 1, 0, 1, 0, 0, 0] : d.semana === sem && d.feitos || [0, 0, 0, 0, 0, 0, 0], dia = (hoje.getDay() + 6) % 7;
    ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].forEach((t, i) => {
      const b = el(mini ? 'span' : 'button', (f[i] ? 'fi ' : '') + (!mini && i === dia ? 'ag' : '')); b.append(el('i'), el('span', '', t[0].toUpperCase()));
      if (!mini) { b.setAttribute('aria-pressed', !!f[i]); b.setAttribute('aria-label', 'Feito ' + t); b.onclick = () => { const v = f.slice(); v[i] = v[i] ? 0 : 1; d.semana = sem; d.feitos = v; salvar(); const p = b.closest('.it'); vestir(p, 'habito'); p.querySelectorAll('.hx button')[i].focus(); }; }
      x.append(b);
    });
    if (!mini) { const n = f.reduce((a, b) => a + b, 0); x.append(el('small', '', n === 7 ? 'semana completa!' : n + ' de 7 nesta semana')); }
    return x;
  }
};
const atualizarExtras = () => { for (const p of st.querySelectorAll('.it.nt')) { const m = modelo(p.d); if (EXTRA[m]) vestir(p, m); } };
function vestir(p, m) {                  // p: o papel (ou a miniatura do seletor)
  for (const c of [...p.classList]) if (c.startsWith('m-') || c === 'fm') p.classList.remove(c);
  p.classList.add('m-' + m); if (m !== 'postit') p.classList.add('fm');
  const pp = p.querySelector('.pp'); pp.querySelectorAll('.dc').forEach(x => x.remove());
  if (MODELOS[m][1]) { const d = el('div', 'dc'); d.setAttribute('aria-hidden', 'true'); d.innerHTML = MODELOS[m][1]; pp.prepend(d); }
  pp.querySelectorAll('.ex').forEach(x => x.remove());
  if (EXTRA[m]) { const x = EXTRA[m](p.d || {}, !p.d); x.classList.add('ex'); if (m === 'prazo') pp.prepend(x); else pp.append(x); }
}
const FITAS = [['','#e3cf9fd9'],['x','#d9604ce0'],['d','#3f8f86e0'],['x','#3b79a8dd'],['d','#e58a9ae6']];
const chave = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const so = (d, n = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const hm = t => { const d = new Date(t); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- estado ---------- */
const inicial = () => ({ v: 1, z: 10, lixo: [],
  cal: { x: 52, y: 46, z: 1 }, hoje: { x: 706, y: 64, z: 2 },
  itens: [
    { id: 'gato', tipo: 'foto', x: 1344, y: 92, z: 4, r: 5, w: 214, h: 260, fita: 2, arte: 'gato.svg', texto: 'o dono da casa' },
    { id: 'dica', tipo: 'nota', x: 712, y: 500, z: 5, r: -3, w: 262, cor: 0, fita: 0, texto: 'dois cliques aqui pra escrever. não quer mais? arrasta pro cesto' },
    { id: 'sem', tipo: 'lista', x: 1290, y: 430, z: 6, r: -1.6, w: 262, fita: 3, texto: 'essa semana', tarefas: [{ t: 'conectar minha agenda', f: false }] } ] });
let E = inicial(), k = 1, SW = 1600, tSalvar, pronto = false, baixo = 0;
function salvar() { if (!pronto) return; clearTimeout(tSalvar); tSalvar = setTimeout(gravar, 250); }
function gravar() { clearTimeout(tSalvar); if (pronto) falar({ t: 'salvar', dados: JSON.stringify(E) }); }
addEventListener('pagehide', gravar);

/* ---------- parede e luz ---------- */
function ajustar() {
  rt.style.setProperty('--baixo', baixo + 'px');
  const W = innerWidth, H = innerHeight - baixo;
  k = Math.min(W / 1600, H / 900); SW = W / k;
  st.style.width = SW + 'px'; st.style.transform = `translate(0,${(H - 900 * k) / 2}px) scale(${k})`;
  for (const p of st.querySelectorAll('.it')) if (p.d) por(p, p.d.x, p.d.y, false);
  luz();
}
// centro, meio e borda do véu; é desenhado uma vez e fica parado como uma imagem
const LUZ = { m: ['rgba(255,255,255,0)','rgba(255,255,255,0)','rgba(38,54,76,.13)'], t: ['rgba(255,226,170,.02)','rgba(255,206,136,.07)','rgba(62,44,40,.15)'], n: ['rgba(255,214,140,.05)','rgba(255,190,104,.12)','rgba(28,28,58,.27)'] };
let luzAgora = '';
const periodo = () => { const h = new Date().getHours(); return h >= 6 && h < 12 ? 'm' : h >= 12 && h < 18 ? 't' : 'n'; };
function luz() {
  luzAgora = periodo();
  const cv = $('#light'), W = cv.width = 480, H = cv.height = Math.max(1, Math.round(480 * innerHeight / innerWidth)), g = cv.getContext('2d'), [a, b, c] = LUZ[luzAgora];
  // Véu simples por cima, sem modo de mistura: não obriga a placa a refazer a tela toda.
  g.clearRect(0, 0, W, H);
  const r = g.createRadialGradient(W * .52, H * .1, 10, W * .52, H * .38, W * .74);
  r.addColorStop(0, a); r.addColorStop(.5, b); r.addColorStop(1, c); g.fillStyle = r; g.fillRect(0, 0, W, H);
}

/* ---------- papel genérico ---------- */
function por(p, x, y, livre) {           // livre: durante o arraste pode sair da parede
  if (!livre) { x = Math.max(-20, Math.min(SW + 20 - p.offsetWidth, x)); y = Math.max(16, Math.min(Math.max(16, 905 - p.offsetHeight), y)); }
  p.style.left = x + 'px'; p.style.top = y + 'px';
}
function papel(cls, d, nome) {
  const p = el('section', 'it ' + cls); p.d = d; p.tabIndex = 0; p.setAttribute('aria-label', nome);
  p.style.zIndex = d.z; const so = el('div', 'so'); p.c = so; p.append(so);
  if (d.tipo === 'nota' || d.tipo === 'lista' || d === E.cal || d === E.hoje) p.append(el('i', 'la'));
  p.append(el('i', 'al')); so.style.zoom = d.e || 1; st.append(p); return p;
}
const ESC = [.45, 2.2], LCAL = 640, LHOJE = 388;
function tamanho(p, e) { p.d.e = Math.round(Math.max(ESC[0], Math.min(ESC[1], e)) * 100) / 100; p.c.style.zoom = p.d.e; }
function mudarTamanho(p, e) { tamanho(p, e); assentar(p); salvar(); }
function assentar(p) { por(p, p.offsetLeft, p.offsetTop); p.d.x = p.offsetLeft; p.d.y = p.offsetTop; }
function fita(p, n, w = 108) {
  const [c, cor] = FITAS[(n || 0) % FITAS.length], f = el('i', 'tp ' + c);
  f.style.cssText = `--k:${cor};--w:${w}px;--a:${[-3, 4, -5, 3, 6][(n || 0) % 5]}deg`; p.c.append(f);
}
function rasgar(pp, sem) {
  let s = '0 0,100% 0', R = sem; const rnd = () => (R = R * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i <= 46; i++) s += `,${100 - i / 46 * 100}% calc(100% - ${(rnd() * 9 + Math.sin(i / 4) * 3 + 3).toFixed(1)}px)`;
  pp.style.clipPath = `polygon(${s})`;
}
function frente(p) { p.d.z = ++E.z; p.style.zIndex = p.d.z; }

/* ---------- edição de texto ---------- */
function editar(alvo, aoFim, tudo) {
  if (alvo.isContentEditable) return;
  alvo.contentEditable = 'plaintext-only'; alvo.focus();
  const s = getSelection(); s.selectAllChildren(alvo); if (!tudo) s.collapseToEnd();
  alvo.addEventListener('blur', () => { alvo.contentEditable = 'false'; aoFim(alvo.innerText.replace(/\s+$/, '')); }, { once: true });
}

/* ---------- recado, lista, foto ---------- */
const RISCO = '<svg aria-hidden="true" viewBox="0 0 28 28"><path d="M3 4L25 2 24 25 2 24 3 3"/><path d="M5 13l8 9L30-3"/></svg>';
function montar(d) {
  const nome = { nota: 'Recado', lista: 'Lista', foto: 'Foto' }[d.tipo];
  const p = papel({ nota: 'nt', lista: 'td', foto: 'po' }[d.tipo], d, nome);
  p.c.style.width = d.w + 'px'; p.style.setProperty('--r', d.r + 'deg');
  fita(p, d.fita);
  const pp = el('div', 'pp'); p.c.append(pp);
  if (d.tipo === 'nota') {
    p.c.style.minHeight = '190px'; pp.style.setProperty('--c', CORES[d.cor || 0]);
    const w = el('div', 'w', d.texto); pp.append(w); vestir(p, modelo(d));
    p.editar = () => editar(w, t => { d.texto = t; if (!t.trim()) return tirar(p, true); w.textContent = t; ajeitar(p); salvar(); });
  } else if (d.tipo === 'lista') {
    p.c.style.minHeight = '200px'; if (d.cor != null) pp.style.setProperty('--c', CORES[d.cor]);
    p.classList.toggle('hz', (d.w || 0) >= 460); linhas(p, pp);
  } else {
    p.c.style.height = d.h + 'px';
    const im = el('img'); im.alt = d.texto || 'Foto'; im.draggable = false; im.src = d.arte || 'https://fotos.example/' + d.foto; pp.append(im);
    const c = el('p', '', d.texto); pp.append(c);
    p.editar = () => editar(c, t => { d.texto = t.replace(/\n/g, ' '); c.textContent = d.texto; im.alt = d.texto || 'Foto'; salvar(); });
  }
  por(p, d.x, d.y); return p;
}
function ajeitar(p) { por(p, p.d.x, p.d.y); }
function linhas(p, pp, foco) {
  const d = p.d; pp.replaceChildren();
  const h = el('h2', '', d.texto); pp.append(h);
  p.editar = () => editar(h, t => { d.texto = t.replace(/\n/g, ' ') || 'lista'; h.textContent = d.texto; salvar(); });
  const lis = el('div', 'ls'); pp.append(lis);
  d.tarefas.forEach((x, i) => {
    const l = el('div', 'ln' + (x.f ? ' fe' : '')), b = el('button'), s = el('span', '', x.t);
    b.innerHTML = RISCO; b.setAttribute('aria-label', 'Marcar ' + x.t); b.setAttribute('aria-pressed', x.f);
    b.onclick = () => { x.f = !x.f; l.classList.toggle('fe', x.f); b.setAttribute('aria-pressed', x.f); salvar(); };
    s.editar = () => {
      let mais = false;
      s.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); mais = !!s.innerText.trim(); s.blur(); } };
      editar(s, t => { x.t = t.replace(/\n/g, ' ').trim(); if (!x.t) d.tarefas.splice(d.tarefas.indexOf(x), 1); else if (mais) d.tarefas.splice(d.tarefas.indexOf(x) + 1, 0, { t: '', f: false });
        const prox = mais ? d.tarefas.findIndex(y => !y.t) : -1; linhas(p, pp, prox); salvar(); });
    };
    l.append(b, s); lis.append(l);
    if (i === foco) setTimeout(s.editar);
  });
  const m = el('button', 'mais', '+ item'); m.onclick = () => { d.tarefas.push({ t: '', f: false }); linhas(p, pp, d.tarefas.length - 1); }; pp.append(m);
  rasgar(pp, 7 + d.id.length * 31); if (p.isConnected) ajeitar(p);
}
function vaga(w, h) {                    // procura o canto da parede com menos papel por baixo
  const rs = [...st.querySelectorAll('.it')].map(p => [p.offsetLeft, p.offsetTop, p.offsetWidth, p.offsetHeight]);
  let m = [1e12, 700, 300];
  for (let y = 40; y <= 890 - h; y += 45) for (let x = 24; x <= SW - w - 24; x += 45) {
    let s = 0; for (const [a, b, c, e] of rs) s += Math.max(0, Math.min(x + w, a + c) - Math.max(x, a)) * Math.max(0, Math.min(y + h, b + e) - Math.max(y, b));
    if (s < m[0]) m = [s, x, y];
  }
  return m;
}
function criar(extra, h) {
  const n = E.itens.length + E.lixo.length, w = extra.w || 250, v = vaga(w, h);
  const d = Object.assign({ id: novoId(), x: v[1], y: v[2], z: ++E.z, r: [-3, 2, -1.5, 3.5][n % 4], w, fita: n % 5, texto: '' }, extra);
  E.itens.push(d); const p = montar(d); salvar(); return p;
}
const recado = (t = '') => { const g = E.gosto || {}, m = APOSENTADOS.includes(g.modelo) ? 'postit' : modelo(g); return criar({ tipo: 'nota', modelo: m, cor: g.cor ?? E.itens.filter(i => i.tipo === 'nota').length % 4, texto: t, w: 262 }, 240); };

/* ---------- seletor de modelos ---------- */
function fecharModelos() { $('#mod').hidden = true; }
function escolherModelo(p) {             // sem p: cria um recado novo; com p: troca o modelo dele
  const c = $('#mod'), g = E.gosto || (E.gosto = { modelo: 'postit', cor: 0 }); let cor = p ? p.d.cor || 0 : g.cor || 0;
  const cores = el('div', 'co'), gr = el('div', 'mg'); c.replaceChildren(el('h2', '', p ? 'Trocar o modelo' : 'Escolha o recado'), cores, gr);
  CORES.forEach((v, i) => { const b = el('button'); b.style.setProperty('--c', v); b.setAttribute('aria-label', 'Cor ' + NCORES[i]); b.setAttribute('aria-pressed', i === cor);
    b.onclick = () => { cor = i; [...cores.children].forEach((x, j) => x.setAttribute('aria-pressed', i === j)); gr.style.setProperty('--c', v); if (p) { p.d.cor = i; p.querySelector('.pp').style.setProperty('--c', v); salvar(); } }; cores.append(b); });
  gr.style.setProperty('--c', CORES[cor]);
  for (const m in MODELOS) {
    if (APOSENTADOS.includes(m)) continue;
    const b = el('button'), mi = el('span', 'nt mini'), so = el('span', 'so'), pp = el('span', 'pp'); pp.append(el('span', 'w', 'oi!')); so.append(pp); mi.append(so); vestir(mi, m);
    b.append(mi, el('span', 'nm', MODELOS[m][0])); b.setAttribute('aria-pressed', p ? modelo(p.d) === m : modelo(g) === m);
    b.onclick = () => { E.gosto = { modelo: m, cor }; fecharModelos(); if (p) { p.d.modelo = m; vestir(p, m); assentar(p); salvar(); } else recado().editar(); };
    gr.append(b);
  }
  c.hidden = false; (gr.querySelector('[aria-pressed=true]') || gr.firstChild).focus();
}

/* ---------- lixeira ---------- */
let tAviso;
function tirar(p, vazio) {
  const d = p.d, i = E.itens.indexOf(d); if (i < 0) return;
  E.itens.splice(i, 1);
  if (vazio) { p.remove(); return salvar(); }
  d.em = Date.now(); E.lixo.unshift(d); p.classList.add('some'); setTimeout(() => p.remove(), 280); salvar();
  $('#aviso span').textContent = { nota: 'Recado jogado fora.', lista: 'Lista jogada fora.', foto: 'Foto jogada fora.' }[d.tipo];
  $('#aviso').hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => $('#aviso').hidden = true, 8000);
}
function devolver(d) { const i = E.lixo.indexOf(d); if (i < 0) return; E.lixo.splice(i, 1); delete d.em; d.z = ++E.z; E.itens.push(d); montar(d); $('#aviso').hidden = true; salvar(); }
function apagar(lista) {
  for (const d of lista) { E.lixo.splice(E.lixo.indexOf(d), 1); if (d.foto) falar({ t: 'apagarFoto', nome: d.foto }); }
  if (lista.length) gravar();
}
const faxina = () => apagar(E.lixo.filter(d => Date.now() - d.em > 7 * 864e5));
$('#aviso button').onclick = () => devolver(E.lixo[0]);

/* ---------- arrastar ---------- */
let q = null;
const noCesto = e => e.clientX > q.cx && e.clientY > q.cy && e.clientX < innerWidth + 60;
st.addEventListener('pointerdown', e => {
  const p = e.target.closest('.it'); fecharMenu(); if (!p || e.button) return;
  const alca = e.target.classList.contains('al') ? 'al' : e.target.classList.contains('la') ? 'la' : '';
  if (!alca && e.target.closest('[contenteditable=plaintext-only],button')) return;
  if (alca) e.preventDefault();
  q = { p, alca, id: e.pointerId, x: e.clientX, y: e.clientY, l: p.offsetLeft, t: p.offsetTop, w: p.offsetWidth, h: p.offsetHeight, e: p.d.e || 1, dw: p.d.w || (p.d === E.hoje ? LHOJE : LCAL), mexeu: false };
});
st.addEventListener('pointermove', e => {
  if (!q || e.pointerId !== q.id) return;
  const { p } = q;
  if (!q.mexeu) {
    if (Math.hypot(e.clientX - q.x, e.clientY - q.y) < (q.alca ? 2 : 5)) return;
    q.mexeu = true; p.setPointerCapture(e.pointerId); frente(p); p.classList.add('up'); if (q.alca) p.classList.add('dim');
    const r = $('#cesto').getBoundingClientRect(); q.cx = r.left - 30; q.cy = r.top - 60;
    if (!q.alca && p.d !== E.cal && p.d !== E.hoje) document.body.classList.add('solta');
  }
  q.dx = (e.clientX - q.x) / k; q.dy = (e.clientY - q.y) / k;
  if (q.alca === 'al') tamanho(p, q.e * ((q.w + q.dx) / q.w + (q.h + q.dy) / q.h) / 2);
  else if (q.alca) {
    const [a, b] = p.d === E.cal ? [560, 1300] : p.d === E.hoje ? [330, 1000] : p.d.tipo === 'lista' ? [200, 1300] : [170, 620];
    p.d.w = Math.round(Math.max(a, Math.min(b, q.dw + q.dx / q.e))); p.c.style.width = p.d.w + 'px'; p.classList.toggle('hz', p.d.tipo === 'lista' && p.d.w >= 460);
    if ((p.d === E.cal || p.d === E.hoje) && !q.pinta) { q.pinta = true; requestAnimationFrame(() => { if (q) q.pinta = false; p.d === E.cal ? desenhar() : folhaDia(); }); }
  }
  else { p.style.translate = q.dx + 'px ' + q.dy + 'px'; const c = noCesto(e); if (c !== q.em) $('#cesto').classList.toggle('em', q.em = c); }
});
function soltar(e) {
  if (!q) return; const { p, mexeu, alca, dx, dy } = q, cesto = mexeu && !alca && noCesto(e), l = q.l, t = q.t; q = null;
  document.body.classList.remove('solta'); $('#cesto').classList.remove('em'); p.classList.remove('up', 'dim');
  if (!mexeu) return;
  if (alca) { if (p.d === E.cal) desenhar(); else if (p.d === E.hoje) folhaDia(); assentar(p); return salvar(); }
  p.style.translate = ''; const x = l + dx, y = t + dy; por(p, x, y, true);
  const fixo = p.d === E.cal || p.d === E.hoje, w = p.offsetWidth, h = p.offsetHeight;
  const dentro = Math.max(0, Math.min(SW, x + w) - Math.max(0, x)) * Math.max(0, Math.min(900, y + h) - Math.max(0, y)) / (w * h);
  if (!fixo && e.type === 'pointerup' && (cesto || dentro < .5)) { p.d.x = Math.max(0, Math.min(SW - w, x)); p.d.y = Math.max(16, Math.min(880 - h, y)); return tirar(p); }
  assentar(p); salvar();
}
st.addEventListener('pointerup', soltar); st.addEventListener('pointercancel', soltar);
st.addEventListener('dblclick', e => {
  const p = e.target.closest('.it'); if (!p || e.target.closest('button')) return;
  const s = e.target.closest('.ln span'); if (s) return s.editar();
  if (p.editar) p.editar();
});

/* ---------- menu do papel ---------- */
function fecharMenu() { $('#menu').hidden = true; }
addEventListener('contextmenu', e => {
  e.preventDefault(); const p = e.target.closest && e.target.closest('.it'); fecharMenu(); if (!p) return;
  const m = $('#menu'), meu = E.itens.includes(p.d); m.replaceChildren();
  if (meu && p.d.tipo !== 'foto') { const c = el('div'); CORES.forEach((cor, i) => { const b = el('button'); b.style.setProperty('--c', cor); b.setAttribute('aria-label', 'Cor ' + NCORES[i]); b.onclick = () => { p.d.cor = i; p.querySelector('.pp').style.setProperty('--c', cor); fecharMenu(); salvar(); }; c.append(b); }); m.append(c); }
  for (const [t, f] of [['Maior', 1.15], ['Menor', 1 / 1.15], ['Tamanho original', 0]]) { const b = el('button', '', t); b.onclick = () => { if (!f && (p.d === E.cal || p.d === E.hoje)) { delete p.d.w; p.c.style.width = (p.d === E.cal ? LCAL : LHOJE) + 'px'; desenhar(); } mudarTamanho(p, f ? (p.d.e || 1) * f : 1); if (!f) fecharMenu(); }; m.append(b); }
  if (p.d.tipo === 'lista') { const h = p.d.w >= 460, b = el('button', '', h ? 'Deixar na vertical' : 'Deixar na horizontal');
    b.onclick = () => { fecharMenu(); p.d.w = h ? 262 : Math.min(1000, Math.max(520, 250 * Math.min(4, Math.ceil(p.d.tarefas.length / 2)))); p.c.style.width = p.d.w + 'px'; p.classList.toggle('hz', !h); assentar(p); salvar(); }; m.append(b); }
  if (p.d.tipo === 'nota') { const b = el('button', '', 'Trocar o modelo'); b.onclick = () => { fecharMenu(); escolherModelo(p); }; m.append(b); }
  const a = el('button', '', { nota: 'Editar texto', lista: 'Editar título', foto: 'Editar legenda' }[p.d.tipo]); a.onclick = () => { fecharMenu(); p.editar(); };
  const x = el('button', '', 'Jogar fora'); x.onclick = () => { fecharMenu(); tirar(p); };
  if (meu) m.append(a, x); m.hidden = false; m.style.left = Math.min(e.clientX, innerWidth - m.offsetWidth - 8) + 'px'; m.style.top = Math.min(e.clientY, innerHeight - baixo - m.offsetHeight - 8) + 'px';
});
addEventListener('pointerdown', e => { if (!e.target.closest('#menu')) fecharMenu(); if (!e.target.closest('#mod,#bn')) fecharModelos(); });
addEventListener('keydown', e => {
  const a = document.activeElement, escrevendo = a && (a.isContentEditable || a.tagName === 'INPUT');
  if (e.key === 'Escape') { if (escrevendo && a.isContentEditable) return a.blur(); if (!$('#jan').hidden) return fechar(); if (!$('#mod').hidden) return fecharModelos(); fecharMenu(); return falar({ t: 'baixar' }); }
  if (escrevendo) return;
  if (e.ctrlKey && e.key.toLowerCase() === 'z' && E.lixo[0]) { e.preventDefault(); return devolver(E.lixo[0]); }
  const p = a && a.classList.contains('it') ? a : null; if (!p) return;
  const m = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
  if (m) { e.preventDefault(); por(p, p.offsetLeft + m[0], p.offsetTop + m[1]); p.d.x = p.offsetLeft; p.d.y = p.offsetTop; salvar(); }
  else if (e.key === '+' || e.key === '=' || e.key === '-') { e.preventDefault(); mudarTamanho(p, (p.d.e || 1) * (e.key === '-' ? 1 / 1.1 : 1.1)); }
  else if (e.key === 'Enter' && p.editar) { e.preventDefault(); p.editar(); }
  else if (e.key === 'Delete' && E.itens.includes(p.d)) tirar(p);
});

/* ---------- fotos ---------- */
async function foto(f) {
  if (!f || !/^image\/(png|jpeg|webp|gif|bmp)$/.test(f.type)) return;
  let bm; try { bm = await createImageBitmap(f); } catch (_) { return recadoAviso('Não consegui abrir essa imagem.'); }
  const s = Math.min(1, 1000 / Math.max(bm.width, bm.height)), c = el('canvas'); c.width = Math.max(1, Math.round(bm.width * s)); c.height = Math.max(1, Math.round(bm.height * s));
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bm, 0, 0, c.width, c.height);
  const prop = Math.max(.55, Math.min(1.5, bm.height / bm.width)), w = prop < .85 ? 290 : 226, id = novoId();
  esperando.set(id, { w, h: Math.round((w - 26) * prop + 71) });
  falar({ t: 'foto', id, b64: c.toDataURL('image/jpeg', .88).split(',')[1] });
}
const esperando = new Map();
const fotos = l => [...l].forEach(foto);
$('#fi').onchange = e => { fotos(e.target.files); e.target.value = ''; };
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); fotos(e.dataTransfer.files); });
addEventListener('paste', e => {
  const a = document.activeElement; if (e.clipboardData.files.length) { e.preventDefault(); return fotos(e.clipboardData.files); }
  if (a.isContentEditable || a.tagName === 'INPUT') return; const t = e.clipboardData.getData('text/plain').trim(); if (t) recado(t.slice(0, 600));
});

/* ---------- agenda ---------- */
const obra = new Worker('agenda.js', { type: 'module' });
let cache = {}, pedidos = new Set(), agendas = [], falha = false, ultima = 0, lido = false;
obra.onmessage = ({ data: m }) => {
  if (m.lido) { cache = {}; pedidos.clear(); lido = true; return desenhar(); }
  if (m.chave) { cache[m.chave] = m.dias; pedidos.delete(m.chave); return desenhar(); }
  if (m.erro) recadoAviso('Uma das agendas veio em um formato que não consegui ler.');
};
function eventosDe(d) {
  const c = d.getFullYear() + '-' + d.getMonth();
  if (!cache[c]) { if (lido && !pedidos.has(c)) { pedidos.add(c); obra.postMessage({ chave: c, de: +new Date(d.getFullYear(), d.getMonth(), 1), ate: +new Date(d.getFullYear(), d.getMonth() + 1, 1) }); } return []; }
  return cache[c][chave(d)] || [];
}
const feriados = {};
function feriado(d) {
  const a = d.getFullYear();
  if (!feriados[a]) {
    const f = feriados[a] = { '1-1': 'Ano Novo', '4-21': 'Tiradentes', '5-1': 'Trabalho', '9-7': 'Independência', '10-12': 'Aparecida', '11-2': 'Finados', '11-15': 'República', '11-20': 'Consciência', '12-25': 'Natal' };
    const g = a % 19, c = a / 100 | 0, h = (c - (c >> 2) - ((8 * c + 13) / 25 | 0) + 19 * g + 15) % 30, i = h - (h / 28 | 0) * (1 - (29 / (h + 1) | 0) * ((21 - g) / 11 | 0)), j = (a + (a >> 2) + i + 2 - c + (c >> 2)) % 7, l = i - j, m = 3 + ((l + 40) / 44 | 0), dia = l + 28 - 31 * (m >> 2);
    const s = new Date(a, m - 1, dia - 2); f[(s.getMonth() + 1) + '-' + s.getDate()] = 'Sexta Santa';
  }
  return feriados[a][(d.getMonth() + 1) + '-' + d.getDate()];
}

/* ---------- calendário e folha do dia ---------- */
let hoje = so(new Date()), mes = new Date(hoje.getFullYear(), hoje.getMonth(), 1), sel = null, folha, cal, hj, tVolta;
const SETA = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 4L7 12l8 8' : 'M9 4l8 8-8 8'}"/></svg>`;
function fixos() {
  cal = papel('cal', E.cal, 'Calendário'); cal.style.setProperty('--r', '-.7deg'); cal.c.style.cssText += `width:${E.cal.w || LCAL}px;height:800px`;
  const sp = el('div'); sp.id = 'sp'; const pp = el('div', 'pp'); pp.style.setProperty('--c', '#fbfaf6');
  const im = el('img'); im.src = 'capa.png'; im.alt = ''; im.draggable = false; folha = el('div', 'fo'); pp.append(im, folha); cal.c.append(sp, pp);
  let tr = 0; cal.addEventListener('wheel', e => { e.preventDefault(); if (Date.now() - tr < 350 || Math.abs(e.deltaY) < 8) return; tr = Date.now(); irMes(e.deltaY > 0 ? 1 : -1); }, { passive: false });
  hj = papel('hj', E.hoje, 'Agenda do dia'); hj.style.setProperty('--r', '1.3deg'); hj.c.style.cssText += `width:${E.hoje.w || LHOJE}px;height:392px`; fita(hj, 1, 130); hj.c.firstChild.style.setProperty('--l', '26%');
  hj.c.append(el('div', 'pp')); rasgar(hj.c.lastChild, 7);
  por(cal, E.cal.x, E.cal.y); por(hj, E.hoje.x, E.hoje.y);
}
function voltaSozinho() { clearTimeout(tVolta); tVolta = setTimeout(voltarHoje, 5 * 6e4); }
function voltarHoje() { sel = null; const m = new Date(hoje.getFullYear(), hoje.getMonth(), 1); clearTimeout(tVolta); if (+m !== +mes) mudarPara(m); else desenhar(); }
function irMes(n) { mudarPara(new Date(mes.getFullYear(), mes.getMonth() + n, 1)); voltaSozinho(); }
function mudarPara(m) {
  const vai = m > mes, velha = folha.cloneNode(true); mes = m;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  velha.classList.add('vira'); velha.inert = true; desenhar();
  if (calmo) return;
  if (!vai) { velha.replaceChildren(...[...folha.cloneNode(true).childNodes]); }
  folha.parentNode.append(velha);
  const a = velha.animate([{ transform: 'perspective(5000px) rotateX(0)' }, { transform: 'perspective(5000px) rotateX(90deg)' }], { duration: 340, easing: 'ease-in', direction: vai ? 'normal' : 'reverse' });
  a.onfinish = a.oncancel = () => velha.remove();
}
function desenhar() {
  if (!folha) return;
  const a = mes.getFullYear(), m = mes.getMonth(), longe = a !== hoje.getFullYear() || m !== hoje.getMonth();
  const top = el('div', 'mh'), bt = (c, h, f, r) => { const b = el('button', c); if (r) { b.innerHTML = h; b.setAttribute('aria-label', r); } else b.textContent = h; b.onclick = f; return b; };
  top.append(bt('se', SETA(-1), () => irMes(-1), 'Mês anterior'), bt('me', MESES[m], () => escolher(a)), bt('se', SETA(1), () => irMes(1), 'Próximo mês'));
  if (longe) top.append(bt('vo', 'voltar pra hoje', voltarHoje));
  top.append(bt('an', String(a), () => escolher(a)));
  const g = el('div', 'gr'); SEM.forEach(s => g.append(el('em', '', s.slice(0, 3))));
  const ini = mes.getDay(), n = new Date(a, m + 1, 0).getDate(), sems = Math.ceil((ini + n) / 7), alt = Math.floor(414 / sems), casa = ((E.cal.w || LCAL) - 28) / 7;
  let cheio = false; for (let d = 1; d <= n; d++) cheio = cheio || eventosDe(new Date(a, m, d)).length > 2;   // dia lotado pede letra menor
  const letra = Math.max(13, Math.min(cheio ? 14.8 : 17, 14 + (casa - 87) / 14)), linhas = Math.max(2, Math.floor((alt - 24) / (letra * 1.16 + 2))), comHora = casa > 118;
  g.style.setProperty('--h', alt + 'px'); g.style.setProperty('--fs', letra.toFixed(1) + 'px');
  for (let i = 0; i < ini; i++) g.append(el('div', 'va'));
  for (let d = 1; d <= n; d++) {
    const D = new Date(a, m, d), f = feriado(D), ev = eventosDe(D);
    const b = el('button', [D.getDay() ? '' : 'do', f ? 'fe' : '', D < hoje ? 'pa' : '', +D === +hoje ? 'hj0' : '', sel && +sel === +D ? 'se' : ''].join(' ')); b.append(el('b', '', String(d)));
    const txt = ev.map(x => [(comHora && !x.d && x.i >= +D ? hm(x.i) + ' ' : '') + x.t, '']);
    if (f && !ev.some(x => x.d && x.t.toLowerCase().includes(f.toLowerCase()))) txt.unshift([f, 'fr']);
    const mostra = txt.length > linhas ? linhas - 1 : txt.length;           // sobra uma linha para o "+3"
    b.style.setProperty('--n', txt.length === 1 ? linhas : 1);              // evento sozinho usa o quadrado todo
    txt.slice(0, mostra).forEach(([t, c]) => b.append(el('small', c + (txt.length > 1 ? ' um' : ''), t)));
    if (txt.length > mostra) b.append(el('small', 'ma', '+' + (txt.length - mostra)));
    b.setAttribute('aria-label', `${d} de ${MESES[m]}` + (txt.length ? ': ' + txt.map(t => t[0]).join(', ') : ''));
    b.onclick = () => { sel = +D === +hoje ? null : D; desenhar(); if (sel) voltaSozinho(); };
    g.append(b);
  }
  for (let i = ini + n; i % 7; i++) g.append(el('div', 'va'));
  folha.replaceChildren(top, g, proximos(longe)); folhaDia();
}
// Embaixo do mês, o que vem pela frente com o nome inteiro. Folheando outro mês, os eventos dele.
function proximos(longe) {
  const duas = (E.cal.w || LCAL) >= 920, max = duas ? 8 : 4, c = el('div', 'pr' + (duas ? ' duas' : '')), l = [], de = longe ? mes : hoje, fim = longe ? new Date(mes.getFullYear(), mes.getMonth() + 1, 1) : so(hoje, 30), vistos = new Set();
  for (let D = de; D < fim && l.length < max; D = so(D, 1)) for (const x of eventosDe(D)) {
    const id = x.t + x.i; if (vistos.has(id) || l.length >= max || (!longe && !x.d && x.f <= Date.now())) continue;
    vistos.add(id); l.push([D, x]);
  }
  c.append(el('h3', '', longe ? 'Em ' + MESES[mes.getMonth()] : 'Próximos eventos'));
  if (!agendas.length) c.append(el('p', '', 'Conecte sua agenda para ver os eventos aqui.'));
  else if (!l.length) c.append(el('p', '', !lido || pedidos.size ? 'Carregando...' : longe ? 'Nada marcado neste mês.' : 'Nada marcado nos próximos 30 dias.'));
  const lista = el('div', 'lp'); if (l.length) c.append(lista);
  for (const [D, x] of l) {
    const n = Math.round((D - hoje) / 864e5), b = el('button', n === 0 ? 'ja' : ''), q = n === 0 ? 'hoje' : n === 1 ? 'amanhã' : `${SEM[D.getDay()].slice(0, 3)}, ${D.getDate()}/${D.getMonth() + 1}`;
    b.append(el('span', '', q), el('span', '', x.d ? 'dia todo' : +D > x.i ? 'segue' : hm(x.i)), el('strong', '', x.t)); b.title = x.t;
    b.onclick = () => { sel = +D === +hoje ? null : D; desenhar(); if (sel) voltaSozinho(); }; lista.append(b);
  }
  return c;
}
function escolher(ano) {
  const o = folha.querySelector('.ms'); if (o) return o.remove();
  const c = el('div', 'ms');
  const enche = y => { c.replaceChildren(); [[-1, String(y - 1)], [0, String(y)], [1, String(y + 1)]].forEach(([n, t]) => { const b = el('button', n ? '' : 'at', t); b.onclick = () => n ? enche(y + n) : c.remove(); c.append(b); });
    MESES.forEach((t, i) => { const b = el('button', y === mes.getFullYear() && i === mes.getMonth() ? 'at' : '', t.slice(0, 3)); b.setAttribute('aria-label', t + ' de ' + y); b.onclick = () => { const d = new Date(y, i, 1); if (+d === +mes) c.remove(); else { mudarPara(d); voltaSozinho(); } }; c.append(b); }); };
  enche(ano); folha.append(c);
}
function linhaEvento(x, D) {
  const agora = Date.now(), p = el('p', (x.f <= agora && +D <= +hoje && !x.d ? 'ok ' : '') + (x.d ? 'dt' : '')), h = el('i', '', x.d ? 'dia todo' : x.i < +D ? 'até ' + hm(x.f) : hm(x.i));
  if (!x.d && x.i < +D) h.style.width = '122px';
  p.title = x.t; p.append(h, x.t); return p;
}
function folhaDia() {
  const pp = hj.c.lastChild, D = sel || hoje, ev = eventosDe(D), f = feriado(D); pp.replaceChildren();
  [46, 176, 306].forEach(y => { const o = el('span', 'ho'); o.style.top = y + 'px'; pp.append(o); });
  pp.append(el('h2', sel ? 'lo' : '', sel ? `${SEM[D.getDay()]}, ${D.getDate()} de ${MESES[D.getMonth()].slice(0, 3)}` : `hoje, ${SEM[D.getDay()]} ${D.getDate()}`));
  const li = el('div', 'li'); pp.append(li);
  if (f) li.append(el('p', 'pe', 'feriado: ' + f));
  const duas = (E.hoje.w || LHOJE) >= 680, umaCol = f ? 5 : 6, cabe = duas ? umaCol + 6 : umaCol; li.classList.toggle('duas', duas);   // larga: segunda coluna para dia cheio
  if (!agendas.length) { li.append(el('p', '', 'sua agenda aparece aqui')); const b = el('button', '', 'conectar Google Agenda'); b.onclick = janAgenda; li.append(b); }
  else if (!ev.length) li.append(el('p', '', lido ? (sel ? 'nada marcado' : 'nada marcado, dia livre') : 'carregando...'));
  else {
    let l = ev; const passou = x => !x.d && x.f <= Date.now();
    if (!sel && ev.length > cabe) l = ev.filter(x => !passou(x)).concat(ev.filter(passou));   // dia cheio: o que falta vem primeiro
    const corta = l.length > cabe ? cabe - 1 : l.length; let livres = umaCol - l.length;               // sobrando linha, nome comprido usa duas
    l.slice(0, corta).forEach(x => { const p = linhaEvento(x, D); li.append(p); if (livres > 0 && p.scrollWidth > p.clientWidth) { p.classList.add('du'); livres--; } });
    if (l.length > corta) { const m = el('button', '', `ver mais ${l.length - corta}`); m.onclick = () => janDia(D, ev); li.append(m); }
  }
  if (sel) { const b = el('button', '', 'voltar pra hoje'); b.onclick = voltarHoje; pp.append(b); }
  else if (agendas.length) { const a = eventosDe(so(hoje, 1)); if (a.length) pp.append(el('p', 'pe', 'amanhã: ' + a[0].t + (a.length > 1 ? ` e mais ${a.length - 1}` : ''))); }
  if (falha && agendas.length) pp.append(el('div', 'av', ultima ? `agenda de ${chave(new Date(ultima)) === chave(new Date()) ? '' : new Date(ultima).getDate() + '/' + (new Date(ultima).getMonth() + 1) + ' '}${hm(ultima)}, sem conexão` : 'sem conexão com a agenda'));
}
function relogio() {
  const h = so(new Date());
  if (+h !== +hoje) { const noMes = mes.getFullYear() === hoje.getFullYear() && mes.getMonth() === hoje.getMonth(); hoje = h; faxina(); atualizarExtras(); if (noMes && !sel && (h.getMonth() !== mes.getMonth() || h.getFullYear() !== mes.getFullYear())) mudarPara(new Date(h.getFullYear(), h.getMonth(), 1)); else desenhar(); }
  else if (!document.activeElement || !hj.contains(document.activeElement)) folhaDia();
  if (periodo() !== luzAgora) luz();
}
let tRel; const ligar = () => { clearInterval(tRel); relogio(); tRel = setInterval(relogio, 30000); };

document.addEventListener('visibilitychange', () => { if (!document.hidden && pronto) { relogio(); } else gravar(); });

/* ---------- janelas ---------- */
let antes;
function abrir(titulo) { const j = $('#jan'); if (j.hidden) antes = document.activeElement; j.replaceChildren(el('h2', '', titulo)); j.setAttribute('aria-label', titulo); j.hidden = false; return j; }
function fechar() { $('#jan').hidden = true; $('#jan').replaceChildren(); if (antes && antes.isConnected) antes.focus(); }
function pe(j, ...bs) { const f = el('footer'); bs.concat([['Fechar', fechar]]).forEach(([t, fn, c]) => { const b = el('button', c, t); b.onclick = fn; f.append(b); }); j.append(f); f.lastChild.focus(); }
function janDia(D, ev) { const j = abrir(`${SEM[D.getDay()]}, ${D.getDate()} de ${MESES[D.getMonth()]}`); ev.forEach(x => { const l = el('div', 'li2'); l.append(el('span', '', `${x.d ? 'Dia todo' : hm(x.i) + ' às ' + hm(x.f)}   ${x.t}`)); j.append(l); }); pe(j); }
function janLixo() {
  const j = abrir('Lixeira'); j.append(el('p', '', E.lixo.length ? 'Os papéis ficam aqui por 7 dias.' : 'Nada por aqui. O que você jogar fora fica guardado por 7 dias.'));
  E.lixo.forEach(d => { const l = el('div', 'li2'), b = el('button', '', 'Devolver à parede'); l.append(el('span', '', { nota: 'Recado: ', lista: 'Lista: ', foto: 'Foto: ' }[d.tipo] + (d.texto || 'sem legenda'))); b.onclick = () => { devolver(d); janLixo(); }; l.append(b); j.append(l); });
  pe(j, ...(E.lixo.length ? [['Esvaziar', () => { const j2 = abrir('Esvaziar a lixeira?'); j2.append(el('p', '', 'Esses papéis serão apagados de vez.')); pe(j2, ['Apagar tudo', () => { apagar(E.lixo.slice()); fechar(); }]); }]] : []));
}
let campo, erro;
function janAgenda() {
  const j = abrir('Google Agenda');
  if (agendas.length) agendas.forEach(a => { const l = el('div', 'li2'), b = el('button', '', 'Desconectar'); l.append(el('span', '', a.nome)); b.onclick = () => falar({ t: 'desconectar', id: a.id }); l.append(b); j.append(l); });
  const o = el('ol'); ['No computador, abra o Google Agenda e entre em Configurações.', 'Na coluna da esquerda, clique no nome da sua agenda.', 'Desça até "Integrar agenda" e copie o "Endereço secreto em formato iCal".', 'Cole aqui embaixo.'].forEach(t => o.append(el('li', '', t))); j.append(o);
  j.append(el('p', '', 'Quem tem esse endereço consegue ler sua agenda. Ele fica criptografado neste computador, e o mural só lê, nunca altera nada.'));
  campo = el('input'); campo.type = 'password'; campo.autocomplete = 'off'; campo.placeholder = 'https://calendar.google.com/calendar/ical/...'; campo.setAttribute('aria-label', 'Endereço secreto em formato iCal'); campo.onkeydown = e => { if (e.key === 'Enter') conectar(); };
  erro = el('p', 'er'); erro.setAttribute('aria-live', 'polite'); j.append(campo, erro);
  pe(j, ['Abrir Google Agenda', () => falar({ t: 'abrirGoogle' })], ['Conectar', conectar, 'pr']); campo.focus();
}
function conectar() { const v = campo.value.trim(); if (!v) { erro.textContent = 'Cole o endereço primeiro.'; return; } erro.textContent = 'Conectando...'; falar({ t: 'conectar', url: v }); }
function recadoAviso(t) { const j = abrir('Mural'); j.append(el('p', '', t)); pe(j); }

/* ---------- barra ---------- */
let tBar; const acorda = () => { $('#bar').classList.remove('off'); clearTimeout(tBar); tBar = setTimeout(() => $('#bar').classList.add('off'), 3500); };
addEventListener('pointermove', acorda); addEventListener('keydown', acorda);
$('#bn').onclick = () => $('#mod').hidden ? escolherModelo() : fecharModelos(); $('#bf').onclick = () => $('#fi').click(); $('#bx').onclick = janLixo; $('#ba').onclick = janAgenda;
$('#bl').onclick = () => { const p = criar({ tipo: 'lista', w: 262, texto: 'nova lista', tarefas: [{ t: '', f: false }] }, 260); p.querySelector('.ln span').editar(); };

/* ---------- conversa com o Windows ---------- */
function comecar(m) {
  if (m.estado) try { const e = JSON.parse(m.estado); if (e && e.v === 1 && Array.isArray(e.itens)) E = Object.assign(inicial(), e); } catch (_) {}
  baixo = (m.baixo || 0) / devicePixelRatio; st.replaceChildren(); fixos(); E.itens.forEach(montar); ajustar(); pronto = true; faxina(); desenhar(); ligar();
}
const REC = {
  inicio: comecar,
  recado: m => { recado(m.texto); gravar(); },
  abrirAgenda: janAgenda,
  foto: m => { const t = esperando.get(m.id); esperando.delete(m.id); if (t && m.nome) criar({ tipo: 'foto', foto: m.nome, w: t.w, h: t.h }, t.h); else recadoAviso('Não consegui guardar a foto.'); },
  agenda: m => {
    agendas = m.agendas; falha = !!m.falha; ultima = m.ultima || 0;
    if (m.textos) { lido = false; obra.postMessage({ textos: m.textos }); }
    if (m.resposta != null && !$('#jan').hidden) { if (m.resposta) { if (erro) erro.textContent = m.resposta; } else agendas.length ? (janAgenda(), erro.textContent = 'Pronto, agenda atualizada.') : janAgenda(); }
    desenhar();
  },
  tela: m => { baixo = (m.baixo || 0) / devicePixelRatio; ajustar(); },
  gravar
};
if (host) host.addEventListener('message', e => { const m = e.data; if (REC[m.t]) REC[m.t](m); });
addEventListener('resize', ajustar);
document.fonts.ready.then(() => { if (pronto) ajustar(); });
falar({ t: 'pronto' });
