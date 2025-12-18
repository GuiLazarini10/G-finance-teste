# G-Finance (MVP)

MVP ERP SaaS multi-tenant (Empresa/Filial) com Node.js, Express, Prisma, PostgreSQL e JWT. Frontend React com Vite e Tailwind CSS implementado com todas as funcionalidades.

## Stack
- **Backend**: Node.js 18, TypeScript, Express, Prisma ORM, JWT
- **Frontend**: React 18, Vite, TypeScript, React Router, Tailwind CSS
- **DB**: PostgreSQL 15
- **Infra**: Docker + Docker Compose

## Estrutura de Pastas
```
.
├── backend/
│   ├── src/
│   │   ├── config/ (env.ts, prisma.ts)
│   │   ├── middlewares/ (auth.ts, tenant.ts, errorHandler.ts)
│   │   ├── repositories/ (ProductRepository, SaleRepository, UserRepository, etc)
│   │   ├── services/ (AuthService, ProductService, SaleService, DashboardService)
│   │   ├── controllers/ (Auth, Product, Sale, Dashboard, Branch)
│   │   ├── routes/ (index.ts)
│   │   ├── integrations/ (asaasMock.ts)
│   │   └── types/ (express.d.ts)
│   ├── prisma/ (schema.prisma, seed.ts)
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/ (Login, BranchSelect, Dashboard, Products, Sales)
│   │   ├── components/ (Layout, ProtectedRoute)
│   │   ├── api.ts (API client)
│   │   ├── AuthContext.tsx (auth state + localStorage)
│   │   └── App.tsx (routing)
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yml
```

## Modelagem (Prisma)
Entidades: Empresa, Filial(empresa), Usuario(empresa), Produto(filial+empresa), Venda(filial+empresa), ItemVenda(venda+produto+empresa+filial), ContaReceber(venda+empresa+filial, status `PENDENTE|PAGO`).
Todas as tabelas operacionais têm `empresaId` e `filialId` (quando aplicável). Índices por `(empresaId, filialId)` para filtros e segurança.

## Segurança Multi-tenant
- JWT carrega `userId` e `empresaId`.
- Header obrigatório `x-filial-id` por requisição; middleware valida se filial pertence à empresa do usuário.
- `authMiddleware` injeta `{ userId, empresaId }`; `tenantMiddleware` injeta `filialId` e bloqueia filiais de outras empresas.
- Repositories SEMPRE recebem `empresaId` e `filialId` e filtram por ambos. Nenhum service acessa `req/res`.
- Ex: Produto só é acessado com `empresaId` e `filialId`; operações por `id` fazem verificação prévia para evitar vazamento.

## Fluxo de Venda (Transação Única)
O backend já faz tudo numa transação só:
1. Valida itens e estoque por filial.
2. Calcula totais.
3. Cria venda + itens, baixa estoque e cria conta a receber (status PENDENTE).
4. Mock ASAAS gera/loga boleto; se algo falhar, tudo é revertido.

## Endpoints Principais (prefixo `/api`)
- `POST /auth/login` { email, password } -> { token }
- `GET /branches` (auth) -> lista filiais da empresa
- `GET /products` (auth + tenant)
- `POST /products` (auth + tenant)
- `PUT /products/:id` (auth + tenant)
- `DELETE /products/:id` (auth + tenant)
- `POST /sales` (auth + tenant) -> finaliza venda (transação)
- `GET /dashboard` (auth + tenant) -> { totalSold, pending[] }

Headers obrigatórios em rotas tenant:
- `Authorization: Bearer <JWT>`
- `x-filial-id: <id da filial do usuário>`

## Como Rodar (com Docker) — passo a passo simples
Pré-requisito: Docker Desktop aberto.

Opção A (scripts prontos no Windows PowerShell):
- Iniciar: `./start-docker.ps1`
- Reiniciar: `./restart-docker.ps1`

Opção B (scripts prontos em Linux/macOS):
- Iniciar: `./start-docker.sh`
- Reiniciar: `./restart-docker.sh`

Opção C (comandos diretos):
- Subir tudo: `docker compose up -d --build`
- Derrubar: `docker compose down`

