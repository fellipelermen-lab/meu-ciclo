import * as db from './db.js';
import { graficoBarras } from './graficos.js';
import {
  esc, pad, dataLocal, somaDias, diffDias, inicioSemana, fmtData, fmtDataLonga,
  fmtHM, fmtRelogio, pct, soma, msData,
} from './util.js';

/* ================= constantes ================= */
const PALETA = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
const TIPOS = [['teoria', 'Teoria'], ['videoaula', 'Videoaula'], ['questoes', 'Questões'], ['revisao', 'Revisão'], ['leiseca', 'Lei seca']];
const nomeTipo = t => (TIPOS.find(x => x[0] === t) || [t, t])[1];
const TIPOS_QUE_ESTUDAM = ['teoria', 'videoaula', 'leiseca'];

const VIEWS = {
  hoje: { t: 'Hoje', ic: 'casa' },
  ciclo: { t: 'Ciclo', ic: 'ciclo' },
  edital: { t: 'Edital', ic: 'lista' },
  revisoes: { t: 'Revisões', ic: 'rev' },
  desempenho: { t: 'Desempenho', ic: 'graf' },
  historico: { t: 'Histórico', ic: 'relogio' },
  ajustes: { t: 'Ajustes', ic: 'eng' },
};
const NAV_MOBILE = ['hoje', 'ciclo', 'edital', 'revisoes', 'desempenho'];

const IC = {
  casa: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  ciclo: '<path d="M20 12a8 8 0 0 1-14.3 4.9M4 12A8 8 0 0 1 18.3 7.1"/><path d="M18.5 3v4.3h-4.3M5.5 21v-4.3h4.3"/>',
  lista: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',
  rev: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/>',
  graf: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  eng: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
  pausa: '<path d="M7 4h3.5v16H7zM13.5 4H17v16h-3.5z" fill="currentColor" stroke="none"/>',
  parar: '<rect x="5" y="5" width="14" height="14" rx="2.5" fill="currentColor" stroke="none"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  lixo: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  lapis: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  cima: '<path d="m6 15 6-6 6 6"/>',
  baixo: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  lua: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  bandeira: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  fogo: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.2 1.2-3.6 2.4-4.6.3 1.6 1.1 2.6 2.1 2.6 0-3 0-5.5.5-8z"/>',
  alvo: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  baixar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ================= estado ================= */
const S = {
  user: null,
  perfil: { ...db.PERFIL_PADRAO },
  materias: [], topicos: [], sessoes: [], revisoes: [],
  view: 'hoje', periodo: '30', histMateria: '', histLimite: 60, abaRev: 'hoje', abertos: new Set(),
};
const app = document.getElementById('app');

/* ================= tema ================= */
function aplicarTema(t) {
  const tema = t === 'claro' ? 'claro' : 'escuro';
  document.documentElement.dataset.theme = tema;
  localStorage.setItem('mc_tema', tema);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = tema === 'claro' ? '#f3f6fc' : '#0a0f1f';
}

/* ================= cronômetro ================= */
const TK = 'mc_timer';
const lerTimer = () => { try { return JSON.parse(localStorage.getItem(TK)); } catch { return null; } };
const gravarTimer = t => (t ? localStorage.setItem(TK, JSON.stringify(t)) : localStorage.removeItem(TK));
const decorrido = (t = lerTimer()) => (t ? Math.floor(((t.acumulado || 0) * 1000 + (t.rodando ? Date.now() - t.inicio : 0)) / 1000) : 0);

function tick() {
  const t = lerTimer();
  const seg = decorrido(t);
  document.querySelectorAll('[data-relogio]').forEach(el => { el.textContent = fmtRelogio(seg); });
  document.title = t ? `${fmtRelogio(seg)} · ${materia(t.materia_id)?.nome || 'Meu Ciclo'}` : 'Meu Ciclo';
}

/* ================= derivados ================= */
const materia = id => S.materias.find(m => m.id === id);
const topico = id => S.topicos.find(t => t.id === id);
const ordenadas = () => [...S.materias].sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0) || a.nome.localeCompare(b.nome));
const noCiclo = () => ordenadas().filter(m => m.no_ciclo !== false);
const topicosDe = mid => S.topicos.filter(t => t.materia_id === mid).sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));

function progressoVolta() {
  const ini = msData(S.perfil.volta_inicio);
  const mapa = {};
  for (const s of S.sessoes) if (msData(s.criado_em) >= ini) mapa[s.materia_id] = (mapa[s.materia_id] || 0) + (s.segundos || 0);
  return mapa;
}
function proximaMateria(prog = progressoVolta()) {
  return noCiclo().find(m => (prog[m.id] || 0) < (m.minutos_ciclo || 0) * 60) || null;
}
function resumoVolta(prog = progressoVolta()) {
  const c = noCiclo();
  const alvo = soma(c, m => (m.minutos_ciclo || 0) * 60);
  const feito = soma(c, m => Math.min(prog[m.id] || 0, (m.minutos_ciclo || 0) * 60));
  return { alvo, feito, p: pct(feito, alvo), completa: c.length > 0 && feito >= alvo };
}
function sequencia() {
  const dias = new Set(S.sessoes.map(s => s.data));
  let d = dataLocal();
  if (!dias.has(d)) d = somaDias(d, -1);
  let n = 0;
  while (dias.has(d)) { n++; d = somaDias(d, -1); }
  return n;
}
const revPendentes = () => S.revisoes.filter(r => !r.feita);

/* ================= util de interface ================= */
function toast(msg, erro = false) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.className = 'mostrar' + (erro ? ' erro' : '');
  clearTimeout(toast._t); toast._t = setTimeout(() => { el.className = ''; }, 2800);
}
function falha(e) { console.error(e); toast('Algo deu errado: ' + (e?.message || e), true); }

