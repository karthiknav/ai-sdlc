alter table accounts add column status   varchar(10) not null default 'ACTIVE';
alter table accounts add column nickname varchar(60);
