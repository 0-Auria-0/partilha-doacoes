# Roteiro do vídeo (máximo de 2 minutos)

São cerca de 280 palavras faladas. Grave com a tela do app aberta e uma aba do VS Code ao lado. Os tempos batem com os critérios do professor.

---

### 0:00–0:15 · Problema, objetivo e usuários (0,75 pt)
**Tela:** login do Partilha.
> "Este é o Partilha, uma plataforma de campanhas de doação de alimentos. Instituições como abrigos e bancos de alimentos abrem campanhas, e as pessoas registram o que vão doar. Assim, a coordenação sabe o que vai chegar e confirma cada entrega."

### 0:15–0:35 · Tecnologias e arquitetura (1,0 pt)
**Tela:** README, no diagrama da arquitetura.
> "O front-end é React com Vite, publicado na Vercel. Escolhi a opção Supabase: ele cuida do login com o Authentication, guarda os dados no PostgreSQL e protege tudo com RLS. Para buscar os dados uso o TanStack Query, que guarda em cache e controla carregando e erro. As rotas são do React Router."

### 0:35–0:55 · Pastas, páginas e componentes (1,0 pt)
**Tela:** VS Code, pasta `src` aberta.
> "Em `pages` ficam as telas, com uma subpasta `admin`. Em `components/ui` estão os componentes reutilizáveis, como Botão, Campo, Modal e os estados de carregando e erro. Em `services` ficam as consultas ao Supabase com `useQuery` e `useMutation`. O `DoacaoTicket`, por exemplo, recebe a doação por props e é usado tanto pelo doador quanto pelo admin."

### 0:55–1:20 · Autenticação, perfis, permissões e fluxo dos dados (1,0 pt)
**Tela:** `schema.sql`, nas políticas; depois o `App.jsx`.
> "No cadastro, um gatilho do banco cria o perfil sempre como usuário comum. São dois perfis: doador e administrador. No front, a `RotaAdmin` esconde as telas de gestão, mas quem protege de verdade é o RLS. O doador só enxerga as próprias doações, só doa para campanha ativa e não consegue se tornar admin, nem chamando a API direto. O fluxo é: o componente chama o hook, o hook chama o Supabase, o RLS filtra e o TanStack Query entrega para a tela."

### 1:20–2:00 · Demonstração funcional (1,25 pt)
**Tela:** o app publicado.
1. Entrar como **doador**, abrir uma campanha e **registrar uma doação** com dois alimentos. Mostrar o aviso de sucesso.
2. Mostrar **Minhas doações** com o cupom "Aguardando entrega" e clicar em **Editar itens** para mudar uma quantidade.
3. Digitar `/admin/doacoes` na barra de endereço: o app volta para o início.
4. Sair e entrar como **admin**: o menu muda. Abrir **Doações** e clicar em **Confirmar entrega**.
5. Em **Campanhas**, abrir o modal de nova campanha e mostrar a validação.
> "O admin confirma a entrega, e o doador passa a ver 'Recebida'. É isso, obrigada!"

---

**Antes de gravar:** deixe as duas contas logadas em janelas diferentes (uma anônima) para não perder tempo digitando senha. Publique no YouTube como **Não listado**, e não como Privado.

## Perguntas que o professor pode fazer
- **Por que esconder o botão não basta?** Porque dá para chamar a API pelo console. Por isso as regras ficam no RLS e nos gatilhos do banco.
- **O que faz o `invalidateQueries`?** Marca a lista em cache como desatualizada, e o TanStack Query busca de novo depois de gravar.
- **Por que `is_admin()` fica no schema `private`?** Ela é `SECURITY DEFINER`. Se ficasse em `public`, viraria um endpoint aberto na API.
- **Onde fica a chave do Supabase?** No `.env` (local) e nas variáveis da Vercel. É a chave pública, porque quem protege os dados é o RLS. O `.env` não vai para o GitHub.
- **Por que o filtro fica na URL (`?status=ativa`)?** Assim, ao recarregar ou compartilhar o link, a tela continua igual.
- **O que é o `React.lazy`?** Divisão de código: cada página vira um arquivo separado, baixado só quando a pessoa entra nela. O `Suspense` mostra "Abrindo a página…" enquanto isso.
- **A validação de data fica só na tela?** Não. A tela avisa antes, mas o gatilho do banco bloqueia de novo: alimento vencido e campanha fora do período são recusados mesmo chamando a API direto.
- **Como a edição da doação funciona?** Primeiro grava os itens novos e só depois apaga os antigos. Se algo falhar no meio, a doação não fica sem itens.
