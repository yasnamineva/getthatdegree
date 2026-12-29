import type { Metadata } from "next";
import { PostCard } from "@/components/post-card";
import { PageHero } from "@/components/hero";
import { Container } from "@/components/ui";
import { getLocale, getT } from "@/i18n/server";
import { pageMeta } from "@/lib/seo";
import { posts } from "@/lib/blog";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMeta(t, await getLocale(), "/blog", t("Blog"));
}

export default async function BlogPage() {
  const t = await getT();
  return (
    <>
      <PageHero photo="reading-online" title={t("Blog")} lead={t("Practical guides on choosing universities, preparing documents and meeting every deadline.")} />
      <div className="bg-sand">
        <Container className="py-16 md:py-20">
          <ul className="grid gap-6 md:grid-cols-3">
            {posts.map((post, i) => (
              <li key={post.slug}>
                <PostCard post={post} index={i} />
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </>
  );
}
