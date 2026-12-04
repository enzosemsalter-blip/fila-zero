# Fila Zero — Fila Virtual Inteligente

> **Seu tempo vale mais.** Veja a fila antes de sair de casa, entre pelo navegador sem baixar aplicativo e acompanhe sua posição em tempo real.

Aplicação web full-stack desenvolvida a partir do protótipo no Figma, com **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM** e banco de dados relacional **SQLite**.

---

## Sumário

- [Funcionalidades](#funcionalidades)
- [Banco de Dados (SQLite)](#banco-de-dados-sqlite)
- [Credenciais de Demonstração](#credenciais-de-demonstração)
- [Arquitetura e Estrutura de Pastas](#arquitetura-e-estrutura-de-pastas)
- [Como Rodar Localmente](#como-rodar-localmente)
- [Documentação Complementar](#documentação-complementar)

---

## Funcionalidades

### Para quem aguarda na fila
- **Descoberta e busca (`/`, `/buscar`):** filtro por serviço, nome, cidade e categoria (`Saúde`, `Beleza`, `Alimentação`, `Serviços`), destacando a menor espera.
- **Detalhes do estabelecimento (`/lugar/[slug]`):** total de pessoas aguardando, estimativa dinâmica de espera e seleção de tipo de atendimento (ex.: `Consulta geral`, `Retorno`).
- **Entrada na fila (`/lugar/[slug]/entrar/[serviceId]`):** funciona tanto autenticado quanto como visitante (cookie de sessão). Bloqueia filas pausadas ou lotadas.
- **Acompanhamento ao vivo (`/minha-fila`):** atualização automática a cada **4 segundos**, barra visual de posição, ação *"Estou a caminho"*, avisos via Notification API do navegador, chamada na recepção (*"É sua vez!"*) e saída da fila.
- **Compartilhamento público (`/f/[token]`):** link temporário que expira automaticamente quando a pessoa é chamada, sai da fila ou revoga o acesso.

### Para o estabelecimento (Equipe)
- **Painel da equipe (`/painel`):** métricas ao vivo (*Na fila agora*, *Espera média dos últimos 30 minutos*, *Próxima ação*), lista FIFO de espera e ações transacionais:
  - Chamar próxima pessoa (`WAITING → CALLED`)
  - Iniciar atendimento (`CALLED → IN_SERVICE`)
  - Encerrar atendimento (`IN_SERVICE → DONE`)
  - Registrar ausência (`CALLED → NO_SHOW`)
- **Entrada presencial (`/painel/adicionar`):** adiciona pessoas que chegaram ao local sem acessar o site.
- **Configuração da fila (`/painel/configurar`):** ajuste de tempo médio por pessoa, limite máximo e pausa/reabertura de novas entradas.

### Autenticação e Segurança
- Cadastro, login, confirmação de e-mail, recuperação e redefinição de senha e edição de perfil.
- Senhas criptografadas com **bcrypt** (`bcryptjs`).
- Sessões persistidas na tabela `sessions` via cookie `httpOnly`.
- Tokens de e-mail/recuperação armazenados como hash **SHA-256** na tabela `auth_tokens`.

---

## Banco de Dados (SQLite)

O banco completo com os dados de exemplo está versionado junto ao código em **`database/fila-zero.db`**.

Para inspecionar tabelas e registros sem instalar programas, basta arrastar `database/fila-zero.db` para [sqliteviewer.app](https://sqliteviewer.app).

Arquivos relacionados ao banco:
- [`prisma/schema.prisma`](prisma/schema.prisma) — modelagem das 12 tabelas no Prisma.
- [`prisma/migrations/`](prisma/migrations/) — histórico de migrações SQL.
- [`prisma/seed.ts`](prisma/seed.ts) — script que popula categorias, estabelecimentos (`Clínica Horizonte`, `Barbearia Vila Bela`, `Cantina Dona Clara`, `Cartório Central 2º Ofício`, `Laboratório Vida`), fila inicial (`Marina Costa`, `Rafael Lima`, `Bia Souza`, `Caio Alves`) e contas de teste.
- [`database/schema.sql`](database/schema.sql) — DDL SQLite puro com chaves estrangeiras e restrições `CHECK`.
- [`database/seed.sql`](database/seed.sql) — referência SQL dos dados iniciais.
- [`database/consultas.sql`](database/consultas.sql) — consultas SQL de relatório e auditoria.
- [`docs/der.md`](docs/der.md) — Diagrama Entidade-Relacionamento (DER).

---

## Credenciais de Demonstração

| Perfil | E-mail | Senha | Acesso |
|---|---|---|---|
| **Cliente** | `alex@exemplo.com` | `FilaZero@2026` | Entrar na fila, acompanhar, perfil (`/entrar`) |
| **Equipe (Clínica Horizonte)** | `equipe@horizonte.com` | `FilaZero@2026` | Painel administrativo (`/painel/entrar`) |

> Também há uma central de apresentação em **`/demo`** para avançar a fila em tempo real durante a demonstração.

---

## Arquitetura e Estrutura de Pastas

```text
fila-zero/
├─ prisma/                 # Schema Prisma, migrations SQL e seed.ts
├─ database/               # Banco SQLite (.db), DDL puro (schema.sql) e consultas.sql
├─ src/
│  ├─ app/                 # Rotas App Router (públicas, auth, cliente, painel e /api/*)
│  ├─ components/          # Design system e componentes interativos (polling 4s)
│  └─ lib/                 # Conexão Prisma, regras da fila, auth e validadores Zod
├─ tests/unit/             # Testes unitários das regras de negócio (Vitest)
├─ docs/                   # Diagrama ER (der.md) e documentação da API (api.md)
└─ .github/workflows/      # Pipeline CI que valida, testa, builda e gera o .db
```

---

## Como Rodar Localmente

```bash
# 1. Instalar dependências
npm install

# 2. Copiar variáveis de ambiente
cp .env.example .env

# 3. Aplicar migrations e popular o banco SQLite
npx prisma generate
npx prisma migrate deploy
npx tsx prisma/seed.ts

# 4. Rodar testes e servidor de desenvolvimento
npm test
npm run dev
```

---

## Documentação Complementar

- [Diagrama Entidade-Relacionamento (DER)](docs/der.md)
- [Documentação da API REST](docs/api.md)
