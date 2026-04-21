import { apiError, apiOk } from '@/lib/api/http';
import { prisma } from '@/lib/db/client';

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return apiOk({
      status: 'ready',
      dependencies: {
        database: 'ok',
      },
      timestamp: new Date().toISOString(),
    });
  } catch {
    return apiError('internal_error', 'Readiness check failed: database unavailable.', 503);
  }
}
