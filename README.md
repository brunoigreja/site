# Site — João Cláudio Corrêa Advocacia

Projeto recriado do zero como um app **Vite + React + TypeScript + Tailwind CSS** simples (sem framework
de servidor), mantendo o mesmo visual e conteúdo do projeto original feito no Lovable. Por ser um site
100% estático (uma única página), fica muito mais simples de manter e publicar — sem chance de erro de
build por dependências específicas de plataforma.

## Antes de publicar: troque os dados de contato

Abra `src/App.tsx` e edite estas linhas no topo do arquivo:

```ts
const WHATSAPP_NUMBER = "5500000000000"; // seu número real, formato internacional, só números
const WHATSAPP_MSG = "Olá, Dr. João Cláudio...";
const OFFICE_QUERY = "Avenida Paulista, 1000, São Paulo"; // endereço real (usado no mapa)
const OFFICE_LABEL = "Av. Exemplo, 1000 — Centro"; // endereço exibido na página
```

## Rodar localmente

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`.

## Publicar na Vercel

**Opção mais simples (recomendada): via GitHub**
1. Crie um repositório no GitHub e suba esta pasta para ele.
2. Em vercel.com → "Add New… → Project" → importe o repositório.
3. A Vercel detecta automaticamente que é um projeto Vite. Não precisa mexer em nada
   (o `vercel.json` já está configurado). Clique em "Deploy".

**Opção via CLI (sem GitHub)**
```bash
npm i -g vercel
vercel
```
Siga as perguntas no terminal (aceite as opções padrão) e depois rode `vercel --prod` para publicar em produção.

## Estrutura

- `src/App.tsx` — todo o conteúdo e seções da página (hero, sobre, áreas, método, contato).
- `src/index.css` — cores, fontes e efeitos visuais (tema escuro/dourado, com botão "Modo Dia").
- `public/` — logo e fotos usadas na página.
