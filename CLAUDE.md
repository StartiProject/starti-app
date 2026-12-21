# StartTI App: regras do repositório

App da pessoa usuária do StartTI, um orientador de carreira em tecnologia com IA. Um só código em Expo
(React Native + web) roda no celular e no navegador. O sistema fica dividido em repositórios na organização:

| Repositório                                 | Papel                                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `starti-app` (este)                         | App da pessoa usuária em Expo: conta, diagnóstico e perfil                                 |
| `starti-api`                                | API .NET 10: contas, diagnóstico, planos                                                   |
| `starti-web` (a renomear para `starti-cms`) | CMS da curadoria em Angular                                                                |
| `starti-cms-api`                            | Serviço Python de conteúdo e IA                                                            |
| `starti`                                    | Plataforma: specs das sprints, ADRs, Scrum, mapa dos fluxos e o compose do sistema inteiro |

Specs, decisões de arquitetura (ADRs) e o processo ficam no repositório `starti`. O contrato com a API são os
records `XxxResponse` dela; os tipos em `src/**/types.ts` espelham esse contrato.

## Estrutura

```
src/app/            rotas do expo-router (uma tela por arquivo); (app)/ exige sessão
src/api/            cliente HTTP (renovação de sessão no 401) e erros ProblemDetails
src/auth/           sessão: AuthProvider, chamadas de conta e o cofre do token de renovação
src/diagnostic/     regras puras do questionário, chamadas e queries (TanStack Query)
src/components/     componentes de tela reutilizáveis
src/testing/        mock da API por rotas, fixtures e renderApp (rotas reais)
```

## Regras

- **Sessão (ADR 0015):** token de acesso só em memória. Na web, o de renovação fica no cookie `HttpOnly` da API; no
  celular, vai no corpo (`X-StartTI-Client: native`) e é guardado no `expo-secure-store`. Nunca em AsyncStorage.
- **URL da API:** na web publicada, sempre relativa (`/api/...`, o nginx encaminha). No dev web e no celular vem de
  `EXPO_PUBLIC_API_URL` (padrão `http://localhost:5080`).
- **Estado do servidor** em TanStack Query; formulário em react-hook-form + zod, espelhando o validador da API.
- **Toda tela nova vem com teste** (jest-expo + Testing Library, pelas rotas reais) e funciona em tela de celular.
- **Acessibilidade:** campos com rótulo, erros com `role="alert"`, alvos de toque de pelo menos 44 px.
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
