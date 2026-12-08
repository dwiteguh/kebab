import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

const products = [
  {
    name: "Kebab Original",
    slug: "kebab-original",
    description:
      "Kebab dengan tortilla lembut, daging sapi, sayuran segar, dan saus spesial.",
    price: 12000,
    image: "/images/pp.jpg",
    category: "Kebab",
  },
  {
    name: "Kebab Jumbo",
    slug: "kebab-jumbo",
    description:
      "Porsi lebih besar dengan isian daging sapi dan sayuran melimpah.",
    price: 18000,
    image: "/images/jumbo.jpg",
    category: "Kebab",
  },
  {
    name: "Kebab Mozarella",
    slug: "kebab-mozarella",
    description:
      "Kebab dengan tambahan keju mozzarella yang gurih dan meleleh.",
    price: 20000,
    image: "/images/keju.jpg",
    category: "Kebab",
  },
  {
    name: "Kebab Sosis",
    slug: "kebab-sosis",
    description: "Kebab dengan perpaduan sosis, sayuran, dan saus pilihan.",
    price: 15000,
    image: "/images/sosis.jpg",
    category: "Kebab",
  },
  {
    name: "Kebab Ayam Pedas",
    slug: "kebab-ayam-pedas",
    description:
      "Isian ayam panggang marinasi rempah dengan saus sambal pedas nampol dan selada segar.",
    price: 16000,
    image: "/images/ayam.jpg",
    category: "Kebab",
  },
  {
    name: "Es Teh Tarik",
    slug: "es-teh-tarik",
    description:
      "Minuman teh susu tarik dingin dengan busa lembut dan rasa manis creamy yang pas.",
    price: 8000,
    image: "/images/esteh.jpg",
    category: "Minuman",
  },
];

async function main() {
  const slugs = products.map((p) => p.slug);

  // Hapus produk lama yang tidak ada di daftar seed saat ini
  await prisma.product.deleteMany({
    where: {
      slug: {
        notIn: slugs,
      },
    },
  });

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: product,
      create: product,
    });
  }

  console.log(`Data produk berhasil dimasukkan! (${products.length} menu)`);
}

main()
  .catch((err) => {
    console.error("Gagal seed data:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });