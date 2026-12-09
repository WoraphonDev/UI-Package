---
title: Next.js and React
description: Every Gecko piece as a React component, made for the Next.js App Router, rendered on the server and typed.
sidebar:
  order: 2
---

`@gecko-ui-kit/react` has every piece as a React component. Each one renders on the server and wakes up in the
browser. They come with TypeScript types.

## Set up

```sh
npm install gsap @gecko-ui-kit/react
```

It brings the other Gecko packages with it. `react` and `react-dom` 18 or newer come from your app. Load the CSS once,
in the root layout, in this order:

```tsx
// app/layout.tsx
import '@gecko-ui-kit/tokens/style.css'      // variables + small reset (first)
import '@gecko-ui-kit/motion/motion.css'
import '@gecko-ui-kit/components/style.css'
import '@gecko-ui-kit/overlays/style.css'
import '@gecko-ui-kit/shell/style.css'       // only if you use the app shell
import './globals.css'                       // your own styles last
```

## Use the components

```tsx
// app/bikes/page.tsx (a server component)
import { Card, Tag, Button } from '@gecko-ui-kit/react'

export default function Bikes() {
  return (
    <Card title="Honda Click 125" right={<Tag tone="good">Available</Tag>}>
      <Button variant="primary" icon="calendar">Book</Button>
    </Card>
  )
}
```

Pieces you control with state go in a client component, as usual in Next.js:

```tsx
'use client'
import { useState } from 'react'
import { Rating, Modal, Button } from '@gecko-ui-kit/react'

export function Review() {
  const [score, setScore] = useState(4)
  const [open, setOpen] = useState(false)
  return (
    <>
      <Rating value={score} onChange={setScore} />
      <Button onClick={() => setOpen(true)}>Write a review</Button>
      <Modal open={open} onOpenChange={setOpen} title="Your review">…</Modal>
    </>
  )
}
```

- Values follow React's usual pattern: `value` + `onChange`, or `defaultValue` alone.
- Anything that opens and closes takes `open` + `onOpenChange`.
- App content (a modal's body, a card's footer) is React nodes, never HTML strings.

## Fonts with next/font

```tsx
import { Plus_Jakarta_Sans, Anuphan } from 'next/font/google'
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' })
const anuphan = Anuphan({ subsets: ['thai'], variable: '--font-anuphan' })
// <html className={`${jakarta.variable} ${anuphan.variable}`}>, and in globals.css:
// :root { --gk-font: var(--font-jakarta), var(--font-anuphan), system-ui, sans-serif; }
```

## More

Strict CSP with a nonce, Thai words, `format`, images, emails, SEO metadata, fitting Gecko into an app that already
has its own look, and every component with its props: see the [react package page](../../packages/react/).