function abrirModal(html, aoMontar) {
  const raiz = document.getElementById('modal-raiz');
  raiz.innerHTML = `<div class="modal-fundo" data-a="fechar-modal"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  document.body.classList.add('com-modal');
  aoMontar?.(raiz.querySelector('.modal'));
  raiz.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea')?.focus({ preventScroll: true });
}
function fecharModal() { document.getElementById('modal-raiz').innerHTML = ''; document.body.classList.remove('com-modal'); }

const barra = (p, cor) => `<div class="barra"><span style="width:${Math.min(100, Math.max(0, p))}%;${cor ? `background:${cor}` : ''}"></span></div>`;
const ponto = cor => `<i class="ponto" style="background:${esc(cor)}"></i>`;
const opcoesMaterias = sel => ordenadas().map(m => `<option value="${m.id}" ${m.id === sel ? 'selected' : ''}>${esc(m.nome)}</option>`).join('');

/* ================= inicialização ================= */
async function boot() {
  aplicarTema(localStorage.getItem('mc_tema') || 'escuro');
  try {
    const { user } = await db.iniciar();
    S.user = user;
  } catch (e) {
    app.innerHTML = `<div class="login"><div class="login-card"><h1>Meu Ciclo</h1><p class="erro-txt">Não foi possível conectar ao banco: ${esc(e.message)}</p></div></div>`;
    return;
  }
  if (!S.user) return telaLogin();
  await iniciarApp();
}

async function iniciarApp() {
  app.innerHTML = '<div class="carregando"><div class="spinner"></div></div>';
  try { await carregar(); } catch (e) { falha(e); }
  S.view = lerHash();
  render();
  if (!iniciarApp._ok) {
    iniciarApp._ok = true;
    window.addEventListener('hashchange', () => { S.view = lerHash(); render(); window.scrollTo(0, 0); });
    setInterval(tick, 1000);
  }
}

async function carregar() {
  const d = await db.carregarTudo();
  S.materias = d.materias; S.topicos = d.topicos; S.sessoes = d.sessoes; S.revisoes = d.revisoes;
  S.perfil = { ...db.PERFIL_PADRAO, ...d.perfil };
  if (!Array.isArray(S.perfil.intervalos) || !S.perfil.intervalos.length) S.perfil.intervalos = [1, 7, 30];
  aplicarTema(S.perfil.tema || localStorage.getItem('mc_tema'));
}

function lerHash() { const v = location.hash.replace('#/', '').replace('#', ''); return VIEWS[v] ? v : 'hoje'; }

function telaLogin(msg = '') {
  app.innerHTML = `
  <div class="login">
    <form class="login-card" id="form-login">
      <div class="marca grande">${ic('ciclo')}<span>Meu Ciclo</span></div>
      <p class="sub">Horas líquidas, questões, edital e revisões. Tudo num lugar só.</p>
      <label>E-mail<input type="email" name="email" required autocomplete="email"></label>
      <label>Senha<input type="password" name="senha" required minlength="6" autocomplete="current-password"></label>
      <button class="btn primario largo" type="submit">Entrar</button>
      <button class="btn fantasma largo" type="button" id="btn-cadastrar">Criar minha conta</button>
      <p class="msg ${msg ? 'erro-txt' : ''}" id="login-msg">${esc(msg)}</p>
    </form>
  </div>`;
  const f = document.getElementById('form-login');
  const msgEl = document.getElementById('login-msg');
  const ir = async fn => {
    if (!f.reportValidity()) return;
    msgEl.textContent = 'Aguarde...'; msgEl.className = 'msg';
    try { S.user = await fn(f.email.value.trim(), f.senha.value); await iniciarApp(); }
    catch (e) { msgEl.textContent = e.message; msgEl.className = 'msg erro-txt'; }
  };
  f.addEventListener('submit', e => { e.preventDefault(); ir(db.entrar); });
  document.getElementById('btn-cadastrar').addEventListener('click', () => ir(db.cadastrar));
}

/* ================= layout ================= */
function render() {
  const v = S.view;
  const corpo = ({ hoje: vHoje, ciclo: vCiclo, edital: vEdital, revisoes: vRevisoes, desempenho: vDesempenho, historico: vHistorico, ajustes: vAjustes })[v]();
  app.innerHTML = `
    <aside class="lateral">
      <div class="marca">${ic('ciclo')}<span>Meu Ciclo</span></div>
      <nav>${Object.entries(VIEWS).map(([k, x]) => `<a href="#/${k}" class="${k === v ? 'ativo' : ''}">${ic(x.ic)}<span>${x.t}</span>${k === 'revisoes' ? seloRev() : ''}</a>`).join('')}</nav>
      ${db.MODO_DEMO ? '<div class="aviso-demo">Modo demonstração<br><small>dados só neste navegador</small></div>' : ''}
    </aside>
    <div class="principal">
      <header class="topo">
        <h1>${VIEWS[v].t}</h1>
        <div class="topo-acoes">
          ${pilulaTimer()}
          <button class="btn-ic" data-a="tema" title="Alternar tema" aria-label="Alternar tema">${ic(document.documentElement.dataset.theme === 'claro' ? 'lua' : 'sol')}</button>
          <a class="btn-ic so-mobile ${v === 'ajustes' ? 'ativo' : ''}" href="#/ajustes" aria-label="Ajustes">${ic('eng')}</a>
          <a class="btn-ic so-mobile ${v === 'historico' ? 'ativo' : ''}" href="#/historico" aria-label="Histórico">${ic('relogio')}</a>
        </div>
      </header>
      <main class="conteudo">${corpo}</main>
    </div>
    <nav class="inferior">${NAV_MOBILE.map(k => `<a href="#/${k}" class="${k === v ? 'ativo' : ''}">${ic(VIEWS[k].ic)}<span>${VIEWS[k].t}</span>${k === 'revisoes' ? seloRev() : ''}</a>`).join('')}</nav>`;
  tick();
}

function seloRev() {
  const n = revPendentes().filter(r => r.data_prevista <= dataLocal()).length;
  return n ? `<b class="selo">${n}</b>` : '';
}
function pilulaTimer() {
  const t = lerTimer();
  if (!t || S.view === 'hoje') return '';
  const m = materia(t.materia_id);
  return `<a class="pilula-timer ${t.rodando ? 'rodando' : ''}" href="#/hoje">${m ? ponto(m.cor) : ''}<span data-relogio>${fmtRelogio(decorrido(t))}</span></a>`;
}

/* ================= HOJE ================= */
function vHoje() {
  if (!S.materias.length) return vInicio();
  const hoje = dataLocal();
  const segHoje = soma(S.sessoes.filter(s => s.data === hoje), s => s.segundos);
  const iniSem = inicioSemana(hoje);
  const sem = S.sessoes.filter(s => s.data >= iniSem && s.data <= hoje);
  const segSem = soma(sem, s => s.segundos);
  const meta = (S.perfil.meta_semanal_min || 0) * 60;
  const q = soma(sem, s => s.questoes); const a = soma(sem, s => s.acertos);
  const seq = sequencia();
  const prog = progressoVolta();
  const prox = proximaMateria(prog);
  const vol = resumoVolta(prog);
  const revHoje = revPendentes().filter(r => r.data_prevista <= hoje).sort((x, y) => x.data_prevista.localeCompare(y.data_prevista));
  const h = new Date().getHours();
  const saud = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const nome = (S.perfil.nome || '').split(' ')[0];
  const faltam = S.perfil.data_prova ? diffDias(hoje, S.perfil.data_prova) : null;

  return `
  <section class="saudacao">
    <div>
      <p class="sobre">${fmtData(hoje)}</p>
      <h2>${saud}${nome ? `, ${esc(nome)}` : ''}.</h2>
      ${S.perfil.concurso ? `<p class="suave">${esc(S.perfil.concurso)}</p>` : ''}
    </div>
    ${faltam !== null && faltam >= 0 ? `<div class="contagem"><b>${faltam}</b><span>${faltam === 1 ? 'dia' : 'dias'} para a prova</span></div>` : ''}
  </section>

  <div class="grade-hoje">
    ${cartaoTimer(prox)}
    <section class="cartao proxima">
      <div class="cartao-topo"><h3>${ic('ciclo')} Ciclo</h3><a href="#/ciclo" class="link">Ver ciclo ${ic('seta')}</a></div>
      ${prox ? `
        <p class="rotulo">Próxima matéria</p>
        <div class="prox-nome">${ponto(prox.cor)}<b>${esc(prox.nome)}</b></div>
        <p class="suave">Faltam <b>${fmtHM(Math.max(0, prox.minutos_ciclo * 60 - (prog[prox.id] || 0)))}</b> nesta volta</p>
        ${barra(pct(prog[prox.id] || 0, prox.minutos_ciclo * 60), prox.cor)}`
      : vol.completa ? `<p class="destaque-ok">${ic('check')} Volta completa!</p><button class="btn primario" data-a="nova-volta">Começar nova volta</button>`
      : '<p class="suave">Coloque matérias no ciclo para ver a próxima.</p>'}
      <div class="volta-mini"><span>Volta ${(S.perfil.voltas || 0) + 1}</span><span>${vol.p}%</span></div>
      ${barra(vol.p)}
    </section>
  </div>

  <section class="tiles">
    <div class="tile"><span class="rotulo">Hoje</span><b>${fmtHM(segHoje)}</b><small>líquidas</small></div>
    <div class="tile"><span class="rotulo">Semana</span><b>${fmtHM(segSem)}</b><small>meta ${fmtHM(meta)}</small>${barra(pct(segSem, meta))}</div>
    <div class="tile"><span class="rotulo">Questões na semana</span><b>${q}</b><small>${q ? `${pct(a, q)}% de acerto` : 'nenhuma ainda'}</small></div>
    <div class="tile"><span class="rotulo">Sequência</span><b>${seq} ${seq === 1 ? 'dia' : 'dias'}</b><small>${ic('fogo', 'mini')} seguidos estudando</small></div>
  </section>

  <section class="cartao">
    <div class="cartao-topo"><h3>${ic('rev')} Revisões de hoje</h3><a href="#/revisoes" class="link">Todas ${ic('seta')}</a></div>
    ${revHoje.length ? `<ul class="lista">${revHoje.slice(0, 6).map(itemRevisao).join('')}</ul>${revHoje.length > 6 ? `<p class="suave mais-itens">e mais ${revHoje.length - 6}</p>` : ''}`
      : '<p class="vazio-txt">Nada para revisar hoje. Bom sinal.</p>'}
  </section>

  <section class="cartao">
    <div class="cartao-topo"><h3>${ic('relogio')} Últimos registros</h3><a href="#/historico" class="link">Histórico ${ic('seta')}</a></div>
    ${ultimos(5)}
  </section>`;
}

function cartaoTimer(prox) {
  const t = lerTimer();
  if (t) {
    const m = materia(t.materia_id);
    return `
    <section class="cartao timer ${t.rodando ? 'rodando' : 'pausado'}">
      <div class="cartao-topo"><h3>${ic('relogio')} Cronômetro</h3><span class="estado">${t.rodando ? 'estudando' : 'pausado'}</span></div>
      <div class="timer-materia">${m ? ponto(m.cor) + esc(m.nome) : 'Matéria removida'}</div>
      <div class="relogio" data-relogio>${fmtRelogio(decorrido(t))}</div>
      <div class="timer-botoes">
        ${t.rodando ? `<button class="btn grande" data-a="pausar">${ic('pausa')} Pausar</button>` : `<button class="btn grande primario" data-a="retomar">${ic('play')} Retomar</button>`}
        <button class="btn grande sucesso" data-a="finalizar">${ic('parar')} Finalizar</button>
      </div>
      <button class="link perigo" data-a="descartar">Descartar cronômetro</button>
    </section>`;
  }
  return `
  <section class="cartao timer">
    <div class="cartao-topo"><h3>${ic('relogio')} Cronômetro</h3></div>
    <label class="rotulo" for="timer-materia">O que você vai estudar?</label>
    <select id="timer-materia">${opcoesMaterias(prox?.id || ordenadas()[0]?.id)}</select>
    <div class="relogio parado">00:00:00</div>
    <div class="timer-botoes">
      <button class="btn grande primario" data-a="iniciar">${ic('play')} Iniciar</button>
      <button class="btn grande" data-a="registro">${ic('mais')} Registro manual</button>
    </div>
  </section>`;
}

function vInicio() {
  return `
  <section class="cartao boas-vindas">
    <div class="marca grande">${ic('ciclo')}<span>Meu Ciclo</span></div>
    <h2>Vamos montar seu ciclo de estudos</h2>
    <p class="suave">Cadastre suas matérias e quantas horas cada uma recebe por volta. Depois é só estudar sempre a próxima da fila, sem depender de horário fixo.</p>
    <div class="linha-botoes">
      <button class="btn primario" data-a="materia-nova">${ic('mais')} Adicionar matéria</button>
      ${db.MODO_DEMO ? '<button class="btn" data-a="exemplo">Ver com dados de exemplo</button>' : ''}
    </div>
  </section>`;
}

function ultimos(n) {
  const ss = [...S.sessoes].sort((a, b) => b.data.localeCompare(a.data) || msData(b.criado_em) - msData(a.criado_em)).slice(0, n);
  if (!ss.length) return '<p class="vazio-txt">Nenhum estudo registrado ainda. Inicie o cronômetro ou faça um registro manual.</p>';
  return `<ul class="lista">${ss.map(itemSessao).join('')}</ul>`;
}

function itemSessao(s) {
  const m = materia(s.materia_id);
  const tit = s.topico_id ? topico(s.topico_id)?.titulo : s.assunto;
  return `<li class="item">
    ${ponto(m?.cor || '#888')}
    <div class="item-corpo">
      <b>${esc(m?.nome || 'Matéria removida')}</b>
      <small>${fmtDataLonga(s.data)} · ${nomeTipo(s.tipo)}${tit ? ` · ${esc(tit)}` : ''}</small>
    </div>
    <div class="item-num">
      ${s.segundos ? `<b>${fmtHM(s.segundos)}</b>` : ''}
      ${s.questoes ? `<small>${s.acertos}/${s.questoes} · ${pct(s.acertos, s.questoes)}%</small>` : ''}
    </div>
    <button class="btn-ic peq" data-a="sessao-editar" data-id="${s.id}" aria-label="Editar">${ic('lapis')}</button>
  </li>`;
}

/* ================= CICLO ================= */
function vCiclo() {
  const prog = progressoVolta();
  const vol = resumoVolta(prog);
  const prox = proximaMateria(prog);
  const dentro = noCiclo();
  const fora = ordenadas().filter(m => m.no_ciclo === false);
  const linha = (m, i, lista) => {
    const alvo = (m.minutos_ciclo || 0) * 60; const f = prog[m.id] || 0; const ok = f >= alvo;
    return `<li class="ciclo-item ${prox?.id === m.id ? 'eh-prox' : ''} ${ok && m.no_ciclo !== false ? 'feita' : ''}">
      <span class="faixa" style="background:${esc(m.cor)}"></span>
      <div class="ciclo-corpo">
        <div class="ciclo-linha1">
          <b>${esc(m.nome)}</b>
          ${prox?.id === m.id ? '<span class="tag azul">próxima</span>' : ''}
          ${ok && m.no_ciclo !== false ? `<span class="tag verde">${ic('check', 'mini')} feita</span>` : ''}
        </div>
        ${m.no_ciclo !== false ? `<div class="ciclo-linha2"><small>${fmtHM(f)} de ${fmtHM(alvo)}</small><small>${pct(f, alvo)}%</small></div>${barra(pct(f, alvo), m.cor)}` : '<small class="suave">Fora do ciclo</small>'}
      </div>
      <div class="ciclo-acoes">
        <button class="btn-ic peq" data-a="subir" data-id="${m.id}" ${i === 0 ? 'disabled' : ''} aria-label="Subir">${ic('cima')}</button>
        <button class="btn-ic peq" data-a="descer" data-id="${m.id}" ${i === lista.length - 1 ? 'disabled' : ''} aria-label="Descer">${ic('baixo')}</button>
        <button class="btn-ic peq" data-a="materia-editar" data-id="${m.id}" aria-label="Editar">${ic('lapis')}</button>
      </div>
    </li>`;
  };
  return `
  <section class="cartao volta">
    <div class="volta-cab">
      <div>
        <p class="rotulo">Volta atual</p>
        <h2>Volta ${(S.perfil.voltas || 0) + 1}</h2>
        <p class="suave">Desde ${fmtData(dataLocal(new Date(S.perfil.volta_inicio)))} · ${fmtHM(vol.feito)} de ${fmtHM(vol.alvo)}</p>
      </div>
      <div class="anel" style="--p:${vol.p}"><span>${vol.p}%</span></div>
    </div>
    <div class="linha-botoes">
      <button class="btn ${vol.completa ? 'primario' : ''}" data-a="nova-volta">${ic('bandeira')} ${vol.completa ? 'Começar nova volta' : 'Fechar volta agora'}</button>
      <button class="btn" data-a="materia-nova">${ic('mais')} Matéria</button>
    </div>
    <p class="dica">Estude sempre a <b>próxima</b> da fila. Passou da meta numa matéria? Tudo bem, o excedente fica registrado. Quando todas baterem a meta, comece uma nova volta.</p>
  </section>
  ${S.materias.length ? `
    <section class="cartao"><div class="cartao-topo"><h3>Ordem do ciclo</h3><small class="suave">${dentro.length} matérias · ${fmtHM(vol.alvo)} por volta</small></div>
      <ul class="ciclo-lista">${dentro.map(linha).join('') || '<p class="vazio-txt">Nenhuma matéria no ciclo.</p>'}</ul>
    </section>
    ${fora.length ? `<section class="cartao"><div class="cartao-topo"><h3>Fora do ciclo</h3></div><ul class="ciclo-lista">${fora.map(linha).join('')}</ul></section>` : ''}`
    : vInicio()}`;
}

/* ================= EDITAL ================= */
function vEdital() {
  if (!S.materias.length) return vInicio();
  const total = S.topicos.length;
  const est = S.topicos.filter(t => t.estudado).length;
  const rev = S.topicos.filter(t => t.revisado).length;
  const qst = S.topicos.filter(t => t.questoes).length;
  const statsTop = {};
  for (const s of S.sessoes) if (s.topico_id && s.questoes) {
    const x = statsTop[s.topico_id] ||= { q: 0, a: 0 }; x.q += s.questoes; x.a += s.acertos;
  }
  const cartaoMat = m => {
    const tops = topicosDe(m.id);
    const e = tops.filter(t => t.estudado).length;
    const aberto = S.abertos.has(m.id);
    return `<section class="cartao edital-mat ${aberto ? 'aberto' : ''}">
      <button class="edital-cab" data-a="abrir" data-id="${m.id}" aria-expanded="${aberto}">
        ${ponto(m.cor)}<b>${esc(m.nome)}</b>
        <span class="suave">${e}/${tops.length}</span>
        <span class="edital-pct">${pct(e, tops.length)}%</span>
        ${ic('baixo', 'seta-abrir')}
      </button>
      ${barra(pct(e, tops.length), m.cor)}
      ${aberto ? `
        <div class="legenda-chips"><span><i class="chip on">T</i> teoria</span><span><i class="chip on">R</i> revisado</span><span><i class="chip on">Q</i> questões</span></div>
        <ul class="topicos">${tops.map(t => {
          const st = statsTop[t.id];
          return `<li class="topico ${t.estudado ? 'feito' : ''}">
            <div class="chips">
              ${['estudado', 'revisado', 'questoes'].map((c, i) => `<button class="chip ${t[c] ? 'on' : ''}" data-a="tog" data-id="${t.id}" data-campo="${c}" aria-pressed="${!!t[c]}" title="${['Teoria', 'Revisado', 'Questões'][i]}">${'TRQ'[i]}</button>`).join('')}
            </div>
            <span class="topico-tit" data-a="topico-renomear" data-id="${t.id}">${esc(t.titulo)}</span>
            ${st ? `<small class="topico-q">${pct(st.a, st.q)}% <span class="suave">(${st.q})</span></small>` : ''}
            <button class="btn-ic peq" data-a="topico-apagar" data-id="${t.id}" aria-label="Apagar tópico">${ic('lixo')}</button>
          </li>`;
        }).join('') || '<p class="vazio-txt">Nenhum tópico ainda. Cole abaixo o conteúdo do edital desta matéria.</p>'}</ul>
        <form class="add-topicos" data-materia="${m.id}">
          <textarea name="linhas" rows="3" placeholder="Cole os tópicos do edital, um por linha"></textarea>
          <button class="btn" type="submit">${ic('mais')} Adicionar tópicos</button>
        </form>` : ''}
    </section>`;
  };
  return `
  <section class="tiles tres">
    <div class="tile"><span class="rotulo">Estudados</span><b>${pct(est, total)}%</b><small>${est} de ${total}</small>${barra(pct(est, total))}</div>
    <div class="tile"><span class="rotulo">Revisados</span><b>${pct(rev, total)}%</b><small>${rev} de ${total}</small>${barra(pct(rev, total))}</div>
    <div class="tile"><span class="rotulo">Com questões</span><b>${pct(qst, total)}%</b><small>${qst} de ${total}</small>${barra(pct(qst, total))}</div>
  </section>
  <p class="dica">Toque na matéria para abrir. <b>T</b>, <b>R</b> e <b>Q</b> são marcados sozinhos quando você registra um estudo ligado ao tópico, mas dá para marcar à mão. Toque no nome do tópico para renomear.</p>
  ${ordenadas().map(cartaoMat).join('')}`;
}

/* ================= REVISÕES ================= */
function itemRevisao(r) {
  const m = materia(r.materia_id);
  const hoje = dataLocal();
  const atraso = !r.feita && r.data_prevista < hoje ? diffDias(r.data_prevista, hoje) : 0;
  return `<li class="item">
    ${ponto(m?.cor || '#888')}
    <div class="item-corpo">
      <b>${esc(r.titulo || topico(r.topico_id)?.titulo || m?.nome || '')}</b>
      <small>${esc(m?.nome || '')} · ${r.etapa}ª revisão · ${r.feita ? `feita ${fmtDataLonga(r.feita_em || r.data_prevista).toLowerCase()}` : fmtDataLonga(r.data_prevista)}${atraso ? ` <span class="atraso">${atraso} ${atraso === 1 ? 'dia' : 'dias'} de atraso</span>` : ''}</small>
    </div>
    ${r.feita ? `<button class="btn peq" data-a="rev-desfazer" data-id="${r.id}">Desfazer</button>` : `
    <div class="item-botoes">
      <button class="btn-ic peq" data-a="rev-adiar" data-id="${r.id}" title="Adiar 1 dia" aria-label="Adiar 1 dia">+1</button>
      <button class="btn peq" data-a="rev-registrar" data-id="${r.id}" title="Registrar tempo">${ic('relogio', 'mini')}</button>
      <button class="btn peq sucesso" data-a="rev-feita" data-id="${r.id}">${ic('check', 'mini')} Feita</button>
    </div>`}
  </li>`;
}

function vRevisoes() {
  const hoje = dataLocal();
  const pend = revPendentes();
  const grupos = {
    hoje: pend.filter(r => r.data_prevista <= hoje).sort((a, b) => a.data_prevista.localeCompare(b.data_prevista)),
    proximas: pend.filter(r => r.data_prevista > hoje).sort((a, b) => a.data_prevista.localeCompare(b.data_prevista)),
    feitas: S.revisoes.filter(r => r.feita).sort((a, b) => (b.feita_em || '').localeCompare(a.feita_em || '')).slice(0, 80),
  };
  const nomes = { hoje: 'Para hoje e atrasadas', proximas: 'Próximas', feitas: 'Feitas' };
  const aba = S.abaRev;
  const lista = grupos[aba];
  let corpo;
  if (aba === 'proximas' && lista.length) {
    const porDia = {};
    lista.forEach(r => { (porDia[r.data_prevista] ||= []).push(r); });
    corpo = Object.entries(porDia).slice(0, 30).map(([d, rs]) => `<h4 class="dia">${fmtDataLonga(d)} <small>${rs.length}</small></h4><ul class="lista">${rs.map(itemRevisao).join('')}</ul>`).join('');
  } else {
    corpo = lista.length ? `<ul class="lista">${lista.map(itemRevisao).join('')}</ul>` : `<p class="vazio-txt">${aba === 'hoje' ? 'Tudo em dia por aqui.' : 'Nada por enquanto.'}</p>`;
  }
  return `
  <div class="abas">${Object.keys(grupos).map(k => `<button class="aba ${k === aba ? 'ativa' : ''}" data-a="aba-rev" data-id="${k}">${nomes[k]} <small>${k === 'feitas' ? '' : grupos[k].length}</small></button>`).join('')}</div>
  <section class="cartao">${corpo}</section>
  <p class="dica">Ao registrar um estudo de teoria, videoaula ou lei seca, as revisões são agendadas sozinhas em ${S.perfil.intervalos.join(', ')} dias. Você muda esses intervalos em Ajustes.</p>`;
}

/* ================= DESEMPENHO ================= */
function vDesempenho() {
  const hoje = dataLocal();
  const per = S.periodo;
  const primeira = S.sessoes.reduce((m, s) => (s.data < m ? s.data : m), hoje);
  const ini = per === 'tudo' ? primeira : somaDias(hoje, -(Number(per) - 1));
  const ss = S.sessoes.filter(s => s.data >= ini && s.data <= hoje);
  const dias = diffDias(ini, hoje) + 1;
  const tot = soma(ss, s => s.segundos);
  const q = soma(ss, s => s.questoes); const a = soma(ss, s => s.acertos);
  const diasEstudados = new Set(ss.map(s => s.data)).size;

  const porData = {};
  ss.forEach(s => { porData[s.data] = (porData[s.data] || 0) + s.segundos; });
  let pontos = [];
  if (dias <= 92) {
    for (let i = 0; i < dias; i++) {
      const d = somaDias(ini, i);
      pontos.push({ rotulo: fmtData(d, false), valor: porData[d] || 0, dica: `${fmtData(d)}: ${fmtHM(porData[d] || 0)}` });
    }
  } else {
    const semanas = {};
    ss.forEach(s => { const w = inicioSemana(s.data); semanas[w] = (semanas[w] || 0) + s.segundos; });
    for (let w = inicioSemana(ini); w <= hoje; w = somaDias(w, 7)) {
      pontos.push({ rotulo: fmtData(w, false), valor: semanas[w] || 0, dica: `Semana de ${fmtData(w, false)}: ${fmtHM(semanas[w] || 0)}` });
    }
  }

  const porMat = ordenadas().map(m => {
    const x = ss.filter(s => s.materia_id === m.id);
    return { m, seg: soma(x, s => s.segundos), q: soma(x, s => s.questoes), a: soma(x, s => s.acertos) };
  }).filter(x => x.seg || x.q).sort((x, y) => y.seg - x.seg);
  const maxSeg = Math.max(1, ...porMat.map(x => x.seg));

  const porTipo = TIPOS.map(([k, n]) => ({ n, seg: soma(ss.filter(s => s.tipo === k), s => s.segundos) })).filter(x => x.seg);

  return `
  <div class="filtros">${[['7', '7 dias'], ['30', '30 dias'], ['90', '90 dias'], ['tudo', 'Tudo']].map(([k, n]) => `<button class="aba ${k === per ? 'ativa' : ''}" data-a="periodo" data-id="${k}">${n}</button>`).join('')}</div>
  <section class="tiles">
    <div class="tile"><span class="rotulo">Horas líquidas</span><b>${fmtHM(tot)}</b><small>${diasEstudados} de ${dias} dias estudados</small></div>
    <div class="tile"><span class="rotulo">Média por dia</span><b>${fmtHM(tot / dias)}</b><small>no período</small></div>
    <div class="tile"><span class="rotulo">Questões</span><b>${q}</b><small>${a} acertos</small></div>
    <div class="tile"><span class="rotulo">Acerto geral</span><b>${q ? pct(a, q) + '%' : 'sem dados'}</b><small>${q ? `${q - a} erros` : 'registre questões'}</small></div>
  </section>
  <section class="cartao">
    <div class="cartao-topo"><h3>${dias <= 92 ? 'Horas por dia' : 'Horas por semana'}</h3></div>
    ${ss.length ? graficoBarras(pontos, larguraGrafico()) : '<p class="vazio-txt">Sem registros neste período.</p>'}
  </section>
  <section class="cartao">
    <div class="cartao-topo"><h3>Por matéria</h3></div>
    ${porMat.length ? `<table class="tabela">
      <thead><tr><th>Matéria</th><th class="num">Horas</th><th class="num">Questões</th><th class="num">Acerto</th></tr></thead>
      <tbody>${porMat.map(x => `<tr>
        <td><div class="td-mat">${ponto(x.m.cor)}<span>${esc(x.m.nome)}</span></div><div class="barra fina"><span style="width:${pct(x.seg, maxSeg)}%;background:${esc(x.m.cor)}"></span></div></td>
        <td class="num">${fmtHM(x.seg)}</td>
        <td class="num">${x.q || '–'}</td>
        <td class="num">${x.q ? `<b>${pct(x.a, x.q)}%</b>` : '–'}</td>
      </tr>`).join('')}</tbody></table>` : '<p class="vazio-txt">Sem registros neste período.</p>'}
  </section>
  ${porTipo.length ? `<section class="cartao"><div class="cartao-topo"><h3>Por tipo de estudo</h3></div>
    <ul class="tipos">${porTipo.map(x => `<li><span>${x.n}</span><b>${fmtHM(x.seg)}</b><small>${pct(x.seg, tot)}%</small></li>`).join('')}</ul></section>` : ''}`;
}

function larguraGrafico() {
  const w = window.innerWidth;
  const util = w >= 900 ? Math.min(1040, w - 232 - 64) : Math.min(1080, w - 32);
  return Math.max(280, util - 38);
}

/* ================= HISTÓRICO ================= */
function vHistorico() {
  let ss = [...S.sessoes];
  if (S.histMateria) ss = ss.filter(s => s.materia_id === S.histMateria);
  ss.sort((a, b) => b.data.localeCompare(a.data) || msData(b.criado_em) - msData(a.criado_em));
  const total = ss.length;
  ss = ss.slice(0, S.histLimite);
  const porDia = {};
  ss.forEach(s => { (porDia[s.data] ||= []).push(s); });
  return `
  <div class="filtros">
    <select data-ch="hist-materia"><option value="">Todas as matérias</option>${opcoesMaterias(S.histMateria)}</select>
    <button class="btn primario" data-a="registro">${ic('mais')} Registro</button>
  </div>
  ${total ? Object.entries(porDia).map(([d, rs]) => `
    <h4 class="dia">${fmtDataLonga(d)} <small>${fmtHM(soma(rs, s => s.segundos))}</small></h4>
    <section class="cartao sem-pad"><ul class="lista">${rs.map(itemSessao).join('')}</ul></section>`).join('')
    : '<section class="cartao"><p class="vazio-txt">Nenhum registro ainda.</p></section>'}
  ${total > S.histLimite ? '<button class="btn largo" data-a="hist-mais">Carregar mais</button>' : ''}`;
}

/* ================= AJUSTES ================= */
function vAjustes() {
  const p = S.perfil;
  return `
  <form class="cartao form" id="form-perfil">
    <h3>Perfil e concurso</h3>
    <label>Seu nome<input name="nome" value="${esc(p.nome)}" placeholder="Como quer ser chamado"></label>
    <label>Concurso principal<input name="concurso" value="${esc(p.concurso)}" placeholder="Ex.: Analista Judiciário TJGO"></label>
    <label>Data da prova<input type="date" name="data_prova" value="${esc(p.data_prova || '')}"></label>
    <label>Meta semanal de horas líquidas<input type="number" name="meta" min="0" step="0.5" value="${(p.meta_semanal_min || 0) / 60}"></label>
    <label>Intervalos das revisões (em dias, separados por vírgula)<input name="intervalos" value="${esc((p.intervalos || []).join(', '))}" placeholder="1, 7, 30"></label>
    <button class="btn primario" type="submit">Salvar</button>
  </form>
  <section class="cartao form">
    <h3>Aparência</h3>
    <div class="linha-botoes">
      <button class="btn ${document.documentElement.dataset.theme === 'escuro' ? 'primario' : ''}" data-a="tema-set" data-id="escuro">${ic('lua')} Escuro</button>
      <button class="btn ${document.documentElement.dataset.theme === 'claro' ? 'primario' : ''}" data-a="tema-set" data-id="claro">${ic('sol')} Claro</button>
    </div>
  </section>
  <section class="cartao form">
    <h3>Seus dados</h3>
    <p class="suave">Baixe todos os registros de estudo em planilha (abre no Excel e no Google Planilhas).</p>
    <div class="linha-botoes"><button class="btn" data-a="exportar">${ic('baixar')} Exportar registros</button></div>
    ${db.MODO_DEMO ? `
      <p class="suave">Você está no modo demonstração: os dados ficam só neste navegador.</p>
      <div class="linha-botoes"><button class="btn" data-a="exemplo">Carregar dados de exemplo</button><button class="btn perigo" data-a="limpar">Apagar tudo</button></div>`
    : `<p class="suave">Conectado como ${esc(S.user?.email || '')}</p><div class="linha-botoes"><button class="btn perigo" data-a="sair">Sair</button></div>`}
  </section>`;
}

/* ================= modais ================= */
function abrirMateria(m) {
  const novo = !m;
  const cor = m?.cor || PALETA[S.materias.length % PALETA.length];
  abrirModal(`
    <form id="form-materia" class="form">
      <h3>${novo ? 'Nova matéria' : 'Editar matéria'}</h3>
      <label>Nome<input name="nome" required value="${esc(m?.nome || '')}" placeholder="Ex.: Direito Constitucional"></label>
      <label>Horas por volta do ciclo<input type="number" name="horas" min="0" step="0.25" value="${m ? (m.minutos_ciclo || 0) / 60 : 2}"></label>
      <fieldset class="cores"><legend>Cor</legend>${PALETA.map(c => `<label class="cor"><input type="radio" name="cor" value="${c}" ${c === cor ? 'checked' : ''}><span style="background:${c}"></span></label>`).join('')}</fieldset>
      <label class="check"><input type="checkbox" name="no_ciclo" ${m?.no_ciclo === false ? '' : 'checked'}> Faz parte do ciclo</label>
      <div class="modal-botoes">
        ${novo ? '' : `<button type="button" class="btn perigo" data-a="materia-apagar" data-id="${m.id}">${ic('lixo')} Apagar</button>`}
        <span class="espaco"></span>
        <button type="button" class="btn" data-a="fechar-modal">Cancelar</button>
        <button class="btn primario" type="submit">Salvar</button>
      </div>
    </form>`, el => {
    el.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.target;
      const dados = { nome: f.nome.value.trim(), cor: f.cor.value, minutos_ciclo: Math.round(Number(f.horas.value || 0) * 60), no_ciclo: f.no_ciclo.checked };
      if (!dados.nome) return;
      try {
        if (novo) {
          const ordem = S.materias.length ? Math.max(...S.materias.map(x => x.ordem ?? 0)) + 1 : 0;
          S.materias.push(await db.inserir('materias', { ...dados, ordem }));
        } else {
          Object.assign(m, await db.atualizar('materias', m.id, dados));
        }
        fecharModal(); render(); toast('Matéria salva');
      } catch (er) { falha(er); }
    });
  });
}

function abrirRegistro(ctx = {}) {
  const s = ctx.sessao;
  const edicao = !!s;
  const rev = ctx.revisao;
  const mid = s?.materia_id || rev?.materia_id || ctx.materia_id || proximaMateria()?.id || ordenadas()[0]?.id;
  const seg = s?.segundos ?? ctx.segundos ?? 0;
  let hIni = Math.floor(seg / 3600); let mIni = Math.round((seg % 3600) / 60);
  if (mIni === 60) { hIni += 1; mIni = 0; }
  const tipo = s?.tipo || (rev ? 'revisao' : 'teoria');
  const topSel = s?.topico_id || rev?.topico_id || '';
  const optsTopicos = m => `<option value="">Nenhum (escrever assunto)</option>${topicosDe(m).map(t => `<option value="${t.id}" ${t.id === topSel ? 'selected' : ''}>${t.estudado ? '✓ ' : ''}${esc(t.titulo)}</option>`).join('')}`;
  abrirModal(`
    <form id="form-registro" class="form">
      <h3>${edicao ? 'Editar registro' : rev ? 'Registrar revisão' : 'Registrar estudo'}</h3>
      <div class="lado">
        <label>Matéria<select name="materia" required>${opcoesMaterias(mid)}</select></label>
        <label>Data<input type="date" name="data" required value="${s?.data || dataLocal()}"></label>
      </div>
      <div class="campo"><span>Tipo</span><div class="seg-tipos">${TIPOS.map(([k, n]) => `<label><input type="radio" name="tipo" value="${k}" ${k === tipo ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></div>
      <div class="lado">
        <label>Horas<input type="number" name="h" min="0" step="1" value="${hIni}"></label>
        <label>Minutos<input type="number" name="m" min="0" max="59" step="1" value="${mIni}"></label>
      </div>
      <label>Tópico do edital<select name="topico">${optsTopicos(mid)}</select></label>
      <label class="campo-assunto">Assunto<input name="assunto" value="${esc(s?.assunto || (rev && !rev.topico_id ? rev.titulo : ''))}" placeholder="Ex.: Controle difuso"></label>
      <div class="lado">
        <label>Questões feitas<input type="number" name="questoes" min="0" value="${s?.questoes || 0}"></label>
        <label>Acertos<input type="number" name="acertos" min="0" value="${s?.acertos || 0}"></label>
      </div>
      ${edicao || rev ? '' : `<label class="check"><input type="checkbox" name="agendar" ${TIPOS_QUE_ESTUDAM.includes(tipo) ? 'checked' : ''}> Agendar revisões (${S.perfil.intervalos.join(', ')} dias)</label>`}
      <label>Anotações<textarea name="obs" rows="2" placeholder="Opcional">${esc(s?.obs || '')}</textarea></label>
      <p class="msg erro-txt" id="reg-msg"></p>
      <div class="modal-botoes">
        ${edicao ? `<button type="button" class="btn perigo" data-a="sessao-apagar" data-id="${s.id}">${ic('lixo')} Apagar</button>` : ''}
        <span class="espaco"></span>
        <button type="button" class="btn" data-a="fechar-modal">Cancelar</button>
        <button class="btn primario" type="submit">Salvar</button>
      </div>
    </form>`, el => {
    const f = el.querySelector('form');
    const atualizarAssunto = () => { el.querySelector('.campo-assunto').hidden = !!f.topico.value; };
    atualizarAssunto();
    f.materia.addEventListener('change', () => { f.topico.innerHTML = optsTopicos(f.materia.value); atualizarAssunto(); });
    f.topico.addEventListener('change', atualizarAssunto);
    f.querySelectorAll('input[name=tipo]').forEach(r => r.addEventListener('change', () => {
      if (f.agendar) f.agendar.checked = TIPOS_QUE_ESTUDAM.includes(f.tipo.value);
    }));
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const msg = el.querySelector('#reg-msg');
      const segundos = (Number(f.h.value) || 0) * 3600 + (Number(f.m.value) || 0) * 60;
      const questoes = Math.max(0, Number(f.questoes.value) || 0);
      const acertos = Math.max(0, Number(f.acertos.value) || 0);
      if (!segundos && !questoes) { msg.textContent = 'Informe o tempo ou a quantidade de questões.'; return; }
      if (acertos > questoes) { msg.textContent = 'Os acertos não podem passar do número de questões.'; return; }
      const dados = {
        materia_id: f.materia.value, data: f.data.value, tipo: f.tipo.value, segundos, questoes, acertos,
        topico_id: f.topico.value || null, assunto: f.topico.value ? '' : f.assunto.value.trim(), obs: f.obs.value.trim(),
      };
      const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
      try {
        if (edicao) {
          Object.assign(s, await db.atualizar('sessoes', s.id, dados));
        } else {
          S.sessoes.push(await db.inserir('sessoes', dados));
          await efeitosDoRegistro(dados, f.agendar?.checked, rev);
          if (ctx.doTimer) gravarTimer(null);
        }
        fecharModal(); render(); toast(edicao ? 'Registro atualizado' : `Registrado: ${fmtHM(segundos)}${questoes ? ` e ${questoes} questões` : ''}`);
      } catch (er) { btn.disabled = false; falha(er); }
    });
  });
}

