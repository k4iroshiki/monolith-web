import { notFound } from 'next/navigation';
import { PostForm } from '../../../../../components/post-form/PostForm';
import { getPostBySlugAdmin } from '../../../../../lib/api/posts';

interface EditArticlePageProps {
  params: Promise<{ slug: string }>;
}

export default async function EditArticlePage({ params }: EditArticlePageProps) {
  const { slug } = await params;

  let post;
  try {
    const res = await getPostBySlugAdmin(slug);
    post = res.data;
  } catch {
    notFound();
  }

  return (
    <PostForm
      initialData={post}
      availableLanguages={post.availableLanguages ?? []}
    />
  );
}
