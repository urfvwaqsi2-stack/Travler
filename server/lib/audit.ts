import { getSupabaseAdmin } from '../lib/supabaseAdmin.js';

export interface AuditEntry {
  actorId?: string | null;
  actorEmail?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

export async function recordAuditLog(entry: AuditEntry): Promise<void> {
  const admin = getSupabaseAdmin();
  if (!admin) return;
  try {
    await admin.from('audit_logs').insert({
      actor_id: entry.actorId ?? null,
      actor_email: entry.actorEmail ?? '',
      action: entry.action,
      resource_type: entry.resourceType,
      resource_id: entry.resourceId ?? '',
      details: entry.details ?? {},
      ip_address: entry.ipAddress ?? '',
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record audit entry:', err);
  }
}