Depois de subir:
- Rodar seed (dados de teste): `docker compose exec api npm run seed`
- Frontend: http://localhost:5173
- API: http://localhost:3001/api
- Logins prontos (ambos na mesma empresa):
  - `admin@gfinance.com` / `admin123`
  - `tester@gfinance.com` / `tester123`

## Como Rodar (sem Docker)
Pré-requisitos: Node 18+ e PostgreSQL locais.

Backend
1) Crie `backend/.env`:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/gfinance?schema=public
JWT_SECRET=dev-secret-change-me
PORT=3001
```
2) Suba o backend:
```
cd backend
npm install
npx prisma generate
npx prisma db push
npm run seed
npm run dev
```
  - API em: http://localhost:3001/api

Frontend
1) Crie `frontend/.env.local`:
```
VITE_API_BASE_URL=http://localhost:3001/api
```
2) Suba o frontend:
```
cd frontend
npm install
npm run dev
```
  - Frontend em: http://localhost:5173

## Testes Unitários (backend)
- Pré-requisito: dependências instaladas em `backend` (`npm install`).
- Rodar todos os testes:
```bash
cd backend
npm test -- --runInBand
```
- Se estiver usando Docker e quiser rodar dentro do container da API:
```bash
docker compose exec api npm test -- --runInBand
```
  - A flag `--runInBand` evita paralelismo e reduz consumo de memória.

## Validando Isolamento entre Filiais

### Via Interface (Frontend)

1. Faça login com `admin@gfinance.com` / `admin123`
2. Selecione a **Filial 1** (Matriz)
3. Acesse **Produtos** e crie alguns produtos
4. Vá em **Dashboard** e observe os dados
5. Clique em **Trocar Filial** e selecione **Filial 2** (Filial Centro)
6. Observe que os produtos e vendas são diferentes - **isolamento total entre filiais**
7. Crie produtos na Filial 2 e confirme que não aparecem na Filial 1

### Via API (cURL/Postman)

1. Faça login e obtenha o JWT (contém `empresaId`):
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gfinance.com","password":"admin123"}'
```

2. Liste filiais da empresa:
```bash
curl http://localhost:3001/api/branches \
  -H "Authorization: Bearer <TOKEN>"
```

3. Acesse produtos da Filial 1:
```bash
curl http://localhost:3001/api/products \
  -H "Authorization: Bearer <TOKEN>" \
  -H "x-filial-id: 1"
```

4. Tente acessar com `x-filial-id` de outra empresa: retorna `403 Forbidden`
5. Os repositórios sempre filtram por `empresaId` + `filialId`, garantindo isolamento total

## Observações Rápidas
- Multi-tenant: `Authorization` (JWT) + `x-filial-id` obrigatório nas rotas da filial.
- Isolamento: validado em middleware e nos repositórios (sempre filtra por empresa/filial).
- Venda: transação única garante baixa de estoque e criação de conta a receber.
- Dados de teste: `admin@gfinance.com` / `admin123` + seed automático.
- Docker: scripts `start-docker.ps1` e `restart-docker.ps1` para facilitar.

## Funcionalidades Implementadas no Frontend

✅ **Autenticação & Multi-Tenant**
- Login com JWT
- Seleção de filial após login
- Persistência de sessão em localStorage
- Rotas protegidas (redirect automático se não autenticado)
- Header `x-filial-id` enviado automaticamente em todas as requisições

✅ **Dashboard**
- Total vendido da filial selecionada
- Lista de títulos pendentes (Contas a Receber)
- Atualização em tempo real

✅ **Gestão de Produtos (CRUD)**
- Listagem de produtos da filial
- Criação de produto (nome, preço custo, preço venda, estoque)
- Edição de produto existente
- Exclusão de produto

✅ **Fluxo de Venda**
- Listagem de produtos disponíveis
- Carrinho de compras interativo
- Cálculo de totais
- Finalização de venda (transação única no backend)
- Baixa automática de estoque
- Criação de título em Contas a Receber

✅ **UI/UX**
- Tailwind CSS para estilização
- Layout responsivo
- Navegação intuitiva
- Feedback de erros e sucessos
