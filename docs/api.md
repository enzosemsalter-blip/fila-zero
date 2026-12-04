# Documentação da API REST — Fila Zero

Todas as rotas estão sob `/api/*` e respondem em JSON.

## Autenticação e Perfil

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/auth/register` | Cria conta de cliente com senha em bcrypt e gera token de verificação. |
| `POST` | `/api/auth/login` | Autentica usuário (`staffOnly: true` exige vínculo em `staff_members`). |
| `POST` | `/api/auth/logout` | Encerra a sessão no banco e remove o cookie `fz_session`. |
| `POST` | `/api/auth/verify-email` | Valida token SHA-256 e marca `email_verified_at`. |
| `POST` | `/api/auth/recover` | Gera token temporário de recuperação de senha (`PASSWORD_RESET`). |
| `POST` | `/api/auth/reset-password` | Redefine a senha e invalida sessões antigas. |
| `PATCH` | `/api/auth/profile` | Atualiza o nome do usuário autenticado. |

## Descoberta e Fila do Cliente

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/establishments?q=&city=&category=` | Busca estabelecimentos com contagem ao vivo e espera estimada. |
| `GET` | `/api/establishments/[slug]` | Retorna detalhes de um estabelecimento, serviços e fila atual. |
| `POST` | `/api/establishments/[slug]/join` | Gera senha transacional (`HZ-024`) e coloca cliente/visitante na fila. |
| `GET` | `/api/tickets/active` | Endpoint consultado a cada **4 segundos** pelo rastreador do cliente. |
| `POST` | `/api/tickets/[id]/on-the-way` | Marca `on_the_way = true` e registra evento `ON_THE_WAY`. |
| `POST` | `/api/tickets/[id]/notify` | Habilita ou desabilita avisos do navegador. |
| `POST` | `/api/tickets/[id]/leave` | Cancela o ticket (`CANCELLED`) e revoga links compartilhados. |
| `POST` | `/api/tickets/[id]/share` | Gera ou retorna token público de compartilhamento. |
| `DELETE` | `/api/tickets/[id]/share` | Revoga o link público de acompanhamento. |
| `GET` | `/api/share/[token]` | Endpoint público consultado a cada **4 segundos** em `/f/[token]`. |

## Painel do Estabelecimento (Requer Staff/Admin)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/painel/[slug]` | Dados ao vivo do painel (métricas, fila de espera e atendimento ativo). |
| `POST` | `/api/painel/[slug]/tickets/[id]/call` | Chama cliente (`WAITING → CALLED`). |
| `POST` | `/api/painel/[slug]/tickets/[id]/start` | Inicia atendimento (`CALLED → IN_SERVICE`). |
| `POST` | `/api/painel/[slug]/tickets/[id]/finish` | Conclui atendimento (`IN_SERVICE/CALLED → DONE`). |
| `POST` | `/api/painel/[slug]/tickets/[id]/no-show` | Registra ausência (`CALLED → NO_SHOW`). |
| `POST` | `/api/painel/[slug]/walk-in` | Adiciona pessoa presencial ao final da fila (`ADDED_WALK_IN`). |
| `PATCH` | `/api/painel/[slug]/settings` | Atualiza espera média, capacidade máxima e status (`OPEN`/`PAUSED`). |

## Demonstração

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/demo/advance` | Avança 1 etapa real na fila (chamada, início ou conclusão) para apresentações. |
