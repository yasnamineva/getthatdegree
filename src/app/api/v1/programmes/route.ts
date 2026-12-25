import { route } from "@/lib/server/api";
import { searchProgrammes } from "@/lib/server/catalogue-api";

/** GET ?country=&field=&level=&language=&q=&hasRecord=true|false&limit=&cursor= */
export const GET = route({ name: "programmes.list", access: "public", limit: { max: 120, windowSeconds: 60 } }, async ({ url, today }) =>
  searchProgrammes(url.searchParams, today),
);
