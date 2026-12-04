import path from "node:path";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const dbPath = path.resolve(process.cwd(), "database", "fila-zero.db");
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: `file:${dbPath}`,
    },
  },
});

async function main() {
  console.log("Limpando dados anteriores...");
  await prisma.queueEvent.deleteMany();
  await prisma.shareLink.deleteMany();
  await prisma.review.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.queue.deleteMany();
  await prisma.service.deleteMany();
  await prisma.staffMember.deleteMany();
  await prisma.establishment.deleteMany();
  await prisma.category.deleteMany();
  await prisma.authToken.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  const now = new Date();
  const minsAgo = (m: number) => new Date(now.getTime() - m * 60_000);
  const passwordHash = await bcrypt.hash("FilaZero@2026", 10);

  // Usuários de exemplo (iguais ao protótipo do Figma)
  const alex = await prisma.user.create({
    data: {
      name: "Alex Silva",
      email: "alex@exemplo.com",
      passwordHash,
      role: "CUSTOMER",
      emailVerifiedAt: now,
    },
  });

  const helena = await prisma.user.create({
    data: {
      name: "Dra. Helena Moura",
      email: "equipe@horizonte.com",
      passwordHash,
      role: "STAFF",
      emailVerifiedAt: now,
    },
  });

  await prisma.user.create({
    data: {
      name: "Admin Fila Zero",
      email: "admin@filazero.com",
      passwordHash,
      role: "ADMIN",
      emailVerifiedAt: now,
    },
  });

  // Categorias do Figma
  const [saude, beleza, alimentacao, servicos] = await Promise.all([
    prisma.category.create({ data: { name: "Saúde", slug: "saude", sortOrder: 1 } }),
    prisma.category.create({ data: { name: "Beleza", slug: "beleza", sortOrder: 2 } }),
    prisma.category.create({ data: { name: "Alimentação", slug: "alimentacao", sortOrder: 3 } }),
    prisma.category.create({ data: { name: "Serviços", slug: "servicos", sortOrder: 4 } }),
  ]);

  // 1. Clínica Horizonte (estabelecimento principal do Figma)
  const horizonte = await prisma.establishment.create({
    data: {
      name: "Clínica Horizonte",
      slug: "clinica-horizonte",
      tagline: "Cuidado simples, no seu ritmo.",
      specialty: "Clínica geral",
      address: "Rua das Flores, 120",
      neighborhood: "Pinheiros",
      city: "São Paulo, SP",
      distanceLabel: "1,2 km",
      rating: 4.8,
      reviewCount: 326,
      codePrefix: "HZ",
      isOpen: true,
      categoryId: saude.id,
      staff: {
        create: {
          userId: helena.id,
          role: "OWNER",
        },
      },
      services: {
        create: [
          {
            name: "Consulta geral",
            description: "Atendimento presencial",
            avgMinutes: 18,
            isReturn: false,
            sortOrder: 1,
          },
          {
            name: "Retorno",
            description: "Acompanhamento",
            avgMinutes: 10,
            isReturn: true,
            sortOrder: 2,
          },
        ],
      },
      queue: {
        create: {
          status: "OPEN",
          maxSize: 50,
          avgMinutesPerPerson: 12,
          ticketSeq: 23,
        },
      },
    },
    include: {
      services: { orderBy: { sortOrder: "asc" } },
      queue: true,
    },
  });

  const [consultaGeral, retorno] = horizonte.services;
  const horizonteQueue = horizonte.queue!;

  // Atendimentos recentes finalizados (últimos 30 min) para média real de ~12 min
  await prisma.ticket.createMany({
    data: [
      {
        code: "HZ-018",
        queueId: horizonteQueue.id,
        serviceId: consultaGeral.id,
        guestName: "Lucas Ferreira",
        status: "DONE",
        joinedAt: minsAgo(48),
        calledAt: minsAgo(36),
        startedAt: minsAgo(35),
        finishedAt: minsAgo(23),
      },
      {
        code: "HZ-019",
        queueId: horizonteQueue.id,
        serviceId: consultaGeral.id,
        guestName: "Paula Mendes",
        status: "DONE",
        joinedAt: minsAgo(34),
        calledAt: minsAgo(22),
        startedAt: minsAgo(21),
        finishedAt: minsAgo(9),
      },
    ],
  });

  // 4 pessoas aguardando na Clínica Horizonte (nomes exatos do Figma)
  const waitingHorizonte = [
    {
      code: "HZ-020",
      guestName: "Marina Costa",
      serviceId: consultaGeral.id,
      joinedAt: minsAgo(19),
    },
    {
      code: "HZ-021",
      guestName: "Rafael Lima",
      serviceId: consultaGeral.id,
      joinedAt: minsAgo(14),
    },
    {
      code: "HZ-022",
      guestName: "Bia Souza",
      serviceId: retorno.id,
      joinedAt: minsAgo(11),
    },
    {
      code: "HZ-023",
      guestName: "Caio Alves",
      serviceId: consultaGeral.id,
      joinedAt: minsAgo(8),
    },
  ];

  for (const person of waitingHorizonte) {
    const ticket = await prisma.ticket.create({
      data: {
        code: person.code,
        queueId: horizonteQueue.id,
        serviceId: person.serviceId,
        guestName: person.guestName,
        status: "WAITING",
        joinedAt: person.joinedAt,
      },
    });
    await prisma.queueEvent.create({
      data: {
        ticketId: ticket.id,
        type: "JOINED",
        note: `${person.guestName} entrou na fila`,
        createdAt: person.joinedAt,
      },
    });
  }

  // 2. Barbearia Vila Bela
  const vilaBela = await prisma.establishment.create({
    data: {
      name: "Barbearia Vila Bela",
      slug: "barbearia-vila-bela",
      tagline: "Corte e barba sem pressa, no horário certo.",
      specialty: "Barbearia",
      address: "Rua Harmonia, 412",
      neighborhood: "Vila Madalena",
      city: "São Paulo, SP",
      distanceLabel: "2,1 km",
      rating: 4.9,
      reviewCount: 214,
      codePrefix: "VB",
      isOpen: true,
      categoryId: beleza.id,
      services: {
        create: [
          {
            name: "Corte masculino",
            description: "Acabamento na tesoura ou máquina",
            avgMinutes: 25,
            sortOrder: 1,
          },
          {
            name: "Barba completa",
            description: "Toalha quente e navalha",
            avgMinutes: 15,
            sortOrder: 2,
          },
        ],
      },
      queue: {
        create: {
          status: "OPEN",
          maxSize: 30,
          avgMinutesPerPerson: 20,
          ticketSeq: 11,
        },
      },
    },
    include: { services: true, queue: true },
  });

  await prisma.ticket.createMany({
    data: [
      {
        code: "VB-010",
        queueId: vilaBela.queue!.id,
        serviceId: vilaBela.services[0].id,
        guestName: "Bruno Rocha",
        status: "WAITING",
        joinedAt: minsAgo(15),
      },
      {
        code: "VB-011",
        queueId: vilaBela.queue!.id,
        serviceId: vilaBela.services[1].id,
        guestName: "Diego Martins",
        status: "WAITING",
        joinedAt: minsAgo(6),
      },
    ],
  });

  // 3. Cantina Dona Clara
  const donaClara = await prisma.establishment.create({
    data: {
      name: "Cantina Dona Clara",
      slug: "cantina-dona-clara",
      tagline: "Massas artesanais feitas na hora.",
      specialty: "Restaurante",
      address: "Av. Paulista, 980",
      neighborhood: "Bela Vista",
      city: "São Paulo, SP",
      distanceLabel: "3,4 km",
      rating: 4.7,
      reviewCount: 518,
      codePrefix: "DC",
      isOpen: true,
      categoryId: alimentacao.id,
      services: {
        create: [
          {
            name: "Mesa para 2 pessoas",
            description: "Salão interno ou varanda",
            avgMinutes: 15,
            sortOrder: 1,
          },
          {
            name: "Mesa para 4+ pessoas",
            description: "Salão principal",
            avgMinutes: 25,
            sortOrder: 2,
          },
        ],
      },
      queue: {
        create: {
          status: "OPEN",
          maxSize: 40,
          avgMinutesPerPerson: 15,
          ticketSeq: 42,
        },
      },
    },
    include: { services: true, queue: true },
  });

  await prisma.ticket.createMany({
    data: [
      {
        code: "DC-040",
        queueId: donaClara.queue!.id,
        serviceId: donaClara.services[0].id,
        guestName: "Camila Duarte",
        status: "WAITING",
        joinedAt: minsAgo(18),
      },
      {
        code: "DC-041",
        queueId: donaClara.queue!.id,
        serviceId: donaClara.services[1].id,
        guestName: "Pedro Henrique",
        status: "WAITING",
        joinedAt: minsAgo(10),
      },
      {
        code: "DC-042",
        queueId: donaClara.queue!.id,
        serviceId: donaClara.services[0].id,
        guestName: "Julia Nogueira",
        status: "WAITING",
        joinedAt: minsAgo(4),
      },
    ],
  });

  // 4. Cartório Central 2º Ofício
  const cartorio = await prisma.establishment.create({
    data: {
      name: "Cartório Central 2º Ofício",
      slug: "cartorio-central",
      tagline: "Autenticações e firmas com previsão clara.",
      specialty: "Atendimento documental",
      address: "Rua Boa Vista, 200",
      neighborhood: "Centro",
      city: "São Paulo, SP",
      distanceLabel: "4,0 km",
      rating: 4.5,
      reviewCount: 189,
      codePrefix: "CC",
      isOpen: true,
      categoryId: servicos.id,
      services: {
        create: [
          {
            name: "Reconhecimento de firma",
            description: "Balcão rápido",
            avgMinutes: 8,
            sortOrder: 1,
          },
          {
            name: "Certidões e registros",
            description: "Atendimento completo",
            avgMinutes: 15,
            sortOrder: 2,
          },
        ],
      },
      queue: {
        create: {
          status: "OPEN",
          maxSize: 80,
          avgMinutesPerPerson: 8,
          ticketSeq: 105,
        },
      },
    },
    include: { services: true, queue: true },
  });

  await prisma.ticket.create({
    data: {
      code: "CC-105",
      queueId: cartorio.queue!.id,
      serviceId: cartorio.services[0].id,
      guestName: "Marcos Prado",
      status: "WAITING",
      joinedAt: minsAgo(5),
    },
  });

  // 5. Laboratório Vida (Campinas - fila pausada para demonstrar estado indisponível)
  await prisma.establishment.create({
    data: {
      name: "Laboratório Vida",
      slug: "laboratorio-vida",
      tagline: "Exames e coletas com agilidade.",
      specialty: "Análises clínicas",
      address: "Av. Júlio de Mesquita, 540",
      neighborhood: "Cambuí",
      city: "Campinas, SP",
      distanceLabel: "1,8 km",
      rating: 4.6,
      reviewCount: 142,
      codePrefix: "LV",
      isOpen: false,
      categoryId: saude.id,
      services: {
        create: [
          {
            name: "Coleta de sangue",
            description: "Atendimento por ordem de chegada",
            avgMinutes: 10,
            sortOrder: 1,
          },
        ],
      },
      queue: {
        create: {
          status: "PAUSED",
          maxSize: 40,
          avgMinutesPerPerson: 10,
          ticketSeq: 0,
        },
      },
    },
  });

  // Avaliações iniciais
  await prisma.review.createMany({
    data: [
      {
        userId: alex.id,
        establishmentId: horizonte.id,
        stars: 5,
        comment: "Entrei na fila de casa e fui atendido sem esperar na recepção.",
        createdAt: minsAgo(120),
      },
      {
        userId: helena.id,
        establishmentId: horizonte.id,
        stars: 5,
        comment: "Previsão de tempo bateu certinho com o horário da consulta.",
        createdAt: minsAgo(60),
      },
      {
        userId: alex.id,
        establishmentId: vilaBela.id,
        stars: 5,
        comment: "Cheguei faltando 1 pessoa e sentei na cadeira na hora.",
        createdAt: minsAgo(35),
      },
    ],
  });

  console.log("Seed concluído com sucesso! Banco pronto em:", dbPath);
}

main()
  .catch((e) => {
    console.error("Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
