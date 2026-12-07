/* Types: never run, only type-checked (npm run check:vue). One line per component with its main props. */
import { ref } from 'vue';
import { Rise, Magnetic, Lift, Tilt, Spotlight, Marquee, CardExpand, Ripple, StackCards, PullRefresh, type MarqueeHandle, type CardExpandHandle, type PullRefreshHandle } from '@gecko-ui-kit/vue';

const btn = ref<HTMLButtonElement | null>(null);
const m = ref<MarqueeHandle>();
m.value?.toggle(); m.value?.el.focus();
const paused: boolean | undefined = m.value?.paused;
const xp = ref<CardExpandHandle>();
xp.value?.open('b1'); xp.value?.close();
export const xpOpen: boolean | undefined = xp.value?.isOpen;
const pr = ref<PullRefreshHandle>();
pr.value?.refresh();
export const prBusy: boolean | undefined = pr.value?.busy;

export const uses = [
  <Rise kind="slide" x={-24} y={12} stagger={0.04} delay={0.1} duration={0.5} animateNew={false} as="ul" class="gk-grid"><li>Honda Click</li></Rise>,
  <Rise kind="deal" tilt={4} items=".gk-card"><div class="gk-card">A</div></Rise>,
  <Magnetic strength={0.3} strengthY={0.2} magnet={2}><button>Book</button></Magnetic>,
  <Lift as="article" y={-6} class="gk-card">Old town tour</Lift>,
  <Tilt max={12} glare scale={1.05} as="article">Lamp</Tilt>,
  <Spotlight size={300} follow={0.2} border={false} fill items=".gk-card" class="plans"><div class="gk-card">Day</div></Spotlight>,
  <Marquee aria-label="Partners" speed={50} direction="right" gap="2rem" fade={false} pauseOnHover button={btn} words={{ pause: 'Stop' }} paused={paused} listAs="ol">Lantern</Marquee>,
  <CardExpand modelValue="b1" onUpdate:modelValue={(v: string | null) => v} duration={0.5} ease="power3.inOut" shared={false} backdrop lock={false} panelClass="bike-panel" panelLabel="Bike" items=".bike" onClosed={(v) => v}><button data-value="b1">Click</button></CardExpand>,
  <Ripple as="button" items=".row" color="red" opacity={0.2} duration={0.5} center keys={false} class="gk-btn">Book</Ripple>,
  <StackCards top={72} peek={14} shrink={0.05} dim={0.3} items=".gk-card" class="steps"><article class="gk-card">1</article></StackCards>,
  <PullRefresh as="ul" onRefresh={() => Promise.resolve()} distance={80} max={130} rest={64} mouse words={{ busy: 'Loading…' }} class="bookings"><li>Click</li></PullRefresh>,
  // @ts-expect-error duration must be a number
  <CardExpand duration="slow" />,
  // @ts-expect-error distance must be a number
  <PullRefresh distance="far" />,
  // @ts-expect-error kind is one of rise / slide / deal / reveal
  <Rise kind="bounce" />,
  // @ts-expect-error speed must be a number
  <Marquee speed="fast" />,
  // @ts-expect-error strength must be a number
  <Magnetic strength="lots" />,
];
