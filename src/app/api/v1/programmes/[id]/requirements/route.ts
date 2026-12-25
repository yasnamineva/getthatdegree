import { route } from "@/lib/server/api";
import { programmeRequirements } from "@/lib/server/catalogue-api";

export const GET = route({ name: "programmes.requirements", access: "public", limit: { max: 120, windowSeconds: 60 } }, async ({ params, today }) => ({
  data: programmeRequirements(params.id, today),
}));
