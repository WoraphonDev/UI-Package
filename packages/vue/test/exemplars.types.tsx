/* Types: never run, only type-checked (npm run check:vue). One line per component with its main props. */
import { ref } from 'vue';
import { Button, Spinner, Switch, Segmented, Rating, Tilt, Modal, type RatingHandle } from '@gecko-ui-kit/vue';

const on = ref(false), score = ref(3), view = ref('list'), open = ref(false);
const r = ref<RatingHandle>();
r.value?.set(4, { silent: true });

export const uses = [
  <Button variant="primary" size="sm" icon="check" busy={false} onClick={(e: MouseEvent) => e.preventDefault()} class="x" data-id="1">Save</Button>,
  <Spinner size={28} tone="good" label="Loading" stack />,
  <Switch modelValue={on.value} onUpdate:modelValue={(v: boolean) => (on.value = v)} label="Wi-Fi" onChange={(v, e) => e.preventDefault()} />,
  <Segmented modelValue={view.value} options={[['list', 'List', 'list'], { value: 'grid', label: 'Grid' }, 'map']} onChange={(v) => v.toUpperCase()} />,
  <Rating modelValue={score.value} max={5} half labels={['a', 'b']} onChange={(v, hd) => hd.set(v + 1)} />,
  <Tilt max={12} glare as="article" class="gk-card"><h3>Lamp</h3></Tilt>,
  <Modal open={open.value} onUpdate:open={(v: boolean) => (open.value = v)} title="Edit" size="sm" onClose={() => {}}>Body</Modal>,
  // @ts-expect-error max must be a number
  <Rating max="five" />,
  // @ts-expect-error label must be text
  <Switch label={3} />,
];
