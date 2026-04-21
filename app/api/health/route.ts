import { apiOk } from '@/lib/api/http';

export async function GET() {
  return apiOk({
    status: 'ok',
    service: 'aurix-app',
    timestamp: new Date().toISOString(),
  });
}
