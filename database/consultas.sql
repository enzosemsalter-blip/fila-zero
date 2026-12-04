-- Consultas SQL úteis para inspeção e entrega acadêmica

-- 1. Fila ativa de cada estabelecimento com total de pessoas aguardando e espera estimada
SELECT
  e.name AS estabelecimento,
  c.name AS categoria,
  q.status AS status_fila,
  COUNT(t.id) AS pessoas_aguardando,
  (COUNT(t.id) * q.avg_minutes_per_person) AS espera_estimada_min
FROM establishments e
JOIN categories c ON c.id = e.category_id
JOIN queues q ON q.establishment_id = e.id
LEFT JOIN tickets t ON t.queue_id = q.id AND t.status = 'WAITING'
GROUP BY e.id, q.id
ORDER BY pessoas_aguardando ASC;

-- 2. Ordem de atendimento na Clínica Horizonte (FIFO por joined_at)
SELECT
  ROW_NUMBER() OVER (ORDER BY t.joined_at ASC) AS posicao,
  t.code AS senha,
  t.guest_name AS cliente,
  s.name AS servico,
  t.status,
  t.on_the_way AS a_caminho,
  t.joined_at AS entrou_em
FROM tickets t
JOIN queues q ON q.id = t.queue_id
JOIN establishments e ON e.id = q.establishment_id
JOIN services s ON s.id = t.service_id
WHERE e.slug = 'clinica-horizonte'
  AND t.status IN ('WAITING', 'CALLED', 'IN_SERVICE')
ORDER BY t.joined_at ASC;

-- 3. Tempo médio real dos atendimentos finalizados nos últimos 30 minutos
SELECT
  e.name AS estabelecimento,
  COUNT(t.id) AS atendimentos_concluidos,
  ROUND(AVG((julianday(t.finished_at) - julianday(t.started_at)) * 1440), 1) AS media_minutos
FROM tickets t
JOIN queues q ON q.id = t.queue_id
JOIN establishments e ON e.id = q.establishment_id
WHERE t.status = 'DONE'
  AND t.finished_at >= datetime('now', '-30 minutes')
GROUP BY e.id;

-- 4. Auditoria de eventos da fila (últimas 20 ações)
SELECT
  qe.created_at AS horario,
  t.code AS senha,
  t.guest_name AS pessoa,
  qe.type AS evento,
  COALESCE(u.name, 'Sistema / Visitante') AS ator,
  qe.note AS observacao
FROM queue_events qe
JOIN tickets t ON t.id = qe.ticket_id
LEFT JOIN users u ON u.id = qe.actor_id
ORDER BY qe.created_at DESC
LIMIT 20;
