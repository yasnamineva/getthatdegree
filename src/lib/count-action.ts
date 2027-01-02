import { track } from "@vercel/analytics";
import { postFrom, type UsefulAction } from "@/lib/visits";

// Kept only while the page is open, never stored in the browser. A new post link replaces it.
let post: ReturnType<typeof postFrom> = null;

export const rememberPost = (from: typeof post) => void (post = from);

/** Counts a useful action and the post the visit came from. Nothing else is passed on, and the counter's own rules still apply. */
export const countAction = (action: UsefulAction) => (post ? track(action, post) : track(action));
