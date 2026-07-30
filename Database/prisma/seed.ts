// =============================================================================
// KairoshiPortfolio — Database Seed
// =============================================================================
// Jalankan: npm run db:seed (dari root)
// =============================================================================

import { PrismaClient, Role, ProjectStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load Server .env
dotenv.config({ path: path.join(__dirname, '../../Server/.env') });

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // ── Admin User ─────────────────────────────────────────────────────────────
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@kairoshi.dev';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123!';

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const hashed = await bcrypt.hash(adminPassword, 12);
    const admin = await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashed,
        role: Role.SUPER_ADMIN,
      },
    });
    console.log(`✅ Admin created: ${admin.email}`);
  } else {
    console.log(`⏭️  Admin already exists: ${adminEmail}`);
  }

  // ── Sample Projects ────────────────────────────────────────────────────────
  const projects = [
    {
      slug: 'kairoshi-portfolio',
      title: 'KairoshiPortfolio',
      description: 'High-Performance Proxy Terminal. Personal portfolio built with Next.js, NestJS, and PostgreSQL.',
      content: `# KairoshiPortfolio\n\nA **high-performance** personal portfolio with a terminal-inspired aesthetic.\n\n## Features\n\n- ⚡ Next.js 15 with App Router\n- 🚀 NestJS REST API\n- 🎨 Tailwind CSS + Framer Motion\n- 🗄️ PostgreSQL + Prisma ORM\n- 🔴 Redis caching\n- ☁️ Cloudinary image hosting\n\n## Architecture\n\nMonorepo with separate Client and Server workspaces, orchestrated via Docker Compose.`,
      thumbnail: null,
      images: [],
      techStack: ['Next.js', 'NestJS', 'TypeScript', 'PostgreSQL', 'Redis', 'Docker', 'Cloudinary'],
      demoUrl: 'https://kairoshi.dev',
      repoUrl: 'https://github.com/kairoshi/portfolio',
      featured: true,
      order: 1,
      status: ProjectStatus.PUBLISHED,
      publishedAt: new Date(),
    },
    {
      slug: 'proxy-terminal-ui',
      title: 'Proxy Terminal UI',
      description: 'A terminal-inspired UI component library built with React and TypeScript.',
      content: `# Proxy Terminal UI\n\nA component library with a **terminal / hacker aesthetic**.\n\n## Components\n\n- \`<Terminal />\` — animated terminal window\n- \`<CommandLine />\` — interactive command input\n- \`<Matrix />\` — matrix rain animation\n\n## Installation\n\n\`\`\`bash\nnpm install proxy-terminal-ui\n\`\`\``,
      thumbnail: null,
      images: [],
      techStack: ['React', 'TypeScript', 'Storybook', 'Rollup'],
      demoUrl: null,
      repoUrl: 'https://github.com/kairoshi/proxy-terminal-ui',
      featured: false,
      order: 2,
      status: ProjectStatus.PUBLISHED,
      publishedAt: new Date(),
    },
  ];

  for (const project of projects) {
    const existing = await prisma.project.findUnique({
      where: { slug: project.slug },
    });

    if (!existing) {
      await prisma.project.create({ data: project });
      console.log(`✅ Project created: ${project.title}`);
    } else {
      console.log(`⏭️  Project exists: ${project.slug}`);
    }
  }

  console.log('\n🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
