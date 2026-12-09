-- 智能任务管理系统 - Supabase 表结构脚本（幂等，可重复执行）

-- 1. 建表（如不存在）
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  priority text not null default '中' check (priority in ('高', '中', '低')),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. 兼容旧表：补齐可能缺失的列
alter table public.tasks add column if not exists completed boolean not null default false;
alter table public.tasks add column if not exists priority text not null default '中';
alter table public.tasks add column if not exists created_at timestamptz not null default now();

-- 3. 创建时间倒序索引
create index if not exists tasks_created_at_idx on public.tasks (created_at desc);

-- 4. 清理旧版本遗留的 is_completed 列（如存在则删除）
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'tasks' and column_name = 'is_completed'
  ) then
    alter table public.tasks drop column is_completed;
  end if;
end $$;

-- 5. 向 anon 角色授予表级读写权限
grant select, insert, update, delete on public.tasks to anon;

-- 6. 开启 RLS，并为 anon 配置读写策略
alter table public.tasks enable row level security;

drop policy if exists "anon 可读任务" on public.tasks;
create policy "anon 可读任务" on public.tasks for select to anon using (true);

drop policy if exists "anon 可新增任务" on public.tasks;
create policy "anon 可新增任务" on public.tasks for insert to anon with check (true);

drop policy if exists "anon 可更新任务" on public.tasks;
create policy "anon 可更新任务" on public.tasks for update to anon using (true) with check (true);

drop policy if exists "anon 可删除任务" on public.tasks;
create policy "anon 可删除任务" on public.tasks for delete to anon using (true);
