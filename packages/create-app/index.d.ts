/* Types for @gecko-ui-kit/create-app (the command is npm create @gecko-ui-kit/app). */
/** The templates, by name, with a line on each. */
export const TEMPLATES: Record<'astro' | 'next' | 'vanilla', string>;
/** A name npm accepts, from a folder name ('My Shop' → 'my-shop'). */
export function packageName(dir: string): string;
/** Copy a template into a new folder and name the project; refuses a folder that has files. */
export function create(options: { dir: string; template: 'astro' | 'next' | 'vanilla' }): Promise<{ dir: string; template: string }>;
