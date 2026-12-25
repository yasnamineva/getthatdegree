import { route } from "@/lib/server/api";
import { programmeIntakes } from "@/lib/server/catalogue-api";

export const GET = route({ name: "programmes.intakes", access: "public", limit: { max: 120, windowSeconds: 60 } }, async ({ params, today }) => ({
  data: programmeIntakes(params.id, today),
}));
