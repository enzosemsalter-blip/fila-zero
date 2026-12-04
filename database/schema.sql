-- Fila Zero · Script DDL SQLite (espelho das migrations do Prisma)
-- Para criar o banco manualmente via SQLite CLI:
--   sqlite3 database/fila-zero.db < database/schema.sql

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS "users" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL UNIQUE,
    "password_hash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'CUSTOMER' CHECK ("role" IN ('CUSTOMER', 'STAFF', 'ADMIN')),
    "email_verified_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "sessions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" INTEGER NOT NULL,
    "expires_at" DATETIME NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "auth_tokens" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "type" TEXT NOT NULL CHECK ("type" IN ('EMAIL_VERIFY', 'PASSWORD_RESET')),
    "token_hash" TEXT NOT NULL UNIQUE,
    "expires_at" DATETIME NOT NULL,
    "used_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "categories" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL UNIQUE,
    "sort_order" INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS "establishments" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL UNIQUE,
    "tagline" TEXT NOT NULL,
    "specialty" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "neighborhood" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "distance_label" TEXT NOT NULL DEFAULT '1,2 km',
    "rating" REAL NOT NULL DEFAULT 4.8,
    "review_count" INTEGER NOT NULL DEFAULT 0,
    "code_prefix" TEXT NOT NULL,
    "is_open" BOOLEAN NOT NULL DEFAULT 1,
    "category_id" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("category_id") REFERENCES "categories" ("id")
);

CREATE TABLE IF NOT EXISTS "staff_members" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "establishment_id" INTEGER NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'ATTENDANT' CHECK ("role" IN ('OWNER', 'ATTENDANT')),
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE ("user_id", "establishment_id"),
    FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE,
    FOREIGN KEY ("establishment_id") REFERENCES "establishments" ("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "services" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "establishment_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "avg_minutes" INTEGER NOT NULL DEFAULT 15,
    "is_return" BOOLEAN NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT 1,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY ("establishment_id") REFERENCES "establishments" ("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "queues" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "establishment_id" INTEGER NOT NULL UNIQUE,
    "status" TEXT NOT NULL DEFAULT 'OPEN' CHECK ("status" IN ('OPEN', 'PAUSED')),
    "max_size" INTEGER NOT NULL DEFAULT 50,
    "avg_minutes_per_person" INTEGER NOT NULL DEFAULT 12,
    "ticket_seq" INTEGER NOT NULL DEFAULT 0,
    "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("establishment_id") REFERENCES "establishments" ("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "tickets" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "queue_id" INTEGER NOT NULL,
    "service_id" INTEGER NOT NULL,
    "user_id" INTEGER,
    "guest_name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'WAITING' CHECK ("status" IN ('WAITING', 'CALLED', 'IN_SERVICE', 'DONE', 'NO_SHOW', 'CANCELLED')),
    "on_the_way" BOOLEAN NOT NULL DEFAULT 0,
    "notify_enabled" BOOLEAN NOT NULL DEFAULT 0,
    "joined_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "called_at" DATETIME,
    "started_at" DATETIME,
    "finished_at" DATETIME,
    UNIQUE ("queue_id", "code"),
    FOREIGN KEY ("queue_id") REFERENCES "queues" ("id") ON DELETE CASCADE,
    FOREIGN KEY ("service_id") REFERENCES "services" ("id"),
    FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS "share_links" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ticket_id" INTEGER NOT NULL,
    "token" TEXT NOT NULL UNIQUE,
    "revoked_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("ticket_id") REFERENCES "tickets" ("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "queue_events" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ticket_id" INTEGER NOT NULL,
    "actor_id" INTEGER,
    "type" TEXT NOT NULL CHECK ("type" IN ('JOINED', 'CALLED', 'STARTED', 'FINISHED', 'NO_SHOW', 'CANCELLED', 'ON_THE_WAY', 'ADDED_WALK_IN')),
    "note" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("ticket_id") REFERENCES "tickets" ("id") ON DELETE CASCADE,
    FOREIGN KEY ("actor_id") REFERENCES "users" ("id") ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS "reviews" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "establishment_id" INTEGER NOT NULL,
    "stars" INTEGER NOT NULL CHECK ("stars" BETWEEN 1 AND 5),
    "comment" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE,
    FOREIGN KEY ("establishment_id") REFERENCES "establishments" ("id") ON DELETE CASCADE
);
