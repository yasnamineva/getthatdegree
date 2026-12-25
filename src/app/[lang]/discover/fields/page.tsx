import { redirect } from "next/navigation";
import { href } from "@/i18n/server";

export default async function FieldsIndex() {
  redirect(await href("/discover#fields"));
}
