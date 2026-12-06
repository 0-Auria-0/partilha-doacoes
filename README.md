# Partilha: Plataforma de Campanhas e Doações de Alimentos

Trabalho individual de **Desenvolvimento Front-end, Etapa 2**
Aluna: **Paula Brêtas Alves** (nº 43)

Instituições como ONGs, abrigos e paróquias abrem **campanhas de arrecadação de alimentos**. Doadores se cadastram, escolhem uma campanha aberta e **registram o que vão doar**: item, quantidade e validade. A coordenação (admin) confere e confirma cada entrega.

---

## 1. Tecnologias e arquitetura (Opção 1: Supabase)

```
React + Vite (frontend, publicado na Vercel)
        │  @supabase/supabase-js  +  TanStack Query
        ▼
Supabase
 ├── Authentication  → login, cadastro e sessão (JWT)
 ├── PostgreSQL      → tabelas do domínio
 ├── API / SDK       → o front consulta as tabelas pelo SDK
 └── RLS / Políticas → quem pode ver e alterar cada linha
```

| Camada | Papel |
|---|---|
| **React** | Interface: páginas, componentes, formulários e rotas. Controla **o que o usuário vê**. |
| **TanStack Query** | Busca os dados remotos, guarda em cache e controla carregando/erro. Depois de gravar, `invalidateQueries` atualiza as listas. |
| **Supabase Auth** | Cria a conta, faz o login e guarda a sessão. |
| **PostgreSQL + RLS** | Guarda os dados e controla **o que o usuário realmente pode fazer**, mesmo que alguém tente chamar a API sem passar pela tela. |

Outras bibliotecas: React Router (rotas) e Fontsource (fontes locais: Bricolage Grotesque nos títulos e Atkinson Hyperlegible Next, fonte criada para leitura fácil por pessoas com baixa visão, no texto).

## 2. Banco de dados

```
auth.users 1──1 PERFIS 1──N DOACOES N──1 CAMPANHAS N──1 INSTITUICOES
                              │
                              1──N ITENS_DOACOES
```

- **PERFIS** (id_perfil, user_id, nome, perfil, created_at): criado **automaticamente** por um gatilho no cadastro, sempre como `usuario`.
- **INSTITUICOES** (id_instituicao, nome, documento, telefone, endereco, ativo)
- **CAMPANHAS** (id_campanha, id_instituicao, titulo, descricao, data_inicio, data_fim, status: planejada/ativa/encerrada)
- **DOACOES** (id_doacao, id_campanha, user_id, data_doacao, status: pendente/recebida/cancelada)
- **ITENS_DOACOES** (id_item_doacao, id_doacao, descricao, quantidade, validade)

O script completo está em [`supabase/schema.sql`](supabase/schema.sql).

## 3. Perfis e permissões

| Ação | Doador (usuario) | Administrador |
|---|---|---|
| Ver campanhas | Ativas e encerradas | Todas, inclusive planejadas |
| Ver instituições | Só as ativas | Todas |
| Cadastrar/editar/excluir instituições e campanhas | ❌ | ✅ |
| Registrar doação | ✅ só em campanha **ativa, dentro do período**, em nome próprio e sem alimento vencido | ✅ |
| Editar os itens da doação | ✅ só da própria doação **pendente** | ✅ |
| Trocar o próprio nome (Meu perfil) | ✅ | ✅ |
| Ver doações | Só as **próprias** | Todas, com o nome do doador |
| Alterar status da doação | Só **cancelar** a própria pendente | Confirmar entrega, cancelar, reabrir |
| Gerenciar usuários (tornar admin) | ❌ (bloqueado por gatilho no banco) | ✅ |

**Frontend × backend:** `RotaAdmin` e o menu escondem as telas de gestão do doador. Isso é só a interface. A proteção real está no banco:
- **RLS** em todas as tabelas, como `user_id = auth.uid()` ou `private.is_admin()`.
- **Gatilhos** que impedem o usuário comum de se promover a admin, doar para campanha encerrada ou fora do período, doar alimento vencido ou marcar a própria doação como "recebida".
- Visitante sem login (`anon`) não acessa nenhuma tabela.

## 4. Organização do projeto React

