# IFALTEI

Aplicativo móvel para controle de faltas e frequência acadêmica. O IFALTEI ajuda estudantes a acompanhar quantas aulas podem faltar em cada disciplina antes de ultrapassar o limite permitido, evitando reprovação por falta.

Projeto desenvolvido como Projeto Integrador universitário.

## Sobre o projeto

A cada disciplina cadastrada o aluno informa o total de aulas e o limite de faltas permitido (em %). Conforme as faltas são lançadas, o app calcula automaticamente a frequência geral, o nível de risco de cada matéria e quantas faltas ainda restam dentro do limite seguro.

### Principais funcionalidades

- **Painel inicial** com frequência geral, total de faltas, limite seguro disponível e nível de risco acadêmico (Seguro / Moderado / Alto).
- **Disciplinas**: cadastro, edição e exclusão, definindo total de aulas e percentual máximo de faltas.
- **Lançamento de faltas** por disciplina, com data e quantidade de aulas perdidas.
- **Justificativa de faltas**: anexe documentos (imagem ou arquivo) a uma falta, alterando o status para "Justificada".
- **Relatório analítico** com a situação detalhada de cada disciplina e opção de compartilhamento.
- **Perfil** do estudante (nome, curso e semestre).
- **Tema claro/escuro** automático conforme o sistema.
- **Armazenamento 100% local** com SQLite — os dados ficam no próprio dispositivo.

## Tecnologias

- [Expo](https://docs.expo.dev/versions/v56.0.0/) `~54` e React Native `0.81`
- [Expo Router](https://docs.expo.dev/router/introduction/) (roteamento baseado em arquivos, com typed routes)
- React `19` + TypeScript
- [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) (banco de dados local)
- expo-image-picker, expo-document-picker, expo-file-system e expo-sharing (anexos e exportação)
- React Native Reanimated e Gesture Handler
- Fontes Inter e Manrope (via `@expo-google-fonts`)

## Estrutura do projeto

```
src/
├── app/                    # Telas (Expo Router, file-based routing)
│   ├── _layout.tsx         # Layout raiz: tema, fontes e provider do SQLite
│   ├── (tabs)/             # Abas principais: Início, Disciplinas, Perfil
│   ├── disciplina/[id].tsx # Detalhe da disciplina
│   ├── falta/[id].tsx      # Detalhe/justificativa de uma falta
│   ├── nova-disciplina.tsx # Cadastro de disciplina
│   ├── nova-falta.tsx      # Lançamento de falta
│   └── relatorio.tsx       # Relatório analítico
├── components/             # Componentes reutilizáveis (Txt, TopAppBar)
├── constants/theme.ts      # Cores, espaçamentos, tipografia
├── contexts/ThemeContext   # Provider de tema claro/escuro
└── database/
    ├── schema.ts           # Criação de tabelas e migrações
    └── useBancoDeDados.ts  # Hook com as operações do banco
```

### Modelo de dados (SQLite)

- **disciplinas**: `id`, `nome`, `total_aulas`, `limite_faltas_percentual`, `criado_em`
- **faltas**: `id`, `disciplina_id`, `data_falta`, `quantidade`, `status`, `documento_uri`, `documento_nome`, `criado_em`
- **perfil**: `id`, `nome`, `curso`, `semestre`

## Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) (LTS)
- App **Expo Go** no celular, ou um emulador Android / simulador iOS

### Passos

1. Instale as dependências:

```bash
npm install
```

2. Inicie o servidor de desenvolvimento:

```bash
npm start
```

3. Abra o app a partir do output do terminal:

- Escaneie o QR Code com o app **Expo Go** (Android/iOS)
- Pressione `a` para abrir no **Android**
- Pressione `i` para abrir no **iOS**
- Pressione `w` para abrir no **navegador (web)**

### Outros comandos

```bash
npm run android   # abre direto no Android
npm run ios       # abre direto no iOS
npm run web       # abre no navegador
npm run lint      # verifica o código com o ESLint
```

## Build

O projeto está configurado para [EAS Build](https://docs.expo.dev/build/introduction/). Para gerar um APK de teste (Android):

```bash
npx eas build -p android --profile preview
```

Os perfis de build disponíveis (`development`, `preview`, `production`) estão definidos em `eas.json`.
