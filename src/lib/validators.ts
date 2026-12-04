import { z } from "zod";

export const TicketStatusValues = [
  "WAITING",
  "CALLED",
  "IN_SERVICE",
  "DONE",
  "NO_SHOW",
  "CANCELLED",
] as const;
export type TicketStatus = (typeof TicketStatusValues)[number];

export const QueueStatusValues = ["OPEN", "PAUSED"] as const;
export type QueueStatus = (typeof QueueStatusValues)[number];

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe sua senha."),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Digite seu nome completo.")
    .max(80, "Nome muito longo."),
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z
    .string()
    .min(8, "A senha deve ter pelo menos 8 caracteres.")
    .max(100, "Senha muito longa."),
});

export const recoverSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Token inválido."),
  password: z
    .string()
    .min(8, "A senha deve ter pelo menos 8 caracteres.")
    .max(100, "Senha muito longa."),
});

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Digite seu nome.")
    .max(80, "Nome muito longo."),
});

export const joinQueueSchema = z.object({
  serviceId: z.coerce.number().int().positive("Serviço inválido."),
  guestName: z
    .string()
    .trim()
    .min(2, "Informe seu nome para aparecer na fila.")
    .max(60, "Nome muito longo."),
});

export const walkInSchema = z.object({
  serviceId: z.coerce.number().int().positive("Selecione um atendimento."),
  guestName: z
    .string()
    .trim()
    .min(2, "Informe o nome da pessoa.")
    .max(60, "Nome muito longo."),
});

export const queueConfigSchema = z.object({
  avgMinutesPerPerson: z.coerce
    .number()
    .int()
    .min(1, "Mínimo de 1 minuto.")
    .max(180, "Máximo de 180 minutos."),
  maxSize: z.coerce
    .number()
    .int()
    .min(1, "Mínimo de 1 vaga.")
    .max(500, "Máximo de 500 vagas."),
  status: z.enum(QueueStatusValues),
});

export const reviewSchema = z.object({
  stars: z.coerce
    .number()
    .int()
    .min(1, "Escolha entre 1 e 5 estrelas.")
    .max(5, "Escolha entre 1 e 5 estrelas."),
  comment: z
    .string()
    .trim()
    .max(400, "Comentário muito longo (máximo de 400 caracteres).")
    .optional(),
});
