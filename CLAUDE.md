# StartTI App: regras do repositório

App da pessoa usuária do StartTI, um orientador de carreira em tecnologia com IA. Um só código em Expo
(React Native + web) roda no celular e no navegador. O sistema fica dividido em repositórios na organização:

| Repositório                                 | Papel                                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `starti-app` (este)                         | App da pessoa usuária em Expo: conta, diagnóstico, níveis e trilhas                        |
| `starti-api`                                | API .NET 10: contas, diagnóstico, planos                                                   |
| `starti-web` (a renomear para `starti-cms`) | CMS da curadoria em Angular                                                                |
| `starti-cms-api`                            | Serviço Python de conteúdo e IA                                                            |
| `starti`                                    | Plataforma: specs das sprints, ADRs, Scrum, mapa dos fluxos e o compose do sistema inteiro |

Specs, decisões de arquitetura (ADRs) e o processo ficam no repositório `starti`. O contrato com a API são os
records `XxxResponse` dela; os tipos em `src/core/**/types.ts` espelham esse contrato.

A base é o app original do projeto (histórico antes da v0.2.0); a versão v0.1.0, feita do zero com expo-router,
continua no histórico como segundo pai do merge que juntou as duas.

## Estrutura

```
App.tsx, index.js       entrada (index.js garante o DOMException antes do React Native)
src/starter/            StarterView (Redux, sessão, fonte), RouterView (telas por situação da sessão) e links
src/pages/              telas: Login, Register, Terms, TermsUpdate, Diagnostic e as abas em Home/
src/components/         componentes visuais (styled-components com o tema do Redux)
src/core/api/           cliente HTTP (renovação de sessão no 401) e erros ProblemDetails
src/core/auth/          sessão: chamadas de conta, cofre do token de renovação, createSession e useSession
src/core/diagnostic/    regras puras do questionário, chamadas da API e useDiagnosticStage
src/core/recommendation/ trilhas recomendadas: chamadas da API e useRecommendation (espera o cálculo do Worker)
src/redux/              loja: authSlice (quem está logado), themeSlice e startiApi (RTK Query)
src/common/theme/       temas claro e escuro; tokens.ts com o padrão visual novo (piloto no TrailCard)
src/testing/            mock da API por rotas, fixtures e renderApp (app inteiro aberto num link)
```

## Regras

- **Sessão (ADR 0015):** token de acesso só em memória (`core/auth/session`). Na web, o de renovação fica no cookie
  `HttpOnly` da API; no celular, vai no corpo (`X-StartTI-Client: native`) e é guardado no `expo-secure-store`.
  Nunca em AsyncStorage nem no Redux.
- **Navegação por situação:** sem sessão, só login e cadastro; com termos pendentes, só o novo aceite; logado, as
  abas e o diagnóstico. Um link para a área logada aberto sem sessão é retomado depois do login.
- **URL da API:** na web publicada, sempre relativa (`/api/...`, o nginx encaminha). No dev web e no celular vem de
  `EXPO_PUBLIC_API_URL` (padrão `http://localhost:5080`).
- **Estado:** quem está logado e o tema no Redux; dados da API no RTK Query (o cache guarda só `{ status, message }`
  como erro); formulário em react-hook-form + zod, espelhando o validador da API.
- **Visual:** fonte Comfortaa, cores de `common/theme` (texto com contraste de pelo menos 4,5:1 nos dois temas).
  SVG com gradiente usa `useSvgId`, para não repetir ids na página web.
- **Toda tela nova vem com teste** (jest-expo + Testing Library, com o app inteiro) e funciona em tela de celular.
- **Acessibilidade:** campos com rótulo, erros com `role="alert"`, abas com `role="tab"`, alvos de toque de pelo
  menos 44 px.
- **Dados sensíveis:** token e senha nunca vão para log.
- **Sem dados de empregadores ou clientes.**
- **Fluxo alterado** atualiza o mapa dos fluxos (`docs/arquitetura/fluxos.md` no `starti`) na mesma tarefa.

## Como rodar

Com a API rodando (repositório `starti-api`, `docker compose up --build`):

```bash
npm install
npm run web        # navegador em http://localhost:8081, chamando a API em :5080
npm start          # QR code para o Expo Go; no celular, use EXPO_PUBLIC_API_URL=http://<ip-da-máquina>:5080
```

O sistema inteiro sobe pelo compose do repositório `starti` (app em http://localhost:8080).

## Verificações (o CI roda as mesmas)

```bash
npm run lint && npm run typecheck && npm run format:check && npm run test:ci && npm run export:web
```

## Versão

O `version` do `package.json` e o do `app.json` têm o mesmo número. Quando o `package.json` muda na `main`, o
workflow cria a release e publica a imagem `ghcr.io/<organização>/starti-app`.
