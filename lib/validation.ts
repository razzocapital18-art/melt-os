import { z } from 'zod';

const slugSchema = z.string().min(2).max(80).regex(/^[a-z0-9-]+$/);

export const paginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const listWorkspaceScopedSchema = z.object({
  workspaceId: z.string().uuid(),
});

export const createWorkspaceSchema = z.object({
  name: z.string().min(2).max(120),
  slug: slugSchema,
});

export const createDomainSchema = z.object({
  workspaceId: z.string().uuid(),
  hostname: z.string().min(3).max(255),
  displayName: z.string().min(2).max(120),
});

export const createPromptSchema = z.object({
  workspaceId: z.string().uuid(),
  text: z.string().min(10).max(600),
  intentType: z.enum(['category', 'alternative', 'comparison', 'implementation', 'purchase']),
  commercialValue: z.number().int().min(1).max(5),
});

export const createCompetitorSchema = z.object({
  workspaceId: z.string().uuid(),
  name: z.string().min(2).max(120),
  domain: z.string().min(3).max(255),
});

export const createScanRunSchema = z.object({
  workspaceId: z.string().uuid(),
  domainId: z.string().uuid(),
  triggerType: z.enum(['manual', 'scheduled', 'api']),
});

export const updateOpportunityStatusSchema = z.object({
  workspaceId: z.string().uuid(),
  opportunityId: z.string().uuid(),
  status: z.enum(['open', 'in_progress', 'completed', 'dismissed']),
});

export const inviteMemberSchema = z.object({
  workspaceId: z.string().uuid(),
  email: z.string().email(),
  role: z.enum(['admin', 'member', 'viewer']),
});

export const updateMemberRoleSchema = z.object({
  workspaceId: z.string().uuid(),
  membershipId: z.string().uuid(),
  role: z.enum(['admin', 'member', 'viewer']),
});
