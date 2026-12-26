import { operator } from "@/lib/operator";

/** Windows cuts a longer mailto address. Cyrillic letters take six characters each, so this is about 250 letters. */
export const MAILTO_MAX = 1900;

export const contactTopics = [
  { id: "applying", label: "Applying to university" },
  { id: "scholarship", label: "A scholarship or a fee discount" },
  { id: "error", label: "Something on the site is wrong" },
  { id: "school", label: "I work at a school" },
  { id: "partner", label: "Partnership or media" },
  { id: "other", label: "Something else" },
] as const;

export type ContactTopic = (typeof contactTopics)[number]["id"];

/**
 * Links that open the visitor's own email with the message filled in. We send nothing ourselves.
 * `fits` is false when the text is too long for an email app link; then it has to be pasted.
 */
export function emailLinks(subject: string, message: string) {
  const s = encodeURIComponent(subject);
  const body = encodeURIComponent(message.trim());
  const start = `mailto:${operator.email}?subject=${s}`;
  const full = body ? `${start}&body=${body}` : start;
  const fits = full.length <= MAILTO_MAX;
  return {
    fits,
    app: fits ? full : start,
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(operator.email)}&su=${s}${body && fits ? `&body=${body}` : ""}`,
  };
}
