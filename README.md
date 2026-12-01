# Meu Ciclo

Controle pessoal de estudos para concurso: cronômetro de horas líquidas, questões e % de acerto, edital verticalizado, revisões programadas e cronograma em ciclo de estudos.

Site estático (HTML, CSS e JavaScript puro, sem etapa de build) com banco e login no Supabase, hospedado na Vercel.

## Telas

- **Hoje**: cronômetro (continua contando mesmo se fechar a aba), próxima matéria do ciclo, horas do dia e da semana, questões, sequência de dias, revisões do dia e últimos registros.
- **Ciclo**: fila de matérias com horas por volta, progresso da volta atual e botão para começar nova volta.
- **Edital**: tópicos por matéria com marcação de Teoria, Revisado e Questões; cole o edital, um tópico por linha.
- **Revisões**: agendadas sozinhas (padrão 1, 7 e 30 dias) ao registrar teoria, videoaula ou lei seca.
- **Desempenho**: horas por dia, por matéria e por tipo; questões e % de acerto.
- **Histórico** e **Ajustes** (perfil, data da prova, meta semanal, intervalos, tema, exportação em planilha).

## Colocar no ar

1. **Supabase**: crie um projeto, abra *SQL Editor > New query*, cole o conteúdo de `supabase/schema.sql` e clique em *Run*.
2. Em *Project Settings > API*, copie a **Project URL** e a chave **anon public** e cole em `js/config.js`.
3. **Vercel**: *Add New > Project*, importe este repositório, *Framework Preset: Other*, sem comando de build, e clique em *Deploy*.
4. Abra o site, clique em **Criar minha conta** e entre.
5. Para ninguém mais criar conta: Supabase > *Authentication > Sign In / Providers* > desative **Allow new users to sign up**.

Sem `js/config.js` preenchido, o site abre em modo demonstração (dados só no navegador).
