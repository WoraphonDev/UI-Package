import type { Meta, JsonLdData } from '@gecko-ui-kit/components';
import type { GeckoComponent } from './core.js';

export interface JsonLdProps {
  /** A schema.org object (schema.product(…), schema.breadcrumbs(…)…) or a list of them. */
  data?: JsonLdData | JsonLdData[] | null;
  /** For a Content-Security-Policy with nonces. */
  nonce?: string;
}
/** <JsonLd :data="schema.product(item)" /> — structured data, safe for text typed by users. */
export const JsonLd: GeckoComponent<JsonLdProps>;

export interface NuxtHead {
  title?: string;
  meta: Array<Record<string, string>>;
  link: Array<Record<string, string>>;
  script: Array<{ type: 'application/ld+json'; innerHTML: string; key: string }>;
}
/** useHead(toNuxtHead(meta)) — title, description, sharing tags, canonical, hreflang and JSON-LD for Nuxt. */
export function toNuxtHead(meta: Meta): NuxtHead;
