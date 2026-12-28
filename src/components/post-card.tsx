"use client";

import { Photo } from "@/components/photo";
import Link from "@/components/link";
import { useLocale, useT } from "@/i18n/client";
import { formatDate } from "@/lib/format";
import type { Post } from "@/lib/blog";

export function PostCard({ post }: { post: Post; index?: number }) {
  const t = useT();
  const locale = useLocale();
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-line bg-white transition-shadow duration-300 hover:shadow-soft"
    >
      <Photo id={post.slug} className="zoom aspect-[16/9]" />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm text-muted">
          {t(post.tag)} · {formatDate(post.date, locale)}
        </p>
        <h3 className="mt-2 font-serif text-lg font-bold leading-[1.3] group-hover:text-primary">{t(post.title)}</h3>
        <p className="mt-2 text-base leading-[1.4]">{t(post.excerpt)}</p>
      </div>
    </Link>
  );
}
