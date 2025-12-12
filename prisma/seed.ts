// prisma/seed.ts

// Carregamento do .env (Mantenha o dotenv, é crucial)
import * as dotenv from "dotenv";
dotenv.config();

// 1. Importar o driver do PostgreSQL
import { Pool } from "pg";

// 2. Importar a classe do Adaptador Prisma para PostgreSQL
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient, Prisma } from "@prisma/client";

// 3. CORREÇÃO FINAL: Inicializar o Adaptador e passá-lo para o PrismaClient
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

// Passar o adaptador corretamente
const prisma = new PrismaClient({
  adapter: adapter,
});

// ... (O restante do seu código seed)

async function seedDatabase() {
  const images = [
    "https://utfs.io/f/c97a2dc9-cf62-468b-a851-bfd2bdde775f-16p.png",
    "https://utfs.io/f/45331760-899c-4b4b-910e-e00babb6ed81-16q.png",
    "https://utfs.io/f/5832df58-cfd7-4b3f-b102-42b7e150ced2-16r.png",
    "https://utfs.io/f/7e309eaa-d722-465b-b8b6-76217404a3d3-16s.png",
    "https://utfs.io/f/178da6b6-6f9a-424a-be9d-a2feb476eb36-16t.png",
    "https://utfs.io/f/2f9278ba-3975-4026-af46-64af78864494-16u.png",
    "https://utfs.io/f/988646ea-dcb6-4f47-8a03-8d4586b7bc21-16v.png",
    "https://utfs.io/f/60f24f5c-9ed3-40ba-8c92-0cd1dcd043f9-16w.png",
    "https://utfs.io/f/f64f1bd4-59ce-4ee3-972d-2399937eeafc-16x.png",
    "https://utfs.io/f/e995db6d-df96-4658-99f5-11132fd931e1-17j.png",
  ];

  const creativeNames = [
    "Barbearia Vintage",
    "Corte & Estilo",
    "Barba & Navalha",
    "The Dapper Den",
    "Cabelo & Cia.",
    "Machado & Tesoura",
    "Barbearia Elegance",
    "Aparência Impecável",
    "Estilo Urbano",
    "Estilo Clássico",
  ];

  const addresses = [
    "Rua da Barbearia, 123",
    "Avenida dos Cortes, 456",
    "Praça da Barba, 789",
    "Travessa da Navalha, 101",
    "Alameda dos Estilos, 202",
    "Estrada do Machado, 303",
    "Avenida Elegante, 404",
    "Praça da Aparência, 505",
    "Rua Urbana, 606",
    "Avenida Clássica, 707",
  ];

  const services = [
    {
      name: "Corte de Cabelo",
      description: "Estilo personalizado com as últimas tendências.",
      price: 60.0,
      imageUrl:
        "https://utfs.io/f/0ddfbd26-a424-43a0-aaf3-c3f1dc6be6d1-1kgxo7.png",
    },
    {
      name: "Barba",
      description: "Modelagem completa para destacar sua masculinidade.",
      price: 40.0,
      imageUrl:
        "https://utfs.io/f/e6bdffb6-24a9-455b-aba3-903c2c2b5bde-1jo6tu.png",
    },
    {
      name: "Pézinho",
      description: "Acabamento perfeito para um visual renovado.",
      price: 35.0,
      imageUrl:
        "https://utfs.io/f/8a457cda-f768-411d-a737-cdb23ca6b9b5-b3pegf.png",
    },
  ];

  try {
    console.log("🔰 Iniciando seed...");

    // 3. Otimização: Paraleliza a criação de todas as barbearias
    const createBarbershopsPromises = creativeNames.map((name, i) => {
      return prisma.barbershop
        .create({
          data: {
            name: name,
            address: addresses[i],
            imageUrl: images[i],
            phones: ["(11) 99999-9999", "(11) 98888-8888"],
            description: "Descrição gerada automaticamente.",
          },
        })
        .then((barbershop) => {
          // Paraleliza a criação dos serviços para CADA barbearia
          const servicePromises = services.map((service) =>
            prisma.barbershopService.create({
              data: {
                name: service.name,
                description: service.description,
                price: new Prisma.Decimal(service.price),
                imageUrl: service.imageUrl,
                barbershop: { connect: { id: barbershop.id } },
              },
            })
          );
          return Promise.all(servicePromises);
        });
    });

    await Promise.all(createBarbershopsPromises);

    console.log("✅ Seed concluído com sucesso!");
  } catch (err) {
    console.error("❌ Erro no seed:", err);
  } finally {
    await prisma.$disconnect();
  }
}

seedDatabase();