```
src/
├── main.jsx              # Providers: TanStack Query, Router, Toast, Auth
├── App.jsx               # Mapa de rotas (públicas, protegidas, admin)
├── lib/                  # supabase.js (cliente), queryClient.js, formatos.js, validacoes.js
├── contexts/             # AuthContext (sessão + perfil), ToastContext (avisos)
├── routes/               # RotaProtegida (precisa login), RotaAdmin (precisa admin)
├── layouts/AppLayout.jsx # Topo com menu por perfil + <Outlet />
├── services/             # Consultas ao Supabase + hooks useQuery/useMutation
├── components/
│   ├── ui/               # Botao, Campo, Modal, Estados (Carregando/Erro/Vazio),
│   │                     # StatusSelo, CabecalhoPagina, ConfirmarAcao
│   └── ...               # CampanhaCard, DoacaoTicket, ItensDoacaoForm,
│                         # CampanhaForm, InstituicaoForm, Logo, TelaAcesso
├── pages/                # Login, Cadastro, Inicio, Campanhas, CampanhaDetalhe,
│   └── admin/            # NovaDoacao, MinhasDoacoes, EditarDoacao, MeuPerfil | CampanhasAdmin,
│                         # Instituicoes, DoacoesAdmin, Usuarios
└── styles/global.css     # Paleta, tipografia e layout responsivo
```

**Rotas**

| Rota | Acesso |
|---|---|
| `/login`, `/cadastro` | Pública |
| `/`, `/campanhas`, `/campanhas/:id`, `/campanhas/:id/doar`, `/minhas-doacoes`, `/minhas-doacoes/:id/editar`, `/perfil` | Logado |
| `/admin/campanhas`, `/admin/instituicoes`, `/admin/doacoes`, `/admin/usuarios` | Só admin |

**Desempenho:** as páginas são carregadas sob demanda com `React.lazy` + `Suspense` (o doador nunca baixa o código das telas de admin), e o `vite.config.js` separa React, Supabase e TanStack Query em arquivos próprios, que o navegador guarda em cache.

**Conceitos de React usados:** componentes reutilizáveis com **props** (por exemplo `DoacaoTicket` recebe `doacao`, `mostrarDoador` e `acoes`); **state** com `useState` nos formulários, filtros e modais; **eventos** (`onChange`, `onSubmit`, `onClick`); **formulários** controlados com validação; **listas** com `.map()` e `key`; **renderização condicional** (`isAdmin ? … : …`, `isLoading &&`); **hooks próprios** (`useAuth`, `useToast`, `useCampanhas`…); **Context API**; **filtros na URL** com `useSearchParams`.

---

## 5. Passo a passo para rodar

### 5.1 Criar o banco no Supabase
1. Crie um projeto em [supabase.com](https://supabase.com).
2. Vá em **SQL Editor → New query**, cole todo o `supabase/schema.sql` e clique em **Run**.
3. (Opcional, para testar mais rápido) Em **Authentication**, nas configurações do provedor **Email**, desative a confirmação de e-mail (**Confirm email**).

### 5.2 Rodar no computador
```bash
npm install
cp .env.example .env        # no Windows: copy .env.example .env
# edite o .env com a URL e a chave pública (Project Settings → API Keys: use a chave **publishable**, nunca a secret/service_role)
npm run dev
```

### 5.3 Criar o administrador
1. Abra o site e crie uma conta (ela nasce como doador).
2. No SQL Editor do Supabase, rode trocando pelo seu e-mail:
   ```sql
   update public.perfis set perfil = 'admin'
   where user_id = (select id from auth.users where email = 'seu-email@exemplo.com');
   ```
3. Saia e entre de novo. O menu do admin aparece.

Dica para o vídeo: crie também uma segunda conta de doador para mostrar os dois perfis.

### 5.4 GitHub
```bash
git init
git add .
git commit -m "Estrutura inicial do projeto React + Vite"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/partilha-doacoes.git
git push -u origin main
```
O `.env` está no `.gitignore` e **não** vai para o GitHub. Em vez de um único commit, siga a sequência de 7 commits do guia passo a passo (Passo 7), porque o histórico conta na nota.

### 5.5 Deploy na Vercel
1. Em [vercel.com](https://vercel.com), clique em **Add New → Project** e importe o repositório.
2. Em **Environment Variables**, adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Clique em **Deploy**. O `vercel.json` faz as rotas funcionarem ao recarregar a página.
4. No Supabase, em **Authentication → URL Configuration**, coloque a URL da Vercel em **Site URL**.
