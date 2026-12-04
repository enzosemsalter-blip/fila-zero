-- Fila Zero · Dados iniciais de exemplo (SQLite)
-- O script principal de seed é prisma/seed.ts (que gera hashes bcrypt reais).
-- Este arquivo documenta os registros iniciais para referência SQL pura.

INSERT OR IGNORE INTO "categories" ("id", "name", "slug", "sort_order") VALUES
  (1, 'Saúde', 'saude', 1),
  (2, 'Beleza', 'beleza', 2),
  (3, 'Alimentação', 'alimentacao', 3),
  (4, 'Serviços', 'servicos', 4);

INSERT OR IGNORE INTO "establishments" (
  "id", "name", "slug", "tagline", "specialty", "address", "neighborhood", "city",
  "distance_label", "rating", "review_count", "code_prefix", "is_open", "category_id"
) VALUES
  (1, 'Clínica Horizonte', 'clinica-horizonte', 'Cuidado simples, no seu ritmo.', 'Clínica geral', 'Rua das Flores, 120', 'Pinheiros', 'São Paulo, SP', '1,2 km', 4.8, 326, 'HZ', 1, 1),
  (2, 'Barbearia Vila Bela', 'barbearia-vila-bela', 'Corte e barba sem pressa, no horário certo.', 'Barbearia', 'Rua Harmonia, 412', 'Vila Madalena', 'São Paulo, SP', '2,1 km', 4.9, 214, 'VB', 1, 2),
  (3, 'Cantina Dona Clara', 'cantina-dona-clara', 'Massas artesanais feitas na hora.', 'Restaurante', 'Av. Paulista, 980', 'Bela Vista', 'São Paulo, SP', '3,4 km', 4.7, 518, 'DC', 1, 3),
  (4, 'Cartório Central 2º Ofício', 'cartorio-central', 'Autenticações e firmas com previsão clara.', 'Atendimento documental', 'Rua Boa Vista, 200', 'Centro', 'São Paulo, SP', '4,0 km', 4.5, 189, 'CC', 1, 4),
  (5, 'Laboratório Vida', 'laboratorio-vida', 'Exames e coletas com agilidade.', 'Análises clínicas', 'Av. Júlio de Mesquita, 540', 'Cambuí', 'Campinas, SP', '1,8 km', 4.6, 142, 'LV', 0, 1);

INSERT OR IGNORE INTO "services" ("id", "establishment_id", "name", "description", "avg_minutes", "is_return", "active", "sort_order") VALUES
  (1, 1, 'Consulta geral', 'Atendimento presencial', 18, 0, 1, 1),
  (2, 1, 'Retorno', 'Acompanhamento', 10, 1, 1, 2),
  (3, 2, 'Corte masculino', 'Acabamento na tesoura ou máquina', 25, 0, 1, 1),
  (4, 2, 'Barba completa', 'Toalha quente e navalha', 15, 0, 1, 2),
  (5, 3, 'Mesa para 2 pessoas', 'Salão interno ou varanda', 15, 0, 1, 1),
  (6, 3, 'Mesa para 4+ pessoas', 'Salão principal', 25, 0, 1, 2),
  (7, 4, 'Reconhecimento de firma', 'Balcão rápido', 8, 0, 1, 1),
  (8, 4, 'Certidões e registros', 'Atendimento completo', 15, 0, 1, 2),
  (9, 5, 'Coleta de sangue', 'Atendimento por ordem de chegada', 10, 0, 1, 1);

INSERT OR IGNORE INTO "queues" ("id", "establishment_id", "status", "max_size", "avg_minutes_per_person", "ticket_seq") VALUES
  (1, 1, 'OPEN', 50, 12, 23),
  (2, 2, 'OPEN', 30, 20, 11),
  (3, 3, 'OPEN', 40, 15, 42),
  (4, 4, 'OPEN', 80, 8, 105),
  (5, 5, 'PAUSED', 40, 10, 0);