async function efeitosDoRegistro(d, agendar, rev) {
  const t = d.topico_id ? topico(d.topico_id) : null;
  if (t) {
    const patch = {};
    if (TIPOS_QUE_ESTUDAM.includes(d.tipo) && !t.estudado) { patch.estudado = true; patch.estudado_em = d.data; }
    if (d.questoes > 0 && !t.questoes) patch.questoes = true;
    if (d.tipo === 'revisao' && !t.revisado) patch.revisado = true;
    if (Object.keys(patch).length) Object.assign(t, await db.atualizar('topicos', t.id, patch));
  }
  if (rev) await marcarRevisao(rev, true);
  if (agendar && d.tipo !== 'revisao') {
    const jaTem = t && S.revisoes.some(r => r.topico_id === t.id && !r.feita);
    if (!jaTem) {
      const titulo = t?.titulo || d.assunto || materia(d.materia_id)?.nome || '';
      const linhas = S.perfil.intervalos.map((n, i) => ({ materia_id: d.materia_id, topico_id: t?.id || null, titulo, data_prevista: somaDias(d.data, n), etapa: i + 1, feita: false }));
      S.revisoes.push(...await db.inserirVarios('revisoes', linhas));
    }
  }
}

async function marcarRevisao(r, feita) {
  Object.assign(r, await db.atualizar('revisoes', r.id, { feita, feita_em: feita ? dataLocal() : null }));
  const t = r.topico_id ? topico(r.topico_id) : null;
  if (feita && t && !t.revisado) Object.assign(t, await db.atualizar('topicos', t.id, { revisado: true }));
}

