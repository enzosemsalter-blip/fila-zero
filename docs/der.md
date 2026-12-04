# Diagrama Entidade-Relacionamento (DER) — Fila Zero

Banco de dados relacional **SQLite** composto por **12 tabelas**, garantindo integridade referencial por chaves estrangeiras (`FOREIGN KEY`), unicidade (`UNIQUE`) e auditoria completa de eventos da fila.

```mermaid
erDiagram
  users ||--o{ sessions : "mantem"
  users ||--o{ auth_tokens : "solicita"
  users ||--o{ staff_members : "atua em"
  users ||--o{ tickets : "retira"
  users ||--o{ queue_events : "executa"
  users ||--o{ reviews : "avalia"

  categories ||--o{ establishments : "classifica"
  establishments ||--o{ staff_members : "possui equipe"
  establishments ||--o{ services : "oferece"
  establishments ||--|| queues : "gerencia"
  establishments ||--o{ reviews : "recebe"

  queues ||--o{ tickets : "ordena"
  services ||--o{ tickets : "categoriza"
  tickets ||--o{ share_links : "gera"
  tickets ||--o{ queue_events : "registra"

  users {
    INTEGER id PK
    TEXT name
    TEXT email UK
    TEXT password_hash
    TEXT role
    DATETIME email_verified_at
  }
  sessions {
    TEXT id PK
    INTEGER user_id FK
    DATETIME expires_at
  }
  auth_tokens {
    INTEGER id PK
    INTEGER user_id FK
    TEXT type
    TEXT token_hash UK
    DATETIME expires_at
    DATETIME used_at
  }
  categories {
    INTEGER id PK
    TEXT name
    TEXT slug UK
  }
  establishments {
    INTEGER id PK
    TEXT name
    TEXT slug UK
    TEXT specialty
    TEXT address
    TEXT neighborhood
    TEXT city
    TEXT code_prefix
    BOOLEAN is_open
    INTEGER category_id FK
  }
  staff_members {
    INTEGER id PK
    INTEGER user_id FK
    INTEGER establishment_id FK
    TEXT role
  }
  services {
    INTEGER id PK
    INTEGER establishment_id FK
    TEXT name
    INTEGER avg_minutes
    BOOLEAN is_return
  }
  queues {
    INTEGER id PK
    INTEGER establishment_id FK
    TEXT status
    INTEGER max_size
    INTEGER avg_minutes_per_person
    INTEGER ticket_seq
  }
  tickets {
    INTEGER id PK
    TEXT code
    INTEGER queue_id FK
    INTEGER service_id FK
    INTEGER user_id FK
    TEXT guest_name
    TEXT status
    BOOLEAN on_the_way
    BOOLEAN notify_enabled
    DATETIME joined_at
    DATETIME called_at
    DATETIME started_at
    DATETIME finished_at
  }
  share_links {
    INTEGER id PK
    INTEGER ticket_id FK
    TEXT token UK
    DATETIME revoked_at
  }
  queue_events {
    INTEGER id PK
    INTEGER ticket_id FK
    INTEGER actor_id FK
    TEXT type
    TEXT note
    DATETIME created_at
  }
  reviews {
    INTEGER id PK
    INTEGER user_id FK
    INTEGER establishment_id FK
    INTEGER stars
    TEXT comment
  }
```

## Regras de Integridade e Negócio

1. **Sequência atômica de senhas:** `queues.ticket_seq` é incrementado em transação (`$transaction`) ao gerar cada ticket (`HZ-024`), impedindo códigos duplicados por `UNIQUE(queue_id, code)`.
2. **Posição calculada dinamicamente:** a posição do usuário não é persistida como coluna mutável — é calculada em tempo real pela contagem de tickets `WAITING` na mesma fila com `joined_at` anterior.
3. **Máquina de estados:** `WAITING → CALLED → IN_SERVICE → DONE`, com desvios explícitos para `NO_SHOW` (ausência) e `CANCELLED` (saída voluntária).
4. **Auditoria (`queue_events`):** toda entrada, chamada, início, conclusão, ausência ou sinalização *"Estou a caminho"* grava um evento imutável com timestamp.
