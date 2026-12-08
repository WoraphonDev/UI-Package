/* Types: never run, only type-checked (npm run check:vue). One line per component with its main props. */
import { ref } from 'vue';
import { LikeButton, BellSwitch, BellButton, PayButton, SpeedDial, Typing, CopyButton, CopyField, QtyButton, SwipeConfirm, ToggleGroup, FollowButton, ResendButton, BackToTop, GlowButton,
  type QtyHandle, type SwipeConfirmHandle, type ToggleGroupHandle, type FollowHandle, type ResendHandle, type BackToTopHandle, type CopyButtonHandle, type LikeHandle, type BellHandle, type PayHandle, type SpeedDialHandle, type TypingHandle } from '@gecko-ui-kit/vue';

const liked = ref(false), likes = ref(128), alerts = ref(true);
const like = ref<LikeHandle>(), bell = ref<BellHandle>(), pay = ref<PayHandle>(), dial = ref<SpeedDialHandle>(), typing = ref<TypingHandle>();
like.value?.setCount(10, false).toggle();
bell.value?.ring();
pay.value?.pay().then((ok: boolean) => ok);
dial.value?.setActions([{ label: 'Note' }]).open({ focus: true });
dial.value?.setItems([{ label: 'Note' }]).el.focus();
const dialOpen = ref(false);
typing.value?.show(['Pim']).hide();

const cpy = ref<CopyButtonHandle>(); cpy.value?.copy().then((ok: boolean) => ok);
const qh = ref<QtyHandle>(), swh = ref<SwipeConfirmHandle>(), tgh = ref<ToggleGroupHandle>(), fh = ref<FollowHandle>(), rh = ref<ResendHandle>(), bth = ref<BackToTopHandle>();
qh.value?.set(2, { animate: false }).stepBy(-1); swh.value?.reset(); tgh.value?.set(['mon']).toggle('tue'); fh.value?.setCount(5).toggle();
rh.value?.resend().then((ok: boolean) => ok); rh.value?.reset(); bth.value?.toTop();
const qty = ref(0), days = ref<string[]>(['mon']), box = ref<HTMLElement | null>(null);
export const uses = [
  <LikeButton kind="bookmark" modelValue={liked.value} onUpdate:modelValue={(v: boolean) => (liked.value = v)} count={likes.value} onUpdate:count={(n: number) => (likes.value = n)}
    onChange={(on, n, hd) => { hd.setCount((n ?? 0) + 1); return fetch('/api/like', { method: on ? 'PUT' : 'DELETE' }); }} tone="rose" size="lg" class="x" />,
  <LikeButton iconOnly defaultValue format={(n) => `${n}`} words={{ like: 'ถูกใจ' }} />,
  <BellSwitch modelValue={alerts.value} onUpdate:modelValue={(v: boolean) => (alerts.value = v)} label="Booking alerts" tone="teal" onChange={(on, hd) => hd.ring()} />,
  <BellButton iconOnly label="Alerts" defaultValue words={{ on: 'เปิด', off: 'ปิด' }} />,
  <PayButton label="Pay ฿700" block variant="primary" size="" icon="card" minBusy={0.6} back={0} onPay={(hd) => hd.state === 'busy'} onDone={(r, hd) => hd.reset()} onFail={(e) => console.log(e)} />,
  <SpeedDial actions={[{ id: 'booking', label: 'New booking', icon: 'calendar' }]} direction="up" side="left" fixed onSelect={(a, d) => d.close()} onToggle={(open) => open} />,
  <SpeedDial actions={[{ label: 'New booking' }]} open={dialOpen.value} onUpdate:open={(v: boolean) => (dialOpen.value = v)} onSelect={(a, d) => d.setItems([a]).el} />,
  <Typing visible names={['Pim', 'Mali']} size="sm" tone="accent" bubble={false} words={{ one: (n) => `${n} is typing` }} />,
  // @ts-expect-error kind is heart, star or bookmark
  <LikeButton kind="thumb" />,
  // @ts-expect-error minBusy must be a number
  <PayButton minBusy="1" />,
  // @ts-expect-error actions are required objects with a label
  <SpeedDial actions={['booking']} />,
  <CopyButton text={() => 'BK-1'} iconOnly label="Copy code" size="sm" variant="primary" reset={0} words={{ copied: 'คัดลอกแล้ว' }} onCopy={(t) => t.length} />,
  <CopyField text="123-4-56789-0" mono={false} label="Copy" onCopy={(t) => t} />,
  <QtyButton modelValue={qty.value} onUpdate:modelValue={(n: number) => (qty.value = n)} min={0} max={5} item="Helmet" variant="soft" size="sm" block bin={false} format={(n) => `${n}`} words={{ add: 'เพิ่ม', count: (n) => `${n} ชิ้น` }} onChange={(n, hd) => hd.value === n} />,
  <SwipeConfirm label="Slide to return" tone="good" resetAfter={2000} threshold={0.8} haptic={false} onConfirm={(hd) => Promise.resolve(hd.state)} onCancel={(p) => p > 0.5} words={{ done: 'คืนรถแล้ว' }} />,
  <ToggleGroup modelValue={days.value} onUpdate:modelValue={(v) => (days.value = v as string[])} multiple items={[['mon', 'Mon'], { id: 'tue', label: 'Tue', icon: 'calendar' }, 'wed']} label="Repeat on" size="sm" onChange={(v, hd, id) => id} />,
  <ToggleGroup defaultValue="b" items={['a', 'b']} iconOnly allowEmpty block disabled={false} />,
  <FollowButton defaultValue count={1280} onUpdate:count={(n: number) => n} name="Chiang Mai Rentals" variant="dark" size="lg" onChange={(on, n, hd) => (on ? Promise.resolve(n) : hd.count)} />,
  <ResendButton seconds={30} startCounting variant="ghost" size="sm" icon="" label="Send again" words={{ wait: 'Again in {time}', time: (s) => `${s}s` }} onResend={(hd) => Promise.resolve(hd.state)} onReady={() => {}} onTick={(s) => s} />,
  <BackToTop target={box.value} offset={200} side="left" bottom={16} inset={16} size="sm" variant="dark" ring={false} label="Top" onTop={(hd) => hd.visible} />,
  <BackToTop />,
  <GlowButton variant="primary" size="lg" icon="sparkle" soft still follow reach={160} pulse type="submit" onClick={(e: MouseEvent) => e} />,
  // @ts-expect-error a quantity is a number
  <QtyButton modelValue="2" />,
  // @ts-expect-error toggle group items are required
  <ToggleGroup />,
];
