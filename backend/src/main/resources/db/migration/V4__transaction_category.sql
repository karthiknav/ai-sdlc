alter table transactions add column category varchar(30);

create index idx_transactions_created on transactions (created_at);
