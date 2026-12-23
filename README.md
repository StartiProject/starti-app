# StartTI App

App da pessoa usuária do [StartTI](https://github.com/StartiProject/starti), um orientador de carreira em tecnologia
com IA. Feito em Expo: o mesmo código roda no celular (iOS e Android) e no navegador.

A base é o app original do projeto (login com fundo ilustrado, cinco abas, temas claro e escuro). Nesta versão a
pessoa cria a conta, aceita os termos, responde o diagnóstico em blocos (podendo parar e retomar) e vê os seus níveis
em cada tipo de atividade. Ao concluir, recebe de 1 a 3 trilhas com o porquê, escolhe a sua (que aparece no Início) e,
se esquecer a senha, troca pelo link que chega por e-mail.

## Stack

Expo SDK 58 · React Native 0.88 · React 19 · React Navigation 7 · Redux Toolkit + RTK Query · styled-components ·
react-hook-form + zod · expo-secure-store · jest-expo + Testing Library · nginx para a versão web

## Rodar

```bash
npm install
npm run web
```

Detalhes, regras e verificações em [CLAUDE.md](CLAUDE.md).
