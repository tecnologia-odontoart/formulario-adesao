# PDF/Image Extractor

App fullstack com Next.js (App Router), TypeScript e TailwindCSS.

## Rodar local

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Configurar env

Crie um arquivo `.env.local` baseado no `.env.example`:

```bash
copy .env.example .env.local
```

Preencha as variáveis necessárias.

## Rotas existentes

- `/` página inicial
- `/api/health` healthcheck (GET) retorna `{ ok: true, ts: ISOString }`

## Nota sobre limite de upload (V1)

Na Vercel, mantenha o upload em `<= 4MB` na primeira versão.
