import { getLocale, getT } from "@/i18n/server";
import { formatDate } from "@/lib/format";
import { auditTrail } from "@/lib/server/admin-data";
import { AdminPage } from "../gate";

const actions: Record<string, string> = {
  "record.saved": "Saved a new version",
  "record.submitted": "Submitted for review",
  "record.approve": "Approved",
  "record.reject": "Rejected",
  "record.request_research": "Sent back for research",
  "record.imported": "Imported from the files",
  "ticket.open": "Reopened a ticket",
  "ticket.in_progress": "Took a ticket",
  "ticket.resolved": "Resolved a ticket",
  "ticket.dismissed": "Dismissed a ticket",
  "reminders.run": "Sent the daily reminders",
};

export default async function AdminAudit() {
  const t = await getT();
  const locale = await getLocale();
  return (
    <AdminPage title={t("Audit trail")} lead={t("Who changed what, newest first. Entries can't be edited or deleted.")}>
      {async ({ db, role }) => {
        if (role !== "admin") return <p className="rounded-[18px] border border-line bg-background p-6">{t("Only admins can see the audit trail.")}</p>;
        const events = await auditTrail(db);
        if (!events.length) return <p className="rounded-[18px] border border-line bg-background p-6">{t("Nothing has happened yet.")}</p>;
        return (
          <ol className="divide-y divide-line rounded-[18px] border border-line bg-background px-5">
            {events.map((e) => (
              <li key={e.id} className="grid gap-1 py-4 text-sm sm:grid-cols-[170px_1fr]">
                <span className="text-muted">
                  {formatDate(e.created_at.slice(0, 10), locale)}, {e.created_at.slice(11, 16)} UTC
                </span>
                <span className="min-w-0 break-words">
                  <strong>{t(actions[e.action] ?? e.action)}</strong> · {e.entity_id}
                  <span className="block text-muted">
                    {e.actor_id ? t("Account {id}", { id: e.actor_id.slice(0, 8) }) : t("Automatic")} · {summary(e.metadata_redacted)}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        );
      }}
    </AdminPage>
  );
}

const summary = (meta: Record<string, unknown>) =>
  Object.entries(meta)
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
    .join(" · ");
