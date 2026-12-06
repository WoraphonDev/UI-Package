/* Types: never run, only type-checked (npm run check:vue). One line per component with its main props. */
import { ref } from 'vue';
import { Rise, Magnetic, Lift, Tilt, Spotlight, Marquee, type MarqueeHandle } from '@gecko-ui-kit/vue';

const btn = ref<HTMLButtonElement | null>(null);
const m = ref<MarqueeHandle>();
m.value?.toggle(); m.value?.el.focus();
const paused: boolean | undefined = m.value?.paused;

export const uses = [
  <Rise kind="slide" x={-24} y={12} stagger={0.04} delay={0.1} duration={0.5} animateNew={false} as="ul" class="gk-grid"><li>Honda Click</li></Rise>,
  <Rise kind="deal" tilt={4} items=".gk-card"><div class="gk-card">A</div></Rise>,
  <Magnetic strength={0.3} strengthY={0.2} magnet={2}><button>Book</button></Magnetic>,
  <Lift as="article" y={-6} class="gk-card">Old town tour</Lift>,
  <Tilt max={12} glare scale={1.05} as="article">Lamp</Tilt>,
  <Spotlight size={300} follow={0.2} border={false} fill items=".gk-card" class="plans"><div class="gk-card">Day</div></Spotlight>,
  <Marquee aria-label="Partners" speed={50} direction="right" gap="2rem" fade={false} pauseOnHover button={btn} words={{ pause: 'Stop' }} paused={paused} listAs="ol">Lantern</Marquee>,
  // @ts-expect-error kind is one of rise / slide / deal / reveal
  <Rise kind="bounce" />,
  // @ts-expect-error speed must be a number
  <Marquee speed="fast" />,
  // @ts-expect-error strength must be a number
  <Magnetic strength="lots" />,
];
