import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const MODO_DEMO = !SUPABASE_URL || !SUPABASE_ANON_KEY;
const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const TABELAS = ['materias', 'topicos', 'sessoes', 'revisoes'];
const CHAVE_LOCAL = 'mc_dados';

export const PERFIL_PADRAO = {
  nome: '', concurso: '', data_prova: null, meta_semanal_min: 1200,
  intervalos: [1, 7, 30], volta_inicio: new Date().toISOString(), voltas: 0, tema: 'escuro',
};

let sb = null;
let usuario = null;

const novoId = () => (crypto.randomUUID ? crypto.randomUUID()
  : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2));

/* ---------- modo demonstração (localStorage) ---------- */
function vazio() { return { perfil: { ...PERFIL_PADRAO }, materias: [], topicos: [], sessoes: [], revisoes: [] }; }
function lerLocal() {
  try { const d = JSON.parse(localStorage.getItem(CHAVE_LOCAL)); return d ? { ...vazio(), ...d } : vazio(); }
  catch { return vazio(); }
}
function gravarLocal(d) { localStorage.setItem(CHAVE_LOCAL, JSON.stringify(d)); }

/* ---------- sessão ---------- */
export async function iniciar() {
  if (MODO_DEMO) { usuario = { id: 'demo', email: 'demonstração' }; return { user: usuario }; }
  const mod = await import(CDN);
  sb = mod.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const { data } = await sb.auth.getSession();
  usuario = data.session?.user || null;
  return { user: usuario };
}

export async function entrar(email, senha) {
  const { data, error } = await sb.auth.signInWithPassword({ email, password: senha });
  if (error) throw traduzir(error);
  usuario = data.user; return usuario;
}

export async function cadastrar(email, senha) {
  const { data, error } = await sb.auth.signUp({ email, password: senha });
  if (error) throw traduzir(error);
  if (!data.session) throw new Error('Conta criada. Abra o e-mail de confirmação e depois clique em Entrar.');
  usuario = data.user; return usuario;
}

export async function sair() { if (sb) await sb.auth.signOut(); usuario = null; }

function traduzir(e) {
  const m = e.message || String(e);
  if (/Invalid login/i.test(m)) return new Error('E-mail ou senha incorretos.');
  if (/not confirmed/i.test(m)) return new Error('Confirme seu e-mail antes de entrar.');
  if (/Signups not allowed/i.test(m)) return new Error('Novos cadastros estão desativados neste site.');
  if (/at least 6/i.test(m)) return new Error('A senha precisa ter pelo menos 6 caracteres.');
  if (/already registered/i.test(m)) return new Error('Este e-mail já tem conta. Clique em Entrar.');
  return new Error(m);
}

/* ---------- leitura ---------- */
export async function carregarTudo() {
  if (MODO_DEMO) { const d = lerLocal(); d.perfil = { ...PERFIL_PADRAO, ...d.perfil }; return d; }
  const out = {};
  for (const t of TABELAS) out[t] = await buscarTodos(t);
  const { data, error } = await sb.from('perfil').select('*').maybeSingle();
  if (error) throw error;
  if (data) out.perfil = data;
  else {
    const r = await sb.from('perfil').insert({}).select().single();
    if (r.error) throw r.error;
    out.perfil = r.data;
  }
  return out;
}

async function buscarTodos(t) {
  const passo = 1000; let todos = []; let de = 0;
  for (;;) {
    const { data, error } = await sb.from(t).select('*').order('criado_em').range(de, de + passo - 1);
    if (error) throw error;
    todos = todos.concat(data);
    if (data.length < passo) break;
    de += passo;
  }
  return todos;
}

/* ---------- escrita ---------- */
export async function inserir(t, linha) {
  const [r] = await inserirVarios(t, [linha]);
  return r;
}

export async function inserirVarios(t, linhas) {
  if (!linhas.length) return [];
  if (MODO_DEMO) {
    const d = lerLocal(); const agora = new Date().toISOString();
    const novos = linhas.map(l => ({ id: novoId(), criado_em: agora, ...l }));
    d[t].push(...novos); gravarLocal(d); return novos;
  }
  const { data, error } = await sb.from(t).insert(linhas).select();
  if (error) throw error;
  return data;
}

export async function atualizar(t, id, patch) {
  if (MODO_DEMO) {
    const d = lerLocal(); const i = d[t].findIndex(x => x.id === id);
    if (i >= 0) d[t][i] = { ...d[t][i], ...patch };
    gravarLocal(d); return d[t][i];
  }
  const { data, error } = await sb.from(t).update(patch).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function remover(t, id) {
  if (MODO_DEMO) {
    const d = lerLocal();
    d[t] = d[t].filter(x => x.id !== id);
    if (t === 'materias') for (const f of ['topicos', 'sessoes', 'revisoes']) d[f] = d[f].filter(x => x.materia_id !== id);
    if (t === 'topicos') {
      d.revisoes = d.revisoes.filter(x => x.topico_id !== id);
      d.sessoes = d.sessoes.map(s => s.topico_id === id ? { ...s, topico_id: null } : s);
    }
    gravarLocal(d); return;
  }
  const { error } = await sb.from(t).delete().eq('id', id);
  if (error) throw error;
}

export async function salvarPerfil(patch) {
  if (MODO_DEMO) { const d = lerLocal(); d.perfil = { ...d.perfil, ...patch }; gravarLocal(d); return d.perfil; }
  const { data, error } = await sb.from('perfil').update(patch).eq('user_id', usuario.id).select().single();
  if (error) throw error;
  return data;
}

/* ---------- só no modo demonstração ---------- */
export function substituirLocal(d) { gravarLocal(d); }
export function limparLocal() { localStorage.removeItem(CHAVE_LOCAL); }
