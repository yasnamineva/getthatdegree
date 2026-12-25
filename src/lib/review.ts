// Shared shapes for review links (supabase/migrations/20261102120000_review_links.sql).

export type ReviewComment = { id: string; quote: string | null; comment: string; author: string; created_at: string };

export type ReviewSnapshot = {
  title: string;
  kind: string;
  body: string;
  studentName: string | null;
  message: string | null;
  expiresAt: string;
  comments: ReviewComment[];
};

export const MAX_COMMENTS_PER_LINK = 200;
export const isToken = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f-]{36}$/i.test(s);
