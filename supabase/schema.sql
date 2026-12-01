-- Meu Ciclo: estrutura do banco no Supabase
-- Cole este arquivo inteiro em SQL Editor > New query e clique em Run.

create table if not exists perfil (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  nome text default '',
  concurso text default '',
  data_prova date,
  meta_semanal_min int default 1200,
  intervalos int[] default '{1,7,30}',
  volta_inicio timestamptz default now(),
  voltas int default 0,
  tema text default 'escuro',
  criado_em timestamptz default now()
);

create table if not exists materias (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  nome text not null,
  cor text default '#257de0',
  minutos_ciclo int default 120,
  ordem int default 0,
  no_ciclo boolean default true,
  criado_em timestamptz default now()
);

create table if not exists topicos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  materia_id uuid not null references materias on delete cascade,
  titulo text not null,
  ordem int default 0,
  estudado boolean default false,
  revisado boolean default false,
  questoes boolean default false,
  estudado_em date,
  criado_em timestamptz default now()
);

create table if not exists sessoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  materia_id uuid not null references materias on delete cascade,
  topico_id uuid references topicos on delete set null,
  assunto text default '',
  data date not null default current_date,
  segundos int not null default 0,
  tipo text default 'teoria',
  questoes int default 0,
  acertos int default 0,
  obs text default '',
  criado_em timestamptz default now()
);

create table if not exists revisoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  materia_id uuid not null references materias on delete cascade,
  topico_id uuid references topicos on delete cascade,
  titulo text default '',
  data_prevista date not null,
  etapa int default 1,
  feita boolean default false,
  feita_em date,
  criado_em timestamptz default now()
);

create index if not exists sessoes_user_data on sessoes (user_id, data);
create index if not exists revisoes_user_data on revisoes (user_id, data_prevista);
create index if not exists topicos_materia on topicos (materia_id);

-- Segurança: cada usuário só enxerga e altera os próprios dados
alter table perfil   enable row level security;
alter table materias enable row level security;
alter table topicos  enable row level security;
alter table sessoes  enable row level security;
alter table revisoes enable row level security;

drop policy if exists dono on perfil;
drop policy if exists dono on materias;
drop policy if exists dono on topicos;
drop policy if exists dono on sessoes;
drop policy if exists dono on revisoes;

create policy dono on perfil   for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy dono on materias for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy dono on topicos  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy dono on sessoes  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy dono on revisoes for all using (user_id = auth.uid()) with check (user_id = auth.uid());
