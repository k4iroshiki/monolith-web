import { notFound } from "next/navigation";
import {
  getAllPostSlugs,
  getPostBySlug,
  getPostSeriesMap,
  getPosts,
} from "@/lib/api/posts";
import { extractHeadings } from "@/lib/extractHeadings";
import { DEFAULT_ORACLE_LOCALE } from "@/lib/i18n/dictionary";
import { ArticleHeader } from "@/components/article/detail/detail-header/ArticleHeader";
import { Content } from "@/components/article/detail/content/Content";
import { MarkdownContent } from "@/components/article/detail/content/MarkdownContent";
import { SeriesNavigation } from "@/components/article/detail/series-navigation/SeriesNavigation";
import { RelatedArticles } from "@/components/article/detail/related-articles/RelatedArticles";
import type { PostSummary } from "@/types/post";
import styles from "./page.module.css";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

function formatDetailDate(iso: string): string {
  return new Intl.DateTimeFormat(DEFAULT_ORACLE_LOCALE === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;

  let post;
  try {
    const res = await getPostBySlug(slug);
    post = res.data;
  } catch {
    notFound();
  }

  const isoDate = post.publishedAt ?? post.createdAt;
  const formattedDate = formatDetailDate(isoDate);
  const tocItems = extractHeadings(post.content);

  const [relatedResult, seriesMapResult] = await Promise.allSettled([
    getPosts({
      category: post.category,
      limit: 4,
      sortBy: "publishedAt",
      sortOrder: "desc",
    }),
    getPostSeriesMap(),
  ]);

  const rawRelated: PostSummary[] =
    relatedResult.status === "fulfilled"
      ? (relatedResult.value.data ?? []).filter((item) => item.id !== post.id).slice(0, 3)
      : [];

  const seriesMap =
    seriesMapResult.status === "fulfilled" ? seriesMapResult.value : {};

  const relatedArticles = rawRelated.map((item) => ({
    slug: item.slug,
    title: item.title,
    excerpt: item.excerpt,
    category: item.category.toLowerCase() as "development" | "creativity",
    date: formatDetailDate(item.publishedAt ?? item.createdAt),
    readTime: item.readTime,
    imageUrl: item.coverImage,
    series: seriesMap[item.id] ?? null,
  }));

  return (
    <div className={styles.page}>
      <ArticleHeader
        title={post.title}
        excerpt={post.excerpt}
        category={post.category}
        date={formattedDate}
        isoDate={isoDate}
        readTime={post.readTime}
        coverImage={post.coverImage}
        tags={post.tags}
        series={post.series}
      />

      <Content
        tocItems={tocItems}
        series={post.series}
        resources={post.resources}
      >
        <MarkdownContent content={post.content} />
      </Content>

      {post.series && (
        <SeriesNavigation series={post.series} currentSlug={slug} />
      )}

      {relatedArticles.length > 0 && (
        <RelatedArticles articles={relatedArticles} />
      )}
    </div>
  );
}
