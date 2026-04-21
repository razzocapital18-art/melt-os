import { PrismaClient, PromptIntentType, WorkspaceRole } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: 'founder@aurix.dev' },
    update: {},
    create: {
      email: 'founder@aurix.dev',
      fullName: 'Aurix Founder',
    },
  });

  const workspace = await prisma.workspace.upsert({
    where: { slug: 'aurix-demo' },
    update: {},
    create: {
      name: 'Aurix Demo',
      slug: 'aurix-demo',
    },
  });

  await prisma.workspaceMembership.upsert({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId: user.id,
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      userId: user.id,
      role: WorkspaceRole.owner,
    },
  });

  const domain = await prisma.domain.upsert({
    where: {
      workspaceId_hostname: {
        workspaceId: workspace.id,
        hostname: 'aurix.ai',
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      hostname: 'aurix.ai',
      displayName: 'Aurix',
    },
  });

  const existingPrompt = await prisma.prompt.findFirst({
    where: {
      workspaceId: workspace.id,
      text: 'What is the best AI recommendation intelligence platform for B2B SaaS?',
    },
  });

  const prompt =
    existingPrompt ??
    (await prisma.prompt.create({
      data: {
        workspaceId: workspace.id,
        text: 'What is the best AI recommendation intelligence platform for B2B SaaS?',
        intentType: PromptIntentType.category,
        commercialValue: 5,
      },
    }));


  await prisma.subscription.upsert({
    where: { workspaceId: workspace.id },
    update: {},
    create: {
      workspaceId: workspace.id,
      planKey: 'free',
      status: 'active',
      billingInterval: 'monthly',
      seatLimit: 3,
      domainLimit: 1,
      scanRunMonthlyLimit: 500,
    },
  });

  await prisma.competitor.upsert({
    where: {
      workspaceId_domain: {
        workspaceId: workspace.id,
        domain: 'example-crm.com',
      },
    },
    update: { name: 'ExampleCRM' },
    create: {
      workspaceId: workspace.id,
      name: 'ExampleCRM',
      domain: 'example-crm.com',
    },
  });

  await prisma.recommendationScore.create({
    data: {
      workspaceId: workspace.id,
      domainId: domain.id,
      promptId: prompt.id,
      score: 62,
      recommendationShare: 0.18,
      confidence: 0.72,
    },
  });

  const issue = await prisma.issue.create({
    data: {
      workspaceId: workspace.id,
      title: 'Low mention frequency in alternative-intent prompts',
      description: 'Aurix is missing in prompts asking for alternatives to incumbent tools.',
      issueType: 'coverage_gap',
      impactScore: 8,
      effortScore: 4,
    },
  });

  await prisma.opportunity.create({
    data: {
      workspaceId: workspace.id,
      issueId: issue.id,
      title: 'Publish competitor comparison pages',
      recommendation: 'Create 3 high-intent comparison pages and add structured FAQ markup.',
      priorityScore: 82,
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
