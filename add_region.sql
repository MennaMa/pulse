-- Add region support to articles table
alter table articles add column if not exists region text default 'WORLD';
create index if not exists articles_region_idx on articles(region);
update articles set region = 'WORLD' where region is null;
