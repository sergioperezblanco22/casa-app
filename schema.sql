-- Esquema para la app CASA (Supabase)
-- Ejecutar en Supabase -> SQL Editor

-- Tabla de perfiles (uno por usuario autenticado)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,               -- Mamá / Papá / Yo
  avatar_emoji text default '🙂',
  created_at timestamptz default now()
);

-- Tareas
create table tasks (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  owner uuid references profiles(id) on delete set null,
  due date,
  done boolean default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);

-- Lista de la compra
create table shopping (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  by uuid references profiles(id) on delete set null,
  done boolean default false,
  created_at timestamptz default now()
)

-- Eventos / citas (calendario)
create table events (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  start timestamptz not null,
  end timestamptz,
  owner uuid references profiles(id) on delete set null,
  all_day boolean default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);

-- Gastos
create table expenses (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  amount numeric(10,2) not null check (amount > 0),
  category text default 'Otros',
  by uuid references profiles(id) on delete set null,
  date date default current_date,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);

-- Tablón de avisos
create table notes (
  id uuid default gen_random_uuid() primary key,
  text text not null,
  by uuid references profiles(id) on delete set null,
  created_at timestamptz default now()
);

-- Menú semanal
create table menu (
  id uuid default gen_random_uuid() primary key,
  day text not null check (day in ('Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo')),
  meal text not null default '',
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz default now(),
  unique(day)
);

-- Habilitar seguridad a nivel de fila (RLS)
alter table profiles enable row level security;
alter table tasks enable row level security;
alter table shopping enable row level security;
alter table events enable row level security;
alter table expenses enable row level security;
alter table notes enable row level security;
alter table menu enable row level security;

-- Políticas: cualquier usuario autenticado puede leer todo
create policy "Authenticated users can read profiles" on profiles for select to authenticated;
create policy "Authenticated users can read tasks" on tasks for select to authenticated;
create policy "Authenticated users can read shopping" on shopping for select to authenticated;
create policy "Authenticated users can read events" on events for select to authenticated;
create policy "Authenticated users can read expenses" on expenses for select to authenticated;
create policy "Authenticated users can read notes" on notes for select to authenticated;
create policy "Authenticated users can read menu" on menu for select to authenticated;

-- Cualquier usuario autenticado puede insertar
create policy "Authenticated users can insert profiles" on profiles for insert to authenticated with check (auth.uid() = id);
create policy "Authenticated users can insert tasks" on tasks for insert to authenticated with check (auth.uid() = created_by);
create policy "Authenticated users can insert shopping" on shopping for insert to authenticated with check (auth.uid() = created_by);
create policy "Authenticated users can insert events" on events for insert to authenticated with check (auth.uid() = created_by);
create policy "Authenticated users can insert expenses" on expenses for insert to authenticated with check (auth.uid() = created_by);
create policy "Authenticated users can insert notes" on notes for insert to authenticated with check (auth.uid() = created_by);
create policy "Authenticated users can insert menu" on menu for insert to authenticated with check (auth.uid() = updated_by);

-- Solo el creador puede editar/borrar lo suyo
create policy "Users can update own tasks" on tasks for update to authenticated using (auth.uid() = created_by);
create policy "Users can delete own tasks" on tasks for delete to authenticated using (auth.uid() = created_by);

create policy "Users can update own shopping" on shopping for update to authenticated using (auth.uid() = created_by);
create policy "Users can delete own shopping" on shopping for delete to authenticated using (auth.uid() = created_by);

create policy "Users can update own events" on events for update to authenticated using (auth.uid() = created_by);
create policy "Users can delete own events" on events for delete to authenticated using (auth.uid() = created_by);

create policy "Users can update own expenses" on expenses for update to authenticated using (auth.uid() = created_by);
create policy "Users can delete own expenses" on expenses for delete to authenticated using (auth.uid() = created_by);

create policy "Users can update own notes" on notes for update to authenticated using (auth.uid() = created_by);
create policy "Users can delete own notes" on notes for delete to authenticated using (auth.uid() = created_by);

create policy "Users can update own menu" on menu for update to authenticated using (auth.uid() = updated_by);
create policy "Users can delete own menu" on menu for delete to authenticated using (auth.uid() = updated_by);

-- Trigger para crear perfil automáticamente al registrarse
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, avatar_emoji)
  values (new.id, new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'avatar_emoji');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();