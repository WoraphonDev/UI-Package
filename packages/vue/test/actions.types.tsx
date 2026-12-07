/* Types: never run, only type-checked (npm run check:vue). One line per component with its main props. */
import { ref } from 'vue';
import { LikeButton, BellSwitch, BellButton, PayButton, SpeedDial, Typing, CopyButton, CopyField, type CopyButtonHandle, type LikeHandle, type BellHandle, type PayHandle, type SpeedDialHandle, type TypingHandle } from '@gecko-ui-kit/vue';

const liked = ref(false), likes = ref(128), alerts = ref(true);
const like = ref<LikeHandle>(), bell = ref<BellHandle>(), pay = ref<PayHandle>(), dial = ref<SpeedDialHandle>(), typing = ref<TypingHandle>();
like.value?.setCount(10, false).toggle();
bell.value?.ring();
pay.value?.pay().then((ok: boolean) => ok);
dial.value?.setActions([{ label: 'Note' }]).open({ focus: true });
typing.value?.show(['Pim']).hide();

const cpy = ref<CopyButtonHandle>(); cpy.value?.copy().then((ok: boolean) => ok);
export const uses = [
  <LikeButton kind="bookmark" modelValue={liked.value} onUpdate:modelValue={(v: boolean) => (liked.value = v)} count={likes.value} onUpdate:count={(n: number) => (likes.value = n)}
    onChange={(on, n, hd) => { hd.setCount((n ?? 0) + 1); return fetch('/api/like', { method: on ? 'PUT' : 'DELETE' }); }} tone="rose" size="lg" class="x" />,
  <LikeButton iconOnly defaultValue format={(n) => `${n}`} words={{ like: 'ถูกใจ' }} />,
  <BellSwitch modelValue={alerts.value} onUpdate:modelValue={(v: boolean) => (alerts.value = v)} label="Booking alerts" tone="teal" onChange={(on, hd) => hd.ring()} />,
  <BellButton iconOnly label="Alerts" defaultValue words={{ on: 'เปิด', off: 'ปิด' }} />,
  <PayButton label="Pay ฿700" block variant="primary" size="" icon="card" minBusy={0.6} back={0} onPay={(hd) => hd.state === 'busy'} onDone={(r, hd) => hd.reset()} onFail={(e) => console.log(e)} />,
  <SpeedDial actions={[{ id: 'booking', label: 'New booking', icon: 'calendar' }]} direction="up" side="left" fixed onSelect={(a, d) => d.close()} onToggle={(open) => open} />,
  <Typing visible names={['Pim', 'Mali']} size="sm" tone="accent" bubble={false} words={{ one: (n) => `${n} is typing` }} />,
  // @ts-expect-error kind is heart, star or bookmark
  <LikeButton kind="thumb" />,
  // @ts-expect-error minBusy must be a number
  <PayButton minBusy="1" />,
  // @ts-expect-error actions are required objects with a label
  <SpeedDial actions={['booking']} />,
  <CopyButton text={() => 'BK-1'} iconOnly label="Copy code" size="sm" variant="primary" reset={0} words={{ copied: 'คัดลอกแล้ว' }} onCopy={(t) => t.length} />,
  <CopyField text="123-4-56789-0" mono={false} label="Copy" onCopy={(t) => t} />,
];
