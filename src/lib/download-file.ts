import { countAction } from "@/lib/count-action";

/** Saves a calendar file made in the browser. Nothing in it is sent anywhere; we only count that a file was saved. */
export function downloadFile(name: string, text: string) {
  countAction("Added a date to a calendar");
  const url = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  // Safari still reads the address after the click.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
