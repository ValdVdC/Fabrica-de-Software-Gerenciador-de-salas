-- Script de inicializacao da role read-only para o Grafana (sigaas_ro)
-- Execucao idempotente via psql (PostgreSQL 16+)
\getenv ro_pass POSTGRES_RO_PASSWORD
SELECT set_config('sigaas.ro_password', :'ro_pass', false);

DO $$
DECLARE
    v_pass TEXT := NULLIF(current_setting('sigaas.ro_password', true), '');
    v_tbl TEXT;
    v_allowed_tables TEXT[] := ARRAY[
        'campus',
        'sala',
        'curso',
        'disciplina',
        'turma',
        'horario',
        'previsao_falta',
        'sugestao_remanejamento',
        'log_alocacao'
    ];
BEGIN
    IF v_pass IS NULL THEN
        RAISE NOTICE 'POSTGRES_RO_PASSWORD nao definida; role sigaas_ro mantida com NOLOGIN.';
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sigaas_ro') THEN
            CREATE ROLE sigaas_ro NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
        END IF;
    ELSE
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sigaas_ro') THEN
            EXECUTE format(
                'CREATE ROLE sigaas_ro WITH LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT',
                v_pass
            );
        ELSE
            EXECUTE format('ALTER ROLE sigaas_ro WITH LOGIN PASSWORD %L', v_pass);
        END IF;
    END IF;

    EXECUTE format('GRANT CONNECT ON DATABASE %I TO sigaas_ro', current_database());
    GRANT USAGE ON SCHEMA public TO sigaas_ro;

    -- Concede SELECT apenas nas tabelas operacionais (exclui usuario.senha_hash)
    FOREACH v_tbl IN ARRAY v_allowed_tables LOOP
        IF to_regclass(format('public.%I', v_tbl)) IS NOT NULL THEN
            EXECUTE format('GRANT SELECT ON TABLE public.%I TO sigaas_ro', v_tbl);
        END IF;
    END LOOP;
END
$$;
