  create table public.board_columns (
    user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    id text not null check (id in ('backlog','todo','in-progress','in-review','done')),
    title text not null check (char_length(trim(title)) between 1 and 80),
    position integer not null,
    primary key (user_id, id)
  );
  create table public.cards (
    id text not null, user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    column_id text not null check (column_id in ('backlog','todo','in-progress','in-review','done')),
    title text not null check (char_length(trim(title)) between 1 and 200), details text not null default '',
    assignee text not null check (char_length(trim(assignee)) between 1 and 120),
    priority text not null check (priority in ('low','medium','high')), due_date date, position integer not null,
    primary key (user_id, id)
  );
  create index cards_user_column_position on public.cards(user_id, column_id, position);
  alter table public.board_columns enable row level security;
  alter table public.cards enable row level security;
  create policy "Users manage their own columns" on public.board_columns for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
  create policy "Users manage their own cards" on public.cards for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
  create or replace function public.initialize_board() returns void language plpgsql security invoker set search_path = '' as $$
  begin
    insert into public.board_columns (id, title, position) values ('backlog','Backlog',0),('todo','To Do',1),('in-progress','In Progress',2),('in-review','In Review',3),('done','Done',4) on conflict (user_id,id) do nothing;
    if not exists (select 1 from public.cards where user_id = auth.uid()) then
      insert into public.cards (id,column_id,title,details,assignee,priority,due_date,position) values
      ('card-1','backlog','Audit API rate-limiting thresholds','Review burst allowances on public webhook endpoints and align documentation with gateway limits.','Maya Lin','medium',null,0),
      ('card-2','backlog','Define telemetry event taxonomy','Standardize naming conventions for client-side interaction events before Q4 instrumentation.','Devon Brooks','low',current_date + 14,1),
      ('card-3','todo','Refine billing invoice PDF layout','Adjust line-item column widths and tax summary alignment for multi-currency enterprise statements.','Elena Rostova','high',current_date - 2,0),
      ('card-4','todo','Upgrade CI container base image','Move build pipeline runners to Node 24 LTS image and verify cache restoration times.','Liam Vance','medium',current_date + 5,1),
      ('card-5','in-progress','Implement workspace theme switcher','Support high-contrast day and night palettes across board surfaces, cards, and interactive controls.','Priya Nair','high',current_date,0),
      ('card-6','in-progress','Optimize drag-and-drop sensor latency','Tune pointer activation distance so card actions stay responsive without accidental drag triggers.','Maya Lin','medium',current_date + 3,1),
      ('card-7','in-review','Consolidate onboarding checklist copy','Shorten setup instructions to three actionable steps and verify responsive wrapping on tablet.','Devon Brooks','low',current_date - 1,0),
      ('card-8','done','Establish design system color tokens','Finalize Indigo, Teal, and Amber contrast ratios to pass WCAG AA across light and dark modes.','Elena Rostova','high',current_date - 6,0),
      ('card-9','done','Configure Playwright end-to-end suite','Add baseline browser verification for core board interactions and keyboard navigation.','Liam Vance','low',null,1);
    end if;
  end; $$;
  grant execute on function public.initialize_board() to authenticated;
