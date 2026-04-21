import { inngest } from '@/inngest/client';
import { prisma } from '@/lib/db/client';
import { logAuditEvent } from '@/lib/audit/log';
import { runRecommendationAdapters } from '@/lib/engines';

export const processQueuedScanRun = inngest.createFunction(
  { id: 'process-queued-scan-run' },
  { event: 'scan/run.queued' },
  async ({ event, step }) => {
    const { scanRunId } = event.data as { scanRunId: string };

    const scanRun = await step.run('load-scan-run', async () => {
      return prisma.scanRun.findUniqueOrThrow({ where: { id: scanRunId } });
    });

    await step.run('mark-running', async () => {
      await prisma.scanRun.update({ where: { id: scanRunId }, data: { status: 'running', startedAt: new Date() } });
    });

    const promptText = await step.run('load-prompt', async () => {
      const topPrompt = await prisma.prompt.findFirst({
        where: { workspaceId: scanRun.workspaceId },
        orderBy: [{ commercialValue: 'desc' }, { createdAt: 'asc' }],
      });

      return topPrompt?.text ?? 'best crm for startups';
    });

    await step.run('create-answer-snapshots', async () => {
      const adapterResults = await runRecommendationAdapters(promptText);

      await prisma.answerSnapshot.createMany({
        data: adapterResults.map((result) => ({
          scanRunId,
          workspaceId: scanRun.workspaceId,
          engineKey: result.engineKey,
          promptText: result.promptText,
          rawResponse: result.rawResponse,
        })),
      });
    });

    await step.run('mark-complete', async () => {
      await prisma.scanRun.update({ where: { id: scanRunId }, data: { status: 'completed', completedAt: new Date() } });
    });

    await step.run('log-audit-event', async () => {
      await logAuditEvent({
        workspaceId: scanRun.workspaceId,
        action: 'run',
        entityType: 'scan_run_completed',
        entityId: scanRun.id,
        metadata: { status: 'completed' },
      });
    });

    return { scanRunId };
  }
);
