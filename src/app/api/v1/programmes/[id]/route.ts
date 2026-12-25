import { route } from "@/lib/server/api";
import { programmeDetail } from "@/lib/server/catalogue-api";

export const GET = route({ name: "programmes.get", access: "public", limit: { max: 120, windowSeconds: 60 } }, async ({ params, today }) => ({
  data: programmeDetail(params.id, today),
}));
