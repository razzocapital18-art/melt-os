import { expect, test } from '@playwright/test';

function uniqueSlug(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

test('workspace + prompt CRUD API flow works for authenticated demo user', async ({ request }) => {
  const slug = uniqueSlug('e2e-workspace');
  const workspaceResponse = await request.post('/api/workspaces', {
    data: {
      name: 'E2E Workspace',
      slug,
    },
  });

  expect(workspaceResponse.status()).toBe(201);
  const workspaceBody = await workspaceResponse.json();
  const workspaceId = workspaceBody.data.id as string;
  expect(workspaceId).toBeTruthy();

  const promptResponse = await request.post('/api/prompts', {
    data: {
      workspaceId,
      text: 'best crm for saas startups',
      intentType: 'comparison',
      commercialValue: 5,
    },
  });

  expect(promptResponse.status()).toBe(201);

  const listResponse = await request.get(`/api/prompts?workspaceId=${workspaceId}`);
  expect(listResponse.status()).toBe(200);
  const listBody = await listResponse.json();
  const promptTexts = (listBody.data as Array<{ text: string }>).map((item) => item.text);
  expect(promptTexts).toContain('best crm for saas startups');
});

test('tenant isolation blocks access to unknown workspace', async ({ request }) => {
  const unknownWorkspaceId = '11111111-1111-4111-8111-111111111111';
  const forbiddenResponse = await request.get(`/api/prompts?workspaceId=${unknownWorkspaceId}`);
  expect(forbiddenResponse.status()).toBe(403);
});
