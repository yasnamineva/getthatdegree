import type { Metadata } from "next";
import { PhotoHero } from "@/components/photo-hero";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { Container, CtaBand } from "@/components/ui";
import { getPost, posts } from "@/lib/blog";
import { formatDate } from "@/lib/format";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

// Sent as one finished page, with no loading placeholder, so the text is in the HTML for search engines too.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  const t = await getT();
  return pageMeta(t, await getLocale(), `/blog/${slug}`, t(post?.title ?? "Blog"), { description: post && t(post.excerpt), index: Boolean(post) });
}

export default async function PostPage({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const t = await getT();
  const locale = await getLocale();

  return (
    <>
      <PhotoHero photo={post.slug}>
          <Link href="/blog" className="text-sm font-semibold text-muted hover:text-primary">
            ← {t("Blog")}
          </Link>
          <p className="mt-6 text-lg text-muted">
            {t(post.tag)} · {formatDate(post.date, locale)}
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-3xl font-semibold leading-tight md:text-5xl">{t(post.title)}</h1>
      </PhotoHero>
      <Container className="py-14 md:py-20">
        <article className="max-w-2xl space-y-8">
          <p className="text-xl leading-relaxed text-foreground/85">{t(post.excerpt)}</p>
          {post.body.map((block, i) => (
            <section key={i}>
              {block.heading && <h2 className="mb-3 font-serif text-2xl font-bold">{t(block.heading)}</h2>}
              <p className="text-lg leading-relaxed text-foreground/80">{t(block.text)}</p>
            </section>
          ))}
        </article>
      </Container>
      <CtaBand
        title={t("Put it into practice.")}
        actions={[
          { label: t("Create free profile"), href: "/signup" },
          { label: t("Browse programmes"), href: "/universities" },
        ]}
      />
    </>
  );
}
