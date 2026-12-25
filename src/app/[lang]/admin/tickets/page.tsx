import Link from "@/components/link";
import { getLocale, getT } from "@/i18n/server";
import { getProgramme } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { openIssues, ticketQueue } from "@/lib/server/admin-data";
import { AdminPage } from "../gate";
import { TicketActions } from "./ticket-actions";

const severity = { high: "High priority", medium: "Medium priority", low: "Low priority" };
const state = { open: "Not started", in_progress: "In progress", resolved: "Resolved", dismissed: "Dismissed" };

export default async function AdminTickets() {
  const t = await getT();
  const locale = await getLocale();
  return (
    <AdminPage title={t("Tickets")} lead={t("Problems people reported and conflicts we found. Oldest first.")}>
      {async ({ db }) => {
        const [open, closed, issues] = await Promise.all([ticketQueue(db, false), ticketQueue(db, true), openIssues(db)]);
        const day = (iso: string) => formatDate(iso.slice(0, 10), locale);
        return (
          <>
            {open.length === 0 && <p className="rounded-[18px] border border-line bg-background p-6">{t("No open tickets.")}</p>}
            <ul className="space-y-5">
              {open.map((ticket) => (
                <li key={ticket.id} className="rounded-[18px] border border-line bg-background p-5 md:p-7">
                  <p className="text-sm font-semibold text-muted">
                    {t(severity[ticket.severity])} · {t(state[ticket.status])} · {day(ticket.created_at)}
                  </p>
                  <h2 className="mt-1 break-words font-serif text-xl font-bold">{ticket.summary}</h2>
                  {ticket.field_name && (
                    <p className="mt-1 text-sm">
                      {t("About")}: <code>{ticket.field_name}</code>
                    </p>
                  )}
                  {ticket.evidence.map((e, i) => (
                    <figure key={i} className="mt-4 border-l-[3px] border-primary pl-3">
                      <blockquote className="whitespace-pre-line break-words">{e.finding}</blockquote>
                      {e.url.startsWith("https://") && (
                        <a href={e.url} target="_blank" rel="noreferrer" className="break-all text-sm font-semibold text-primary underline underline-offset-2">
                          {e.url}
                        </a>
                      )}
                    </figure>
                  ))}
                  {ticket.recommended_action && <p className="mt-4 text-sm">{t(ticket.recommended_action)}</p>}
                  {ticket.user_impact && <p className="mt-1 text-sm font-semibold">{t(ticket.user_impact)}</p>}
                  {ticket.entity_type === "programme" && getProgramme(ticket.entity_id) && (
                    <Link href={`/admin/records/${ticket.entity_id}`} className="mt-4 inline-block font-semibold text-primary underline underline-offset-4">
                      {t("Open the record")}
                    </Link>
                  )}
                  <TicketActions id={ticket.id} status={ticket.status} />
                </li>
              ))}
            </ul>

            <section>
              <h2 className="font-serif text-2xl font-bold">{t("Found by automatic checks")}</h2>
              {issues.length === 0 && <p className="mt-3">{t("Nothing open.")}</p>}
              <ul className="mt-4 space-y-3">
                {issues.map((i) => (
                  <li key={i.id} className="rounded-[18px] border border-control bg-background p-4 text-sm">
                    <p className="font-semibold">
                      {getProgramme(i.entity_id)?.name ?? i.entity_id} · <code>{i.field_name}</code> · {day(i.created_at)}
                    </p>
                    <p>{i.description}</p>
                  </li>
                ))}
              </ul>
            </section>

            {closed.length > 0 && (
              <details className="rounded-[18px] border border-line bg-background p-5">
                <summary className="cursor-pointer font-serif text-xl font-bold">{t("Closed tickets")}</summary>
                <ul className="mt-4 space-y-4 text-sm">
                  {closed.map((ticket) => (
                    <li key={ticket.id} className="break-words">
                      <strong>{ticket.summary}</strong> · {t(state[ticket.status])} · {day(ticket.created_at)}
                      <p>{ticket.resolution}</p>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </>
        );
      }}
    </AdminPage>
  );
}
