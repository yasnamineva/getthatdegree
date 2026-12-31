import { cacheLife } from "next/cache";

/** Today's date in Bulgaria. Refreshed every hour, so a page built ahead stops showing a deadline once it has passed. */
export async function today() {
  "use cache";
  cacheLife("hours");
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Sofia" }).format(new Date());
}
