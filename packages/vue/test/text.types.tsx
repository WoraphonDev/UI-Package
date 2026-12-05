/* Types: never run, only type-checked (npm run check:vue). One line per component with its main props. */
import { ref } from 'vue';
import { TextReveal, Typewriter, Rotator, Shine, Highlighter, ScrollReveal, BlurIn, ScrollProgress, Odometer, CountUp, type TypewriterHandle, type RotatorHandle } from '@gecko-ui-kit/vue';

const tw = ref<TypewriterHandle>(), rot = ref<RotatorHandle>(), panel = ref<HTMLElement | null>(null);
tw.value?.pause().set(['e-bikes']);
rot.value?.go(2).next();

export const uses = [
  <TextReveal as="h1" stagger={0.022} tilt={6} delay={0} duration={0.85} class="hero">Bikes for every trip</TextReveal>,
  <TextReveal text="Open every day" />,
  <Typewriter phrases={['scooters', 'e-bikes']} caret="block" erase="select" loop={false} paused={false} onPhrase={(i, t) => t.slice(i)} />,
  <Typewriter as="p" caret={false}>Booked!</Typewriter>,
  <Rotator words={['scooter', 'e-bike']} effect="roll" pill index={1} auto={false} onChange={(i, w) => w.slice(i)} />,
  <Shine as="h2" look="ink" trigger="hover" angle={100}>Fresh roast</Shine>,
  <Highlighter as="p" tone="amber" trigger="manual" active once={false}>Helmets are <mark>free</mark></Highlighter>,
  <ScrollReveal effect="slide" x={-40} items=":scope > article" once={false} root={panel} onEnter={(el) => el.classList.add('x')}><article>Step</article></ScrollReveal>,
  <ScrollReveal as="p" words effect="blur" root=".panel">Slow mornings</ScrollReveal>,
  <BlurIn as="h2" blur={12} stagger={0.05}>Slow mornings</BlurIn>,
  <ScrollProgress root={panel} onChange={(p) => p.toFixed(2)} />,
  <Odometer value={1990} format={{ style: 'currency', currency: 'THB' }} locale="th-TH" direction="auto" from={0} />,
  <CountUp value={48250} prefix="฿" decimals={0} tick format={(v) => v.toFixed(0)} />,
  // @ts-expect-error effect is one of the five looks
  <ScrollReveal effect="spin" />,
  // @ts-expect-error words must be a list of strings
  <Rotator words="scooter" />,
  // @ts-expect-error value must be a number
  <CountUp value="12" />,
];
