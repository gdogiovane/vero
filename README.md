# VERO

Aplicativo pessoal de organização, execução e desenvolvimento.

## Stack
- React + TypeScript + Vite
- Supabase Auth + PostgreSQL
- GitHub Pages + GitHub Actions

## Configuração
1. Instale Node.js LTS.
2. Copie `.env.example` para `.env`.
3. Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os dados públicos do projeto Supabase.
4. Execute `npm install`.
5. Execute `npm run dev`.

## Banco de dados
Execute `supabase/migrations/001_initial_schema.sql` no SQL Editor do Supabase.

## Publicação
O workflow `.github/workflows/deploy.yml` publica automaticamente na branch `main`.
No GitHub, abra Settings → Pages e selecione GitHub Actions.
Cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` em Settings → Secrets and variables → Actions.

O `base` do Vite está configurado para `/vero/`. Se o repositório tiver outro nome, atualize `vite.config.ts`.

## Segurança
Nunca coloque `service_role`, secret key, senha do banco ou tokens privados no frontend ou no GitHub.
A chave publishable/anon é pública e deve ser protegida por políticas RLS no banco.

## Estado atual
O starter inclui autenticação Supabase e uma interface inicial. As tarefas demonstrativas ainda não estão persistidas no banco; os módulos serão conectados gradualmente.
