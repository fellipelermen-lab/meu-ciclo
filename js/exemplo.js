import { dataLocal, somaDias } from './util.js';
import { PERFIL_PADRAO } from './db.js';

// Dados fictícios só para experimentar o modo demonstração.
export function gerarExemplo() {
  const id = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2));
  const hoje = dataLocal();
  const agora = new Date();
  const base = [
    ['Direito Constitucional', '#257de0', 180, ['Princípios fundamentais', 'Direitos e garantias fundamentais', 'Remédios constitucionais', 'Organização do Estado', 'Organização dos Poderes', 'Controle de constitucionalidade']],
    ['Direito Administrativo', '#f47230', 150, ['Princípios da Administração', 'Atos administrativos', 'Licitações (Lei 14.133)', 'Contratos administrativos', 'Agentes públicos', 'Improbidade administrativa']],
    ['Direito Penal', '#00b894', 150, ['Aplicação da lei penal', 'Teoria do crime: fato típico', 'Ilicitude', 'Culpabilidade', 'Concurso de pessoas', 'Crimes contra a pessoa']],
    ['Processo Penal', '#f2a600', 120, ['Inquérito policial', 'Ação penal', 'Prisões e cautelares', 'Provas', 'Procedimentos']],
    ['Direito Civil', '#ee7fac', 120, ['LINDB', 'Pessoas naturais', 'Negócio jurídico', 'Prescrição e decadência', 'Família', 'Sucessões']],
    ['Língua Portuguesa', '#008a17', 90, ['Interpretação de texto', 'Crase', 'Concordância', 'Regência', 'Pontuação']],
  ];
  const materias = []; const topicos = []; const sessoes = []; const revisoes = [];
  base.forEach(([nome, cor, min, tops], i) => {
    const m = { id: id(), nome, cor, minutos_ciclo: min, ordem: i, no_ciclo: true, criado_em: agora.toISOString() };
    materias.push(m);
    tops.forEach((t, j) => topicos.push({ id: id(), materia_id: m.id, titulo: t, ordem: j, estudado: false, revisado: false, questoes: false, estudado_em: null, criado_em: agora.toISOString() }));
  });
  let semente = 7;
  const rnd = () => { semente = (semente * 9301 + 49297) % 233280; return semente / 233280; };
  for (let d = 29; d >= 0; d--) {
    const data = somaDias(hoje, -d);
    if (rnd() < 0.15 && d > 0) continue;
    const qtd = 1 + Math.floor(rnd() * 3);
    for (let k = 0; k < qtd; k++) {
      const m = materias[Math.floor(rnd() * materias.length)];
      const tops = topicos.filter(t => t.materia_id === m.id);
      const t = tops[Math.floor(rnd() * tops.length)];
      const tipo = ['teoria', 'videoaula', 'questoes', 'teoria', 'leiseca'][Math.floor(rnd() * 5)];
      const q = tipo === 'questoes' ? 10 + Math.floor(rnd() * 30) : 0;
      const quando = new Date(agora.getTime() - d * 864e5 - k * 36e5);
      sessoes.push({ id: id(), materia_id: m.id, topico_id: t.id, assunto: '', data, segundos: (30 + Math.floor(rnd() * 90)) * 60, tipo, questoes: q, acertos: Math.round(q * (0.55 + rnd() * 0.35)), obs: '', criado_em: quando.toISOString() });
      if (tipo !== 'questoes' && !t.estudado) {
        t.estudado = true; t.estudado_em = data;
        [1, 7, 30].forEach((n, e) => {
          const prev = somaDias(data, n);
          if (prev < hoje && e === 0) t.revisado = true;
          revisoes.push({ id: id(), materia_id: m.id, topico_id: t.id, titulo: t.titulo, data_prevista: prev, etapa: e + 1, feita: prev < hoje && rnd() < 0.7, feita_em: prev < hoje ? prev : null, criado_em: quando.toISOString() });
        });
      }
      if (q) t.questoes = true;
    }
  }
  const inicioVolta = new Date(agora.getTime() - 4 * 864e5).toISOString();
  const perfil = { ...PERFIL_PADRAO, nome: 'Fellipe', concurso: 'Analista Judiciário TJGO', data_prova: somaDias(hoje, 150), meta_semanal_min: 1800, volta_inicio: inicioVolta, voltas: 3 };
  return { perfil, materias, topicos, sessoes, revisoes };
}
