import { route } from "@/lib/server/api";
import { deleteShared, readShared, saveShared, sharedInput } from "@/lib/server/outcomes";

/** What the signed-in student shares for the figures. */
export const GET = route({ name: "me.outcomes.list", access: "user", limit: { max: 60, windowSeconds: 60 } }, async ({ user, db }) => ({
  data: await readShared(db(), user!.id),
}));

/** { consentVersion, outcomes } -> the shared rows, which become exactly this list. */
export const PUT = route({ name: "me.outcomes.share", access: "user", limit: { max: 30, windowSeconds: 600 }, maxBody: 32_768 }, async ({ body, db, today }) => ({
  data: await saveShared(sharedInput(body, ""), { today, db: db() }),
}));

/** Withdraws: every shared row is deleted. Repeating it is harmless. */
export const DELETE = route({ name: "me.outcomes.withdraw", access: "user", limit: { max: 30, windowSeconds: 600 } }, async ({ user, db }) => {
  await deleteShared(db(), user!.id);
  return { data: [] };
});
