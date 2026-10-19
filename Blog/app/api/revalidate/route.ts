// =============================================================================
// KairoshiPortfolio Blog — On-Demand Revalidation Route Handler
// =============================================================================
// Endpoint: POST /api/revalidate
//
// Dipanggil oleh Server (NestJS) setelah create/update/delete post.
// Memvalidasi secret lalu trigger revalidateTag sesuai event.
//
// Body JSON yang diharapkan:
// {
//   "secret": "...",          ← harus cocok dengan REVALIDATE_SECRET
//   "event": "post.created" | "post.updated" | "post.deleted",
//   "slug": "my-article",     ← slug baru / slug saat ini
//   "oldSlug": "old-slug"     ← opsional, slug sebelum rename (hanya saat update)
// }
// =============================================================================

import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';

type RevalidateEvent = 'post.created' | 'post.updated' | 'post.deleted';

interface RevalidatePayload {
  secret: string;
  event: RevalidateEvent;
  slug?: string;
  oldSlug?: string;
}

export async function POST(req: NextRequest) {
  let body: RevalidatePayload;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { secret, event, slug, oldSlug } = body;

  // Validasi secret
  const expectedSecret = process.env.REVALIDATE_SECRET;
  if (!expectedSecret || secret !== expectedSecret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Validasi event
  const validEvents: RevalidateEvent[] = [
    'post.created',
    'post.updated',
    'post.deleted',
  ];
  if (!event || !validEvents.includes(event)) {
    return NextResponse.json(
      { error: 'Invalid event. Expected: post.created | post.updated | post.deleted' },
      { status: 400 },
    );
  }

  try {
    const revalidatedTags: string[] = [];

    // Selalu revalidate listing posts
    revalidateTag('posts');
    revalidatedTags.push('posts');

    // Revalidate detail halaman slug baru/saat ini
    if (slug) {
      revalidateTag(`post:${slug}`);
      revalidatedTags.push(`post:${slug}`);
    }

    // Kalau slug berubah saat update → invalidate cache halaman slug lama juga
    if (event === 'post.updated' && oldSlug && oldSlug !== slug) {
      revalidateTag(`post:${oldSlug}`);
      revalidatedTags.push(`post:${oldSlug}`);
    }

    // Kalau post dibuat/dihapus → revalidate tags (hitungan per tag berubah)
    if (event === 'post.created' || event === 'post.deleted') {
      revalidateTag('tags');
      revalidatedTags.push('tags');
    }

    return NextResponse.json({
      revalidated: true,
      event,
      tags: revalidatedTags,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: 'Revalidation failed', detail: String(err) },
      { status: 500 },
    );
  }
}