/* ================= ações ================= */
const ACOES = {
  'fechar-modal': (el, ev) => { if (ev.target === el) fecharModal(); },
  tema: () => trocarTema(document.documentElement.dataset.theme === 'claro' ? 'escuro' : 'claro'),
  'tema-set': el => trocarTema(el.dataset.id),

  iniciar: () => {
    const mid = document.getElementById('timer-materia')?.value;
    if (!mid) return toast('Cadastre uma matéria primeiro', true);
    gravarTimer({ materia_id: mid, inicio: Date.now(), acumulado: 0, rodando: true }); render();
  },
  pausar: () => { const t = lerTimer(); if (!t) return; gravarTimer({ ...t, acumulado: decorrido(t), rodando: false }); render(); },
  retomar: () => { const t = lerTimer(); if (!t) return; gravarTimer({ ...t, inicio: Date.now(), rodando: true }); render(); },
  finalizar: () => {
    const t = lerTimer(); if (!t) return;
    const seg = decorrido(t);
    gravarTimer({ ...t, acumulado: seg, rodando: false }); render();
    abrirRegistro({ materia_id: t.materia_id, segundos: Math.max(60, Math.round(seg / 60) * 60), doTimer: true });
  },
  descartar: () => { if (confirm('Descartar o tempo do cronômetro sem registrar?')) { gravarTimer(null); render(); } },
  registro: () => (S.materias.length ? abrirRegistro() : abrirMateria()),

  'materia-nova': () => abrirMateria(),
  'materia-editar': el => abrirMateria(materia(el.dataset.id)),
  'materia-apagar': async el => {
    const m = materia(el.dataset.id);
    if (!m || !confirm(`Apagar "${m.nome}"? Os tópicos, registros e revisões desta matéria também serão apagados.`)) return;
    await db.remover('materias', m.id);
    S.materias = S.materias.filter(x => x.id !== m.id);
    for (const k of ['topicos', 'sessoes', 'revisoes']) S[k] = S[k].filter(x => x.materia_id !== m.id);
    fecharModal(); render(); toast('Matéria apagada');
  },
  subir: el => mover(el.dataset.id, -1),
  descer: el => mover(el.dataset.id, 1),
  'nova-volta': async () => {
    const vol = resumoVolta();
    if (!vol.completa && !confirm(`A volta está em ${vol.p}%. Fechar mesmo assim e começar a próxima?`)) return;
    S.perfil = { ...S.perfil, ...await db.salvarPerfil({ volta_inicio: new Date().toISOString(), voltas: (S.perfil.voltas || 0) + 1 }) };
    render(); toast(`Volta ${(S.perfil.voltas || 0) + 1} iniciada. Bora!`);
  },

  abrir: el => { const id = el.dataset.id; S.abertos.has(id) ? S.abertos.delete(id) : S.abertos.add(id); render(); },
  tog: async el => {
    const t = topico(el.dataset.id); const c = el.dataset.campo;
    const patch = { [c]: !t[c] };
    if (c === 'estudado' && !t.estudado && !t.estudado_em) patch.estudado_em = dataLocal();
    Object.assign(t, patch); render();
    try { await db.atualizar('topicos', t.id, patch); } catch (e) { Object.assign(t, { [c]: !patch[c] }); render(); falha(e); }
  },
  'topico-renomear': async el => {
    const t = topico(el.dataset.id);
    const novo = prompt('Nome do tópico', t.titulo);
    if (!novo || novo.trim() === t.titulo) return;
    Object.assign(t, await db.atualizar('topicos', t.id, { titulo: novo.trim() })); render();
  },
  'topico-apagar': async el => {
    const t = topico(el.dataset.id);
    if (!confirm(`Apagar o tópico "${t.titulo}"?`)) return;
    await db.remover('topicos', t.id);
    S.topicos = S.topicos.filter(x => x.id !== t.id);
    S.revisoes = S.revisoes.filter(r => r.topico_id !== t.id);
    S.sessoes.forEach(s => { if (s.topico_id === t.id) s.topico_id = null; });
    render();
  },

  'aba-rev': el => { S.abaRev = el.dataset.id; render(); },
  'rev-feita': async el => { await marcarRevisao(S.revisoes.find(r => r.id === el.dataset.id), true); render(); toast('Revisão concluída'); },
  'rev-desfazer': async el => { await marcarRevisao(S.revisoes.find(r => r.id === el.dataset.id), false); render(); },
  'rev-adiar': async el => {
    const r = S.revisoes.find(x => x.id === el.dataset.id);
    const base = r.data_prevista < dataLocal() ? dataLocal() : r.data_prevista;
    Object.assign(r, await db.atualizar('revisoes', r.id, { data_prevista: somaDias(base, 1) })); render(); toast('Adiada para ' + fmtDataLonga(r.data_prevista).toLowerCase());
  },
  'rev-registrar': el => abrirRegistro({ revisao: S.revisoes.find(r => r.id === el.dataset.id) }),

  'sessao-editar': el => abrirRegistro({ sessao: S.sessoes.find(s => s.id === el.dataset.id) }),
  'sessao-apagar': async el => {
    if (!confirm('Apagar este registro?')) return;
    await db.remover('sessoes', el.dataset.id);
    S.sessoes = S.sessoes.filter(s => s.id !== el.dataset.id);
    fecharModal(); render(); toast('Registro apagado');
  },
  periodo: el => { S.periodo = el.dataset.id; render(); },
  'hist-mais': () => { S.histLimite += 60; render(); },

  exportar: () => exportarCSV(),
  exemplo: async () => {
    if (S.sessoes.length && !confirm('Isso substitui os dados atuais do modo demonstração. Continuar?')) return;
    const { gerarExemplo } = await import('./exemplo.js');
    db.substituirLocal(gerarExemplo()); await carregar(); render(); toast('Dados de exemplo carregados');
  },
  limpar: async () => { if (!confirm('Apagar todos os dados deste navegador?')) return; db.limparLocal(); gravarTimer(null); await carregar(); location.hash = '#/hoje'; render(); },
  sair: async () => { await db.sair(); S.user = null; telaLogin(); },
};

