import type * as React from 'react';
import type { Meta, JsonLdData } from '@gecko-ui-kit/components';

export interface JsonLdProps {
  /** A schema.org object (schema.product(…), schema.breadcrumbs(…)…) or a list of them. */
  data: JsonLdData | JsonLdData[] | null | undefined;
  /** For a Content-Security-Policy with nonces. */
  nonce?: string;
}
/** <JsonLd data={schema.product(item)} /> — structured data, safe for text typed by users. Works in server components. */
export function JsonLd(props: JsonLdProps): React.ReactElement;

/** The Next.js Metadata shape this returns (a subset; assignable to Next's Metadata). */
export interface NextMetadata {
  title?: string;
  description?: string;
  robots?: string | { index: boolean; follow: boolean };
  alternates?: { canonical?: string; languages?: Record<string, string> };
  openGraph?: {
    title?: string; description?: string; url?: string; siteName?: string; locale?: string;
    type?: 'website' | 'article' | 'book' | 'profile' | 'music.song' | 'music.album' | 'video.movie' | 'video.episode';
    images?: Array<{ url: string; width?: number; height?: number; alt?: string }>;
  };
  twitter?: { card?: 'summary' | 'summary_large_image'; site?: string; title?: string; description?: string; images?: string[] };
}
/** Next.js generateMetadata() from the same meta as metaTags(): import it from '@gecko-ui-kit/react/server'. */
export function toNextMetadata(meta: Meta): NextMetadata;