async function trocarTema(t) {
  aplicarTema(t); render();
  try { S.perfil = { ...S.perfil, ...await db.salvarPerfil({ tema: t }) }; } catch { /* tema fica salvo no navegador */ }
}

async function mover(id, dir) {
  const m = materia(id);
  const foraDoCiclo = m.no_ciclo === false;
  const grupo = foraDoCiclo ? ordenadas().filter(x => x.no_ciclo === false) : noCiclo();
  const i = grupo.findIndex(x => x.id === id); const j = i + dir;
  if (j < 0 || j >= grupo.length) return;
  [grupo[i], grupo[j]] = [grupo[j], grupo[i]];
  // ordem final: matérias do ciclo primeiro, depois as de fora
  const final = foraDoCiclo ? [...noCiclo(), ...grupo] : [...grupo, ...ordenadas().filter(x => x.no_ciclo === false)];
  const mudancas = final.map((x, k) => ({ x, k })).filter(({ x, k }) => x.ordem !== k);
  mudancas.forEach(({ x, k }) => { x.ordem = k; });
  render();
  try { await Promise.all(mudancas.map(({ x, k }) => db.atualizar('materias', x.id, { ordem: k }))); } catch (e) { falha(e); }
}

function exportarCSV() {
  const lin = [['Data', 'Matéria', 'Tipo', 'Tópico/assunto', 'Minutos', 'Questões', 'Acertos', 'Anotações']];
  [...S.sessoes].sort((a, b) => a.data.localeCompare(b.data)).forEach(s => {
    lin.push([s.data, materia(s.materia_id)?.nome || '', nomeTipo(s.tipo), (s.topico_id ? topico(s.topico_id)?.titulo : s.assunto) || '', Math.round(s.segundos / 60), s.questoes || 0, s.acertos || 0, s.obs || '']);
  });
  const csv = '﻿' + lin.map(l => l.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `meu-ciclo-${dataLocal()}.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ================= eventos globais ================= */
document.addEventListener('click', async ev => {
  const el = ev.target.closest('[data-a]');
  if (!el) return;
  const fn = ACOES[el.dataset.a];
  if (!fn) return;
  if (el.dataset.a !== 'fechar-modal') ev.preventDefault();
  try { await fn(el, ev); } catch (e) { falha(e); }
});

document.addEventListener('change', ev => {
  if (ev.target.dataset.ch === 'hist-materia') { S.histMateria = ev.target.value; S.histLimite = 60; render(); }
});

document.addEventListener('submit', async ev => {
  if (ev.target.id === 'form-perfil') {
    ev.preventDefault();
    const f = ev.target;
    const intervalos = f.intervalos.value.split(/[,;\s]+/).map(Number).filter(n => Number.isInteger(n) && n > 0).sort((a, b) => a - b);
    if (!intervalos.length) return toast('Informe ao menos um intervalo, por exemplo 1, 7, 30', true);
    const patch = {
      nome: f.nome.value.trim(), concurso: f.concurso.value.trim(), data_prova: f.data_prova.value || null,
      meta_semanal_min: Math.round(Math.max(0, Number(f.meta.value) || 0) * 60), intervalos: [...new Set(intervalos)],
    };
    try { S.perfil = { ...S.perfil, ...await db.salvarPerfil(patch) }; render(); toast('Ajustes salvos'); } catch (e) { falha(e); }
    return;
  }
  const f = ev.target.closest('.add-topicos');
  if (!f) return;
  ev.preventDefault();
  const mid = f.dataset.materia;
  const linhas = f.linhas.value.split('\n').map(l => l.replace(/^[\s\-–—•*\d.)]+/, '').trim()).filter(Boolean);
  if (!linhas.length) return;
  const base = topicosDe(mid).length;
  try {
    S.topicos.push(...await db.inserirVarios('topicos', linhas.map((titulo, i) => ({ materia_id: mid, titulo, ordem: base + i }))));
    render(); toast(`${linhas.length} ${linhas.length === 1 ? 'tópico adicionado' : 'tópicos adicionados'}`);
  } catch (e) { falha(e); }
});

document.addEventListener('keydown', ev => { if (ev.key === 'Escape') fecharModal(); });

// dica dos gráficos
const dica = document.getElementById('dica');
function mostrarDica(ev) {
  const alvo = ev.target.closest?.('[data-dica]');
  if (!alvo) { dica.className = ''; return; }
  dica.textContent = alvo.dataset.dica; dica.className = 'mostrar';
  const r = alvo.getBoundingClientRect();
  const x = Math.min(window.innerWidth - dica.offsetWidth - 8, Math.max(8, r.left + r.width / 2 - dica.offsetWidth / 2));
  dica.style.left = x + 'px'; dica.style.top = (r.top + window.scrollY - dica.offsetHeight + 4) + 'px';
  document.querySelectorAll('.g-alvo.ativo').forEach(x2 => x2.classList.remove('ativo'));
  alvo.classList.add('ativo');
}
document.addEventListener('pointerover', mostrarDica);
document.addEventListener('pointerdown', mostrarDica);
document.addEventListener('scroll', () => { dica.className = ''; }, { passive: true });

let _rz;
window.addEventListener('resize', () => { clearTimeout(_rz); _rz = setTimeout(() => { if (S.view === 'desempenho' && !document.querySelector('.modal')) render(); }, 200); });

window.addEventListener('storage', e => { if (e.key === TK) render(); });

boot();
