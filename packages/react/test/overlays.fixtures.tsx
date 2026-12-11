import { useRef, useState } from 'react';
import {
  Modal, Reader, Drawer, Button, Popover, Menu, ContextMenu, Tooltip, toast, confirm, useConfirm, CookieBanner, LoadingBar, useLoadingBar,
  CommandPalette, Tour, Lightbox, LightboxGallery, HoverCard, HoverCardBody, type HoverCardHandle,
  type CookieBannerHandle, type TourHandle, type PopoverHandle, type MenuHandle, type ContextMenuHandle, type LoadingBarHandle,
  ShareButton, FilterBar, ReportButton, ReportDialog, type ShareButtonHandle, type FilterDef, type FilterValue, type FilterBarHandle, type Mounted,
  SplitButton, type SplitItem, type SplitHandle, BgTask, useBgTask, type BgTaskHandle,
} from '@gecko-ui-kit/react';
import type { Fixture } from './fixture';

type Log = (...a: unknown[]) => void;
const $ = <E extends Element = HTMLElement>(s: string) => document.querySelector<E>(s);
const esc = (key = 'Escape') => window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
const IMG = (fill: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" fill="${fill}"/></svg>`)}`;

/* ---------------- modal ---------------- */
function ModalDemo({ log }: { log: Log }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('Edit bike');
  const [foot, setFoot] = useState(true);
  return <>
    <Button className="open" onClick={() => setOpen(true)}>Open</Button>
    <Modal open={open} onClose={() => { setOpen(false); log('close'); }} onOpenChange={(o) => log('change', o)} title={title} sub={title === 'Edit bike' ? 'Honda Click' : ''}
      footer={foot ? <Button className="ok" onClick={() => setOpen(false)}>Done</Button> : null}>
      <p className="inside">Hello from React</p>
      <input className="gk-field" aria-label="Plate" />
      <button type="button" className="retitle" onClick={() => setTitle('Edit scooter')}>Rename</button>
      <button type="button" className="nofoot" onClick={() => setFoot(false)}>No footer</button>
    </Modal>
  </>;
}
function ModalNodeTitle() {
  const [open, setOpen] = useState(false);
  return <>
    <Button className="open" onClick={() => setOpen(true)}>Open</Button>
    <Modal open={open} onClose={() => setOpen(false)} size="lg" title={<span className="node-title">Rider <b>Somchai</b></span>}>
      <p className="inside2">Body</p>
    </Modal>
  </>;
}

/* ---------------- reader ---------------- */
function ReaderDemo({ log }: { log: Log }) {
  const [open, setOpen] = useState(false);
  return <>
    <Button className="open" onClick={() => setOpen(true)}>Open</Button>
    <Reader open={open} onClose={() => { setOpen(false); log('close'); }} title="Privacy policy" sub="Updated 1 December 2026" progress
      footer={<><a href="#full" className="full">Open as a full page</a><Button className="done" onClick={() => setOpen(false)}>Close</Button></>}>
      <div className="gk-prose">
        <ol><li><a href="#r-rights" className="toc">Your rights</a></li></ol>
        {Array.from({ length: 14 }, (_, i) => <p key={i}>We keep only what we need to run your booking and to help if something goes wrong.</p>)}
        <h3 id="r-rights">Your rights</h3>
        {Array.from({ length: 40 }, (_, i) => <p key={i}>You can ask to see, fix or remove what we keep about you.</p>)}
        <p className="last">The end.</p>
      </div>
    </Reader>
  </>;
}

/* ---------------- drawer ---------------- */
function DrawerDemo({ log }: { log: Log }) {
  const [open, setOpen] = useState(false);
  return <>
    <Button className="open" onClick={() => setOpen(true)}>Open</Button>
    <Drawer open={open} onClose={() => { setOpen(false); log('close'); }} title="Somchai K." sub="Customer since 2023" side="left"
      head={<span className="gk-av gk-av--teal head-av">SK</span>} footer={<Button className="msg">Message</Button>}>
      <section className="gk-card d-card">Bookings: 12</section>
      <section className="gk-card d-card">Rating: 4.8</section>
    </Drawer>
  </>;
}

/* ---------------- confirm ---------------- */
function ConfirmDemo({ log }: { log: Log }) {
  const ask = useConfirm();
  return <>
    <Button className="ask" onClick={async () => log('hook', await ask({ title: 'Cancel <b>booking</b>?', body: 'The rider gets a refund.', ok: 'Cancel booking', danger: true }))}>Ask</Button>
    <Button className="ask2" onClick={async () => log('plain', await confirm({ title: 'Delete bike?' }))}>Ask</Button>
  </>;
}

/* ---------------- popover / menu ---------------- */
function PopoverDemo({ log }: { log: Log }) {
  const ref = useRef<PopoverHandle>(null);
  return <>
    <Popover ref={ref} align="end" label="Share" className="gk-pop--wide" onOpenChange={(o) => log('open', o)}
      content={(close) => <div className="share"><b>Share this booking</b><button type="button" className="copy" onClick={close}>Copy link</button></div>}>
      <Button className="trigger">Share</Button>
    </Popover>
    <button type="button" className="byref" onClick={() => ref.current?.open()}>open</button>
  </>;
}
function PopoverControlled({ log }: { log: Log }) {
  const [open, setOpen] = useState(false);
  return <>
    <Popover open={open} onOpenChange={(o) => { setOpen(o); log(o); }} content={<p className="ctl-inside">Controlled</p>}>
      <Button className="trigger">Filters</Button>
    </Popover>
    <button type="button" className="shut" onClick={() => setOpen(false)}>shut</button>
  </>;
}
function MenuOpenChange({ log }: { log: Log }) {
  const ref = useRef<MenuHandle>(null);
  return <>
    <Menu ref={ref} onOpenChange={(o) => log(o)} items={[{ label: 'Edit' }, { label: 'Copy' }]}><Button className="trigger">More</Button></Menu>
    <button type="button" className="byref" onClick={() => ref.current?.open()}>open</button>
  </>;
}
function MenuDemo({ log }: { log: Log }) {
  const ref = useRef<MenuHandle>(null);
  return <Menu ref={ref} align="end" onSelect={(it, i) => log('select', (it as { label: string }).label, i)} items={[
    { section: 'Booking' },
    { icon: 'edit', label: 'Edit', kbd: '<E>', run: () => log('run', 'edit') },
    '-',
    { icon: 'trash', label: 'Cancel <b>booking</b>', danger: true },
  ]}><Button className="trigger" icon="more">More</Button></Menu>;
}

/* ---------------- context menu ---------------- */
const rowItems = { current: [{ label: 'Dark rows', checked: false }] };
function CtxDemo({ log }: { log: Log }) {
  const ref = useRef<ContextMenuHandle>(null);
  return <ContextMenu ref={ref} as="ul" className="rows" selector="[data-row]" onSelect={(it, el) => log('select', it.label, el.dataset.row, it.checked)}
    items={(_e, el) => [
      { section: `Bike ${el.dataset.row}` },
      { icon: 'edit', label: 'Rename', kbd: 'F2', run: (target: HTMLElement) => log('run', target.dataset.row) },
      { label: 'View', items: [{ label: 'Compact' }, { label: 'Roomy' }] },
      ...rowItems.current,
      '-',
      { icon: 'trash', label: 'Delete', danger: true, disabled: true },
    ]}>
    <li data-row="1">Honda Click</li><li data-row="2">Yamaha NMAX</li>
  </ContextMenu>;
}

/* ---------------- tooltip ---------------- */
function TipDemo() {
  return <div className="tips">
    <Tooltip text="Edit booking"><button type="button" className="t1">Edit</button></Tooltip>
    <Tooltip text={<span className="tip-node">Somchai<br />Mechanic</span>} side="right"><button type="button" className="t2">SK</button></Tooltip>
  </div>;
}

/* ---------------- toast ---------------- */
function ToastDemo({ log }: { log: Log }) {
  const close = useRef<(() => void) | null>(null);
  return <>
    <Button className="say" onClick={() => { close.current = toast('Saved <b>booking</b>', { tone: 'good', undo: () => log('undo'), undoneText: 'Back <i>again</i>' }); }}>Save</Button>
    <Button className="hush" onClick={() => close.current?.()}>Hush</Button>
  </>;
}

/* ---------------- cookie banner ---------------- */
function CookieDemo({ log }: { log: Log }) {
  const ref = useRef<CookieBannerHandle>(null);
  return <>
    <CookieBanner ref={ref} show={false} storageKey="" policy="/privacy" words={{ title: 'Cookies at MotoRent' }} onChange={(c, info) => log(info.action, c)} />
    <Button className="settings" onClick={() => ref.current?.open({ settings: true })}>Cookie settings</Button>
  </>;
}

/* ---------------- loading bar ---------------- */
function BarDemo({ log }: { log: Log }) {
  const [busy, setBusy] = useState(false);
  const ref = useRef<LoadingBarHandle>(null);
  return <>
    <LoadingBar ref={ref} active={busy} delay={0} color="var(--gk-good)" label="Saving" />
    <Button className="go" onClick={() => setBusy(true)}>Go</Button>
    <Button className="stop" onClick={() => { setBusy(false); log(ref.current?.loads); }}>Stop</Button>
  </>;
}
function BarHookDemo({ log }: { log: Log }) {
  const bar = useLoadingBar({ delay: 0, height: 4 });
  return <>
    <Button className="go" onClick={() => { bar.start(); log('active', bar.active); }}>Load</Button>
    <Button className="stop" onClick={() => { bar.done(); log('active', bar.active); }}>Done</Button>
  </>;
}

/* ---------------- palette ---------------- */
const BIKES = [{ name: 'Honda Click', plate: 'กข 1234' }, { name: 'Yamaha NMAX', plate: 'กข 5678' }, { name: 'Vespa <Primavera>', plate: 'คง 9' }];
function PaletteDemo({ log }: { log: Log }) {
  const [open, setOpen] = useState(false);
  return <>
    <Button className="open" onClick={() => setOpen(true)}>Search</Button>
    <CommandPalette open={open} onClose={() => { setOpen(false); log('close'); }} placeholder="Search bikes…" onSelect={(it) => log('select', it.title)}
      search={(q) => [{ label: 'Bikes', items: BIKES.filter((b) => !q || b.name.toLowerCase().includes(q)).map((b) => ({ title: b.name, sub: b.plate, icon: 'bike', run: () => log('run', b.plate) })) }]} />
  </>;
}

/* ---------------- tour ---------------- */
function TourDemo({ log }: { log: Log }) {
  const [open, setOpen] = useState(false);
  const target = useRef<HTMLButtonElement>(null);
  const ref = useRef<TourHandle>(null);
  return <>
    <Button className="start" onClick={() => setOpen(true)}>Tour</Button>
    <button type="button" ref={target} className="target">Search</button>
    <Tour ref={ref} open={open} onEnd={(f) => { setOpen(false); log('end', f); }} onStep={(i) => log('step', i)} steps={[
      { title: 'Welcome', text: 'A quick look around.' },
      { target, title: 'Find a bike', content: <p className="tour-inside">Search by <b>name</b> or plate.</p> },
      { target: '#nothing-here', title: 'Skipped' },
      { target: '.target', title: 'Last', text: 'Done soon.' },
    ]} />
  </>;
}

/* ---------------- lightbox ---------------- */
function LightboxDemo({ log }: { log: Log }) {
  const [i, setI] = useState(-1);
  const thumb = useRef<HTMLImageElement>(null);
  const items = [{ src: IMG('#5b4cf0'), alt: 'Honda Click', caption: 'Honda Click', from: thumb }, { src: IMG('#e25577'), alt: 'NMAX', caption: 'Yamaha NMAX' }];
  return <>
    <img ref={thumb} className="thumb" src={IMG('#5b4cf0')} alt="Honda Click" width={40} height={30} onClick={() => setI(0)} />
    <Lightbox items={items} open={i >= 0} index={Math.max(0, i)} onChange={(n) => { setI(n); log('change', n); }} onClose={(n) => { setI(-1); log('close', n); }} />
    <button type="button" className="second" onClick={() => setI(1)}>2</button>
  </>;
}

function Profile({ log }: { log: (...a: unknown[]) => void }) {
  const r = useRef<HoverCardHandle>(null);
  return <p>
    Booked by <HoverCard ref={r} content={<HoverCardBody title="Pim Wong" sub="Design lead" tone="rose" meta={[['Rides', '12']]} />} onOpen={() => log('open')} onClose={() => log('close')}>
      <a href="#pim" className="who">Pim Wong</a>
    </HoverCard>
    <button type="button" className="open" onClick={() => r.current?.open()}>open</button>
    <button type="button" className="close" onClick={() => r.current?.close()}>close</button>
  </p>;
}

/* ---------------- marketplace overlays ---------------- */
function ShareDemo({ log }: { log: Log }) {
  const r = useRef<ShareButtonHandle>(null);
  return <>
    <ShareButton ref={r} url="https://motorent.example/bikes/click-125" title="Honda Click 125" native={false} className="mine"
      onShare={(target) => log('share', target)} onOpen={() => log('open')} onClose={() => log('close')} />
    <ShareButton iconOnly label="Share this bike" url={() => 'https://motorent.example/bikes/nmax'} native={false} className="round" />
    <button type="button" className="open" onClick={() => r.current?.open()}>open</button>
    <button type="button" className="close" onClick={() => r.current?.close()}>close</button>
  </>;
}

const FILTERS: FilterDef[] = [
  { id: 'type', type: 'options', label: 'Category', options: [{ value: 'bike', label: 'Motorbikes', count: 84 }, { value: 'car', label: 'Cars', count: 21 }, { value: 'bicycle', label: 'Bicycles', count: 9 }] },
  { id: 'price', type: 'range', label: 'Price', min: 0, max: 2000, step: 50, format: (n) => '฿' + n },
  { id: 'deliver', type: 'toggle', label: 'Free delivery', hint: 'They bring it to you' },
];
function FilterDemo({ log }: { log: Log }) {
  const [value, setValue] = useState<FilterValue>({ type: ['bike'] });
  const r = useRef<Mounted<FilterBarHandle>>(null);
  return <>
    <FilterBar ref={r} filters={FILTERS} value={value} count={(v) => 100 - Object.keys(v).length * 10} delay={50}
      onChange={(v) => { setValue(v); log('change', Object.keys(v).join()); }} onApply={(v) => log('apply', Object.keys(v).join())} />
    <button type="button" className="server" onClick={() => setValue({ type: ['car'], deliver: true })}>server</button>
    <button type="button" className="open-type" onClick={() => r.current?.open('type')}>open</button>
    <button type="button" className="close-all" onClick={() => r.current?.close()}>close</button>
    <output>{JSON.stringify(value)}</output>
  </>;
}

function ReportBtnDemo({ log }: { log: Log }) {
  return <ReportButton subject="Honda Click 125 · Nimman" once autoClose={400}
    onSubmit={(data) => { log('submit', data.reason, data.details.length > 20); return Promise.resolve(); }}
    onResult={(res) => log('result', res?.reason ?? null)} />;
}

function ReportDialogDemo({ log }: { log: Log }) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className="report" onClick={() => setOpen(true)}>Report</button>
    <button type="button" className="shut" onClick={() => setOpen(false)}>shut</button>
    <ReportDialog open={open} subject="Yamaha NMAX · Old Town" reasons={['scam', 'photos', 'other']}
      onOpenChange={(o) => { setOpen(o); log('open', o); }} onResult={(res) => log('result', res)} />
    <output>{open ? 'open' : 'closed'}</output>
  </>;
}

/* ---------- SplitButton ---------- */
const SAVE_ITEMS: SplitItem[] = [{ label: 'Booking', section: true }, { id: 'draft', label: 'Save as draft', icon: 'edit' }, { id: 'send', label: 'Save and send', icon: 'send' }, '-', { id: 'delete', label: 'Delete', icon: 'trash', danger: true }];
function SaveSplit({ log }: { log: Log }) {
  const [v, setV] = useState<string | null>('send');
  const r = useRef<Mounted<SplitHandle>>(null);
  return <>
    <SplitButton ref={r} label="Save" actionId="save" variant="primary" items={SAVE_ITEMS} remember value={v} className="mine"
      onChange={(id) => { setV(id); log('change', id); }} onClick={(a) => log('click', a.id)} onSelect={(it) => log('select', it.id)} />
    <button type="button" className="reset" onClick={() => setV(null)}>reset</button>
    <button type="button" className="opn" onClick={() => r.current?.open()}>open</button>
    <output>{String(v)}</output>
  </>;
}
const items = () => [...document.querySelectorAll<HTMLElement>('.gk-pop--split .gk-menu__item')];

/* ---------------- background task ---------------- */
const cards = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];
function BgTaskDemo({ log }: { log: Log }) {
  const [progress, setProgress] = useState(0.2);
  const [sub, setSub] = useState('8 of 40 pages');
  const [status, setStatus] = useState<'running' | 'done' | 'error'>('running');
  const [min, setMin] = useState(false);
  const ref = useRef<BgTaskHandle>(null);
  return <>
    <BgTask ref={ref} title="Exporting report…" progress={progress} sub={sub} status={status} eta={false} action="Open file"
      minimized={min} onMinimizedChange={(m) => { setMin(m); log('min', m); }} onDone={() => log('done')} onAction={() => log('action')} />
    <button type="button" className="more" onClick={() => { setProgress(0.6); setSub('24 of 40 pages'); }}>more</button>
    <button type="button" className="shrink" onClick={() => setMin(true)}>shrink</button>
    <button type="button" className="grow" onClick={() => setMin(false)}>grow</button>
    <button type="button" className="finish" onClick={() => setStatus('done')}>finish</button>
    <button type="button" className="byref" onClick={() => log('ref', ref.current?.status)}>ref</button>
    <output>{String(min)}</output>
  </>;
}
function BgHookDemo({ log }: { log: Log }) {
  const start = useBgTask();
  return <>
    <button type="button" className="ok" onClick={() => start({
      title: 'Uploading photos…', autoHide: 0, onDone: () => log('done'),
      run: async (task) => { task.progress(0.5, '2 of 4 photos'); await new Promise((r) => setTimeout(r, 150)); },
    })}>ok</button>
    <button type="button" className="bad" onClick={() => start({
      title: 'Building invoice…', place: 'start', onFail: (msg) => log('fail', msg),
      run: async () => { await new Promise((r) => setTimeout(r, 50)); throw new Error('Server is busy'); },
    })}>bad</button>
  </>;
}

export default [
  {
    name: 'Modal',
    render: ({ log }) => <ModalDemo log={log} />,
    check: async (root, t) => {
      await t.click('.open'); await t.sleep(700);
      if (!$('.gk-modal .gk-modal__body .inside')) return 'children not inside the modal';
      if (!$('.gk-modal .gk-modal__foot .ok')) return 'footer not inside the modal';
      if ($('.gk-modal h3')?.textContent !== 'Edit bike' || $('.gk-modal')?.getAttribute('aria-label') !== 'Edit bike') return 'title not shown';
      if ($('.gk-modal .gk-modal__head p')?.textContent !== 'Honda Click') return 'sub not shown';
      if (document.activeElement !== $('.gk-modal .gk-field')) return 'focus did not go to the first field';
      const box = $('.gk-modal');
      await t.click($('.gk-modal .retitle')); await t.sleep(100);
      if ($('.gk-modal') !== box) return 'modal was rebuilt on a title change';
      if ($('.gk-modal h3')?.textContent !== 'Edit scooter' || box?.getAttribute('aria-label') !== 'Edit scooter') return 'title did not change while open';
      if (!$<HTMLElement>('.gk-modal .gk-modal__head p')?.hidden) return 'empty sub still shown';
      await t.click($('.gk-modal .nofoot')); await t.sleep(50);
      if ($<HTMLElement>('.gk-modal .gk-modal__foot')?.style.display !== 'none') return 'footer did not go';
      esc(); await t.sleep(700);
      if ($('.gk-modal')) return 'Esc did not close';
      if (!t.logged.some((l) => l[0] === 'close')) return 'onClose not called on Esc';
      const ci = t.logged.findIndex((l) => l[0] === 'close');
      if (JSON.stringify(t.logged[ci + 1]) !== '["change",false]') return 'onOpenChange(false) not called after onClose: ' + JSON.stringify(t.logged);
      if (t.logged.some((l) => l[0] === 'change' && l[1] === true)) return 'onOpenChange(true) called for an open set by the app';
      await t.click('.open'); await t.sleep(700);
      ($('.gk-modal [data-close]') as HTMLElement).click(); await t.sleep(700);
      if ($('.gk-modal')) return '✕ did not close';
    },
  },
  {
    name: 'Modal · React title',
    render: () => <ModalNodeTitle />,
    check: async (root, t) => {
      await t.click('.open'); await t.sleep(600);
      const m = $('.gk-modal');
      if (!m?.classList.contains('gk-modal--lg')) return 'size not applied';
      if (!m.querySelector('h3 .node-title b')) return 'React title not inside h3';
      const id = m.getAttribute('aria-labelledby');
      if (!id || document.getElementById(id) !== m.querySelector('h3')) return 'not labelled by its title';
      ($('.gk-scrim') as HTMLElement).click(); await t.sleep(700);
      if ($('.gk-modal')) return 'scrim did not close';
    },
  },
  {
    name: 'Reader',
    render: ({ log }) => <ReaderDemo log={log} />,
    check: async (root, t) => {
      await t.click('.open'); await t.sleep(700);
      const m = $('.gk-modal');
      if (!m?.classList.contains('gk-modal--reader')) return 'not a reader';
      if (!$('.gk-modal .gk-modal__body .last')) return 'children not inside the reader';
      if (!$('.gk-modal .gk-modal__foot .done') || !$('.gk-modal .gk-modal__foot .full')) return 'footer not inside the reader';
      if (m.getAttribute('aria-label') !== 'Privacy policy') return 'title not its name';
      if (document.activeElement !== $('.gk-modal h3')) return 'focus did not start on the title';
      const body = $('.gk-modal__body')!, bar = $<HTMLElement>('.gk-reader__bar i');
      if (!bar) return 'no reading bar';
      body.scrollTop = 1e6; await t.sleep(250);
      if (!m.classList.contains('gk-is-scrolled')) return 'no line under the head after scrolling';
      if (bar.style.getPropertyValue('--gk-read') !== '1') return 'bar not full at the end: ' + bar.style.getPropertyValue('--gk-read');
      body.scrollTop = 0; await t.sleep(100);
      const before = location.hash;
      ($('.gk-modal .toc') as HTMLElement).click(); await t.sleep(900);
      if (location.hash !== before) return 'contents link changed the address';
      const gap = $('#r-rights')!.getBoundingClientRect().top - body.getBoundingClientRect().top;
      if (Math.abs(gap - 16) > 3) return 'contents link did not bring the heading under the head: ' + gap;
      esc(); await t.sleep(700);
      if ($('.gk-modal')) return 'Esc did not close';
      if (!t.logged.some((l) => l[0] === 'close')) return 'onClose not called on Esc';
    },
  },
  {
    name: 'Drawer',
    render: ({ log }) => <DrawerDemo log={log} />,
    check: async (root, t) => {
      await t.click('.open'); await t.sleep(800);
      const d = $('.gk-drawer');
      if (!d?.classList.contains('gk-drawer--left')) return 'side not applied';
      if (d.querySelectorAll('.gk-drawer__body .d-card').length !== 2) return 'children not inside the body';
      if (!d.querySelector('.gk-drawer__title .head-av')) return 'head not before the title';
      if (d.querySelector('h3')?.textContent !== 'Somchai K.' || d.querySelector('.gk-drawer__head p')?.textContent !== 'Customer since 2023') return 'title / sub wrong';
      if (!d.querySelector('.gk-drawer__foot .msg')) return 'footer missing';
      (d.querySelector('[data-close]') as HTMLElement).click(); await t.sleep(800);
      if ($('.gk-drawer')) return 'did not close';
      if (t.logged.length !== 1) return 'onClose not called once';
    },
  },
  {
    name: 'confirm · useConfirm',
    render: ({ log }) => <ConfirmDemo log={log} />,
    check: async (root, t) => {
      await t.click('.ask'); await t.sleep(600);
      const m = $('.gk-modal');
      if (!m) return 'no dialog';
      if (m.querySelector('h3')?.textContent !== 'Cancel <b>booking</b>?' || m.querySelector('h3 b')) return 'title not shown as plain text';
      if (m.getAttribute('aria-label') !== 'Cancel <b>booking</b>?') return 'aria-label wrong';
      if (!m.querySelector('.gk-btn--danger')) return 'danger button missing';
      (m.querySelector('[data-ok]') as HTMLElement).click(); await t.sleep(700);
      if (JSON.stringify(t.logged) !== '[["hook",true]]') return 'OK did not resolve true: ' + JSON.stringify(t.logged);
      await t.click('.ask2'); await t.sleep(600);
      esc(); await t.sleep(700);
      if ($('.gk-modal')) return 'Esc did not close';
      if (JSON.stringify(t.logged[1]) !== '["plain",false]') return 'Esc did not resolve false';
    },
  },
  {
    name: 'Popover',
    render: ({ log }) => <PopoverDemo log={log} />,
    check: async (root, t) => {
      const trig = t.$('.trigger')!;
      await t.click(trig); await t.sleep(500);
      const p = $('.gk-pop.gk-pop--wide');
      if (!p?.querySelector('.share b')) return 'React content not inside the popover';
      if (p.getAttribute('aria-label') !== 'Share') return 'label not applied';
      if (trig.getAttribute('aria-expanded') !== 'true') return 'trigger not marked expanded';
      if (parseFloat(p.style.left) + p.offsetWidth > innerWidth - 7) return 'placed off screen';
      if (document.activeElement !== p.querySelector('.copy')) return 'focus did not go in';
      await t.click(p.querySelector('.copy')); await t.sleep(500);
      if ($('.gk-pop')) return 'close() from the content did not close it';
      if (JSON.stringify(t.logged) !== '[["open",true],["open",false]]') return 'onOpenChange wrong: ' + JSON.stringify(t.logged);
      await t.click('.byref'); await t.sleep(400);
      if (!$('.gk-pop .share')) return 'ref.open() did not open';
      await t.click(trig); await t.sleep(500);
      if ($('.gk-pop')) return 'trigger click did not close it';
    },
  },
  {
    name: 'Popover · controlled',
    render: ({ log }) => <PopoverControlled log={log} />,
    check: async (root, t) => {
      await t.click('.trigger'); await t.sleep(400);
      if (!$('.gk-pop .ctl-inside')) return 'did not open';
      await t.click('.shut'); await t.sleep(400);
      if ($('.gk-pop')) return 'open=false did not close';
      await t.click('.trigger'); await t.sleep(400);
      esc(); await t.sleep(500);
      if ($('.gk-pop')) return 'Esc did not close';
      if (JSON.stringify(t.logged) !== '[[true],[true],[false]]') return 'onOpenChange wrong: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'Menu',
    render: ({ log }) => <MenuDemo log={log} />,
    check: async (root, t) => {
      await t.click('.trigger'); await t.sleep(400);
      const p = $('.gk-pop.gk-pop--menu');
      if (!p) return 'menu did not open';
      if (p.querySelector('.gk-menu__label')?.textContent !== 'Booking') return 'section heading missing';
      const rows = p.querySelectorAll<HTMLElement>('.gk-menu__item');
      if (rows.length !== 2 || !p.querySelector('hr')) return 'rows / line wrong';
      if (rows[0].querySelector('kbd')?.textContent !== '<E>') return 'kbd not shown as text';
      if (rows[1].textContent !== 'Cancel <b>booking</b>' || !rows[1].classList.contains('gk-is-danger')) return 'danger row wrong';
      rows[0].click(); await t.sleep(400);
      if ($('.gk-pop')) return 'did not close after picking';
      if (JSON.stringify(t.logged) !== '[["run","edit"],["select","Edit",1]]') return 'run / onSelect wrong: ' + JSON.stringify(t.logged);
      await t.click('.trigger'); await t.sleep(300);
      await t.click('.trigger'); await t.sleep(400);
      if ($('.gk-pop')) return 'second click on the trigger did not close it';
    },
  },
  {
    name: 'Menu · onOpenChange',
    render: ({ log }) => <MenuOpenChange log={log} />,
    check: async (root, t) => {
      await t.click('.trigger'); await t.sleep(400);
      if (!$('.gk-pop--menu')) return 'did not open';
      await t.click('.trigger'); await t.sleep(400);
      if ($('.gk-pop')) return 'trigger did not close it';
      await t.click('.byref'); await t.sleep(400);
      esc(); await t.sleep(500);
      if ($('.gk-pop')) return 'Esc did not close';
      await t.click('.trigger'); await t.sleep(400);
      $<HTMLElement>('.gk-pop--menu .gk-menu__item')?.click(); await t.sleep(500);
      if ($('.gk-pop')) return 'picking did not close it';
      if (JSON.stringify(t.logged) !== '[[true],[false],[true],[false],[true],[false]]') return 'onOpenChange wrong: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'ContextMenu',
    render: ({ log }) => <CtxDemo log={log} />,
    check: async (root, t) => {
      if (!t.$('ul.rows > li[data-row="2"]')) return 'wrapper / children wrong';
      const row = t.$('li[data-row="2"]')!, r = row.getBoundingClientRect();
      row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + 5 }));
      await t.sleep(400);
      const m = $('.gk-pop.gk-ctx');
      if (!m) return 'right-click did not open it';
      if (m.querySelector('.gk-ctx__label')?.textContent !== 'Bike 2') return 'items function did not get the row';
      const items = [...m.querySelectorAll<HTMLElement>('.gk-ctx__item')];
      const tick = items.find((b) => b.textContent?.includes('Dark rows'))!;
      if (tick.getAttribute('aria-checked') !== 'false') return 'checked item not drawn';
      tick.click(); await t.sleep(500);
      if ($('.gk-pop.gk-ctx')) return 'did not close after picking';
      if (JSON.stringify(t.logged) !== '[["select","Dark rows","2",true]]') return 'onSelect wrong: ' + JSON.stringify(t.logged);
      if (rowItems.current[0].checked !== false) return 'changed the app’s own item';
      row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + 5 }));
      await t.sleep(400);
      [...document.querySelectorAll<HTMLElement>('.gk-pop.gk-ctx .gk-ctx__item')].find((b) => b.textContent?.includes('Rename'))!.click(); await t.sleep(500);
      if (JSON.stringify(t.logged.slice(1)) !== '[["run","2"],["select","Rename","2",null]]') return 'run wrong: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'Tooltip',
    render: () => <TipDemo />,
    check: async (root, t) => {
      const b1 = t.$('.t1')!, b2 = t.$('.t2')!;
      if (b1.parentElement?.getAttribute('data-gecko') !== 'Tooltip') return 'child not wrapped';
      b1.dispatchEvent(new PointerEvent('pointerenter')); await t.sleep(300);
      const phone = innerWidth <= 760;
      const tip = $('.gk-tip[role="tooltip"][id]');
      if (phone) { if (tip) return 'tooltip shown on a phone'; return; }
      if (!tip || tip.textContent !== 'Edit booking') return 'tooltip did not show';
      if (b1.getAttribute('aria-describedby') !== tip.id) return 'not described by the tooltip';
      const r = b1.getBoundingClientRect(), tr = tip.getBoundingClientRect();
      if (tr.top < r.bottom || Math.abs(tr.left + tr.width / 2 - (r.left + r.width / 2)) > 2) return 'not centred under its element';
      b1.dispatchEvent(new PointerEvent('pointerleave')); await t.sleep(100);
      if ($('.gk-tip[role="tooltip"][id]')) return 'did not hide';
      b2.dispatchEvent(new FocusEvent('focusin', { bubbles: true })); await t.sleep(300);
      const t2 = $('.gk-tip.gk-is-side');
      if (!t2?.querySelector('.tip-node br')) return 'React text / right side wrong';
      b2.dispatchEvent(new PointerEvent('pointerdown')); await t.sleep(100);
      if ($('.gk-tip.gk-is-side')) return 'pointerdown did not hide';
    },
  },
  {
    name: 'toast',
    render: ({ log }) => <ToastDemo log={log} />,
    check: async (root, t) => {
      await t.click('.say'); await t.sleep(300);
      const el = $('.gk-toasts .gk-toast.gk-is-good');
      if (!el || el.querySelector('span')?.textContent !== 'Saved <b>booking</b>') return 'text not shown as plain text';
      (el.querySelector('.gk-toast__undo') as HTMLElement).click(); await t.sleep(300);
      if (JSON.stringify(t.logged) !== '[["undo"]]') return 'undo not called';
      const again = [...document.querySelectorAll('.gk-toasts .gk-toast span')].find((s) => s.textContent === 'Back <i>again</i>');
      if (!again) return 'undoneText not shown as plain text';
      document.querySelectorAll<HTMLElement>('.gk-toasts .gk-toast').forEach((x) => { x.style.display = 'none'; });
      await t.click('.hush'); await t.sleep(400);
    },
  },
  {
    name: 'CookieBanner',
    render: ({ log }) => <CookieDemo log={log} />,
    check: async (root, t) => {
      const el = $('section.gk-cookie');
      if (!el || !el.hidden) return 'banner missing or shown although show={false}';
      if (el.querySelector('.gk-cookie__title')?.textContent !== 'Cookies at MotoRent' || !el.querySelector('a[href="/privacy"]')) return 'words / policy not applied';
      await t.click('.settings'); await t.sleep(800);
      if (el.hidden || el.querySelector<HTMLElement>('.gk-cookie__settings')!.hidden) return 'open({ settings: true }) did not show the switches';
      el.querySelector<HTMLElement>('.gk-switch[data-cat="analytics"]')!.click(); await t.sleep(50);
      el.querySelector<HTMLElement>('[data-act="save"]')!.click(); await t.sleep(600);
      if (JSON.stringify(t.logged) !== '[["save",{"necessary":true,"analytics":true,"marketing":false}]]') return 'onChange wrong: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'LoadingBar',
    render: ({ log }) => <BarDemo log={log} />,
    check: async (root, t) => {
      await t.click('.go'); await t.sleep(200);
      const on = [...document.querySelectorAll<HTMLElement>('.gk-lbar')].find((b) => b.getAttribute('aria-label') === 'Saving');
      if (!on) return 'label not applied';
      if (on.getAttribute('aria-hidden') === 'true') return 'active did not start it';
      await t.click('.stop'); await t.sleep(900);
      if (JSON.stringify(t.logged) !== '[[1]]') return 'not one load while active: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'useLoadingBar',
    render: ({ log }) => <BarHookDemo log={log} />,
    check: async (root, t) => {
      await t.click('.go'); await t.sleep(100);
      await t.click('.stop'); await t.sleep(900);
      if (JSON.stringify(t.logged) !== '[["active",true],["active",false]]') return 'start / done wrong: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'CommandPalette',
    render: ({ log }) => <PaletteDemo log={log} />,
    check: async (root, t) => {
      await t.click('.open'); await t.sleep(500);
      const p = $('.gk-palette');
      if (!p) return 'did not open';
      const input = p.querySelector('input')!;
      if (input.placeholder !== 'Search bikes…') return 'placeholder wrong';
      if (p.querySelectorAll('.gk-palette__row').length !== 3) return 'rows wrong';
      if (![...p.querySelectorAll('.gk-palette__row b')].some((b) => b.textContent === 'Vespa <Primavera>')) return 'title not plain text';
      await t.type(input, 'nmax'); await t.sleep(100);
      if (p.querySelectorAll('.gk-palette__row').length !== 1) return 'search did not filter';
      await t.key(input, 'Enter'); await t.sleep(600);
      if ($('.gk-palette')) return 'did not close';
      const got = JSON.stringify(t.logged.filter((l) => l[0] !== 'close')), closed = t.logged.filter((l) => l[0] === 'close').length;
      if (got !== '[["run","กข 5678"],["select","Yamaha NMAX"]]' || closed !== 1) return 'run / onSelect / onClose wrong: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'Tour',
    render: ({ log }) => <TourDemo log={log} />,
    check: async (root, t) => {
      await t.click('.start'); await t.sleep(900);
      if (!$('.gk-tour')) return 'did not open';
      if ($('.gk-tour .gk-tour__title')?.textContent !== 'Welcome') return 'first step wrong';
      ($('.gk-tour .gk-tour__next') as HTMLElement).click(); await t.sleep(1500);
      if (!$('.gk-tour .gk-tour__text .tour-inside b')) return 'React content not in the bubble';
      if (!/Step 2 of 3/.test($('.gk-tour .gk-tour__step')?.textContent || '')) return 'missing target not skipped';
      ($('.gk-tour .gk-tour__next') as HTMLElement).click(); await t.sleep(1200);
      if ($('.gk-tour .gk-tour__title')?.textContent !== 'Last') return 'did not reach the last step';
      ($('.gk-tour .gk-tour__next') as HTMLElement).click(); await t.sleep(900);
      if ($('.gk-tour')) return 'Done did not end it';
      if (JSON.stringify(t.logged) !== '[["step",0],["step",1],["step",3],["end",true]]') return 'onStep / onEnd wrong: ' + JSON.stringify(t.logged);
      await t.click('.start'); await t.sleep(700);
      esc(); await t.sleep(900);
      if ($('.gk-tour')) return 'Esc did not end it';
      if (JSON.stringify(t.logged.slice(-1)) !== '[["end",false]]') return 'onEnd(false) not called';
    },
  },
  {
    name: 'Lightbox',
    render: ({ log }) => <LightboxDemo log={log} />,
    check: async (root, t) => {
      await t.click('.thumb'); await t.sleep(900);
      const lb = $('.gk-lb');
      if (!lb) return 'did not open';
      if (lb.querySelectorAll('.gk-lb__slide').length !== 2 || lb.querySelector('.gk-lb__cap')?.textContent !== 'Honda Click') return 'items wrong';
      ($('.gk-lb .gk-lb__nav--next') as HTMLElement).click(); await t.sleep(700);
      if (JSON.stringify(t.logged) !== '[["change",1]]') return 'onChange wrong: ' + JSON.stringify(t.logged);
      if ($('.gk-lb') !== lb) return 'reopened on an index change';
      ($('.gk-lb .gk-lb__close') as HTMLElement).click(); await t.sleep(900);
      if ($('.gk-lb')) return 'did not close';
      if (JSON.stringify(t.logged[1]) !== '["close",1]') return 'onClose wrong: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'LightboxGallery',
    render: () => <LightboxGallery className="gal"><a href={IMG('#0a8')} data-lightbox="bikes" data-caption="Click"><img src={IMG('#0a8')} alt="Click" width={40} height={30} /></a><a href={IMG('#a80')} data-lightbox="bikes"><img src={IMG('#a80')} alt="NMAX" width={40} height={30} /></a></LightboxGallery>,
    check: async (root, t) => {
      if (!t.$('div.gal > a[data-lightbox]')) return 'wrapper wrong';
      await t.click(t.$$('a[data-lightbox]')[1]); await t.sleep(900);
      if ($('.gk-lb')?.querySelectorAll('.gk-lb__slide').length !== 2) return 'did not open the group';
      ($('.gk-lb .gk-lb__close') as HTMLElement).click(); await t.sleep(900);
      if ($('.gk-lb')) return 'did not close';
    },
  },
  {
    name: 'HoverCard · open by ref',
    render: ({ log }) => <Profile log={log} />,
    check: async (root, t) => {
      const trig = t.$('[data-gecko="HoverCard"]')!;
      if (!trig || !trig.querySelector('a.who')) return 'trigger missing';
      await t.click('.open'); await t.sleep(500);
      const card = document.querySelector('.gk-hcard');
      if (!card || !/Pim Wong/.test(card.textContent || '') || !/Rides/.test(card.textContent || '')) return 'card did not open with its content';
      if (t.logged[0]?.[0] !== 'open') return 'onOpen: ' + JSON.stringify(t.logged);
      await t.click('.close'); await t.sleep(500);
      const c2 = document.querySelector<HTMLElement>('.gk-hcard');
      if (c2 && c2.offsetParent && getComputedStyle(c2).visibility !== 'hidden') return 'did not close';
    },
  },
  {
    name: 'ShareButton · panel and targets',
    render: ({ log }) => <ShareDemo log={log} />,
    check: async (root, t) => {
      const b = t.$('button.gk-btn.gk-share-btn.mine');
      if (!b || !b.querySelector('svg') || b.querySelector('span')?.textContent !== 'Share') return 'markup differs from shareBtn()';
      if (b.hasAttribute('title')) return 'the share title landed on the button as a tooltip';
      const round = t.$('button.gk-iconbtn.gk-share-btn.round');
      if (!round || round.getAttribute('aria-label') !== 'Share this bike') return 'iconOnly button wrong';
      await t.click(b); await t.sleep(400);
      const panel = $('.gk-share');
      if (!panel || panel.querySelectorAll('.gk-share__t').length !== 4 || !panel.querySelector('.gk-share__copy')) return 'panel not shown with 4 targets + copy';
      if (b.getAttribute('aria-expanded') !== 'true') return 'aria-expanded not true';
      if (!panel.querySelector<HTMLAnchorElement>('.gk-share__t--x')!.href.includes(encodeURIComponent('https://motorent.example/bikes/click-125'))) return 'url not used';
      const stop = (e: Event) => e.preventDefault();
      document.addEventListener('click', stop, true);
      try { await t.click(panel.querySelector('.gk-share__t--line')); } finally { document.removeEventListener('click', stop, true); }
      await t.sleep(500);
      if (!t.logged.some((x) => x[0] === 'share' && x[1] === 'line')) return 'onShare: ' + JSON.stringify(t.logged);
      if ($('.gk-share') && !$('.gk-share')!.closest('.gk-is-closing, [data-closing]') && t.logged.at(-1)?.[0] !== 'close') return 'picking a target did not close the panel';
      await t.click('.open'); await t.sleep(400);
      if (!$('.gk-share')) return 'ref.open() did not open it';
      await t.click('.close'); await t.sleep(400);
      if (t.logged.filter((x) => x[0] === 'close').length < 2) return 'onClose: ' + JSON.stringify(t.logged);
    },
  },
  {
    name: 'FilterBar · controlled',
    render: ({ log }) => <FilterDemo log={log} />,
    check: async (root, t) => {
      const box = t.$('[data-gecko="FilterBar"] > *');
      if (!box || !t.$('.gk-fbar .gk-fbar__bar')) return 'markup differs from filterBar()';
      const chips = () => t.$$('.gk-fbar__chip:not(.gk-is-gone)').map((c) => c.dataset.key).join();
      if (!/^type/.test(chips())) return 'value chip missing: ' + chips();
      await t.sleep(300);
      if (!/90/.test(t.$('.gk-fbar__count')?.textContent || '')) return 'count not shown: ' + t.$('.gk-fbar__count')?.textContent;
      await t.click('.server'); await t.sleep(400);
      if (chips().split(',').length !== 2 || !/deliver/.test(chips())) return 'a new value was not applied: ' + chips();
      if (t.logged.length) return 'a value from props called onChange';
      if (t.$('[data-gecko="FilterBar"] > *') !== box) return 'remounted on a value change';
      await t.click(t.$('.gk-fbar__chip[data-key^="deliver"]')); await t.sleep(400);
      if (t.logged[0]?.[0] !== 'change' || t.logged[0]?.[1] !== 'type' || t.$('output')!.textContent !== '{"type":["car"]}') return 'removing a chip did not reach state: ' + JSON.stringify(t.logged) + t.$('output')!.textContent;
      await t.click('.open-type'); await t.sleep(500);
      if (!$('.gk-fbar-pop, .gk-fbar-sec')) return 'open() did not show the panel';
      await t.click('.close-all'); await t.sleep(500);
    },
  },
  {
    name: 'ReportButton · send a report',
    render: ({ log }) => <ReportBtnDemo log={log} />,
    check: async (root, t) => {
      const b = t.$<HTMLButtonElement>('[data-gecko="ReportButton"] button.gk-rptbtn.gk-rptbtn--link');
      if (!b || b.textContent !== 'Report listing') return 'markup differs from reportButton()';
      await t.click(b); await t.sleep(500);
      if (!$('.gk-rpt') || !/Honda Click 125/.test($('.gk-rpt__subject')?.textContent || '')) return 'dialog not open with the subject';
      await t.click($('.gk-rpt__reason[data-id="photos"]')); await t.sleep(150);
      await t.click($('.gk-rpt__next')); await t.sleep(500);
      const ta = $<HTMLTextAreaElement>('.gk-rpt textarea')!;
      ta.value = 'The photos show a newer bike than the one at the shop.'; ta.dispatchEvent(new Event('input', { bubbles: true }));
      await t.click($('.gk-rpt__next')); await t.sleep(500);
      if (!t.logged.some((x) => x[0] === 'submit' && x[1] === 'photos' && x[2] === true)) return 'onSubmit: ' + JSON.stringify(t.logged);
      if (!t.logged.some((x) => x[0] === 'result' && x[1] === 'photos')) return 'onResult: ' + JSON.stringify(t.logged);
      await t.sleep(900);
      if (!b.classList.contains('gk-is-reported') || !b.disabled) return 'once did not mark it Reported';
    },
  },
  {
    name: 'ReportDialog · open state',
    render: ({ log }) => <ReportDialogDemo log={log} />,
    check: async (root, t) => {
      if ($('.gk-rpt')) return 'open={false} showed the dialog';
      await t.click('.report'); await t.sleep(500);
      if (!$('.gk-rpt') || document.querySelectorAll('.gk-rpt__reason').length !== 3) return 'open={true} did not open it with 3 reasons';
      await t.click($('.gk-rpt__back')); await t.sleep(600);
      if (!t.logged.some((x) => x[0] === 'result' && x[1] === null)) return 'onResult(null): ' + JSON.stringify(t.logged);
      if (!t.logged.some((x) => x[0] === 'open' && x[1] === false) || t.$('output')!.textContent !== 'closed') return 'onOpenChange(false): ' + JSON.stringify(t.logged);
      if ($('.gk-rpt')) return 'dialog still on screen';
      await t.click('.report'); await t.sleep(500);
      if (!$('.gk-rpt')) return 'did not open again';
      const n = t.logged.length;
      await t.click('.shut'); await t.sleep(600);
      if ($('.gk-rpt')) return 'open={false} did not close it';
      if (t.logged.length !== n) return 'closing from props called back: ' + JSON.stringify(t.logged.slice(n));
    },
  },
  {
    name: 'SplitButton · menu',
    render: ({ log }) => <SplitButton label="Book" items={SAVE_ITEMS} size="sm" onClick={(a) => log('click', a.id)} onSelect={(it) => log('select', it.id)} onOpen={() => log('open')} onClose={() => log('close')} />,
    check: async (root, t) => {
      const g = t.$('[data-gecko="SplitButton"] > .gk-splitbtn[role="group"]')!;
      const main = t.$('.gk-splitbtn__main.gk-btn--sm'), more = t.$('.gk-splitbtn__more.gk-btn--sm');
      if (!g || !main || !more || more.getAttribute('aria-haspopup') !== 'menu' || g.getAttribute('aria-label') !== 'Book') return 'markup differs from splitBtn()';
      await t.click(main);
      if (String(t.logged[0]) !== 'click,main') return 'main half: ' + JSON.stringify(t.logged);
      await t.click(more); await t.sleep(350);
      const pop = $('.gk-pop--split[role="menu"]');
      if (!pop || items().length !== 3 || !g.classList.contains('gk-is-open') || t.logged[1]?.[0] !== 'open') return 'menu did not open';
      if (items()[2].getAttribute('role') !== 'menuitem') return 'menu items have no role';
      await t.click(items()[1]); await t.sleep(600);
      if (!t.logged.some((e) => String(e) === 'select,send')) return 'onSelect: ' + JSON.stringify(t.logged);
      if ($('.gk-pop--split') || g.classList.contains('gk-is-open') || !t.logged.some((e) => e[0] === 'close')) return 'menu did not close after picking';
      if (t.$('.gk-splitbtn__label')!.textContent !== 'Book') return 'main label changed without remember';
    },
  },
  {
    name: 'SplitButton · remember, controlled',
    render: ({ log }) => <SaveSplit log={log} />,
    check: async (root, t) => {
      const g = t.$('.gk-splitbtn.gk-splitbtn--primary.mine')!;
      const label = () => t.$('.gk-splitbtn__label')!.lastElementChild!.textContent;
      if (!g || label() !== 'Save and send' || !t.$('.gk-splitbtn__icon svg')) return 'value="send" not drawn in the server HTML: ' + label();
      await t.click('.gk-splitbtn__main');
      if (String(t.logged[0]) !== 'click,send') return 'main half should repeat the remembered action: ' + JSON.stringify(t.logged);
      await t.click('.opn'); await t.sleep(350);
      const rows = items();
      if (rows.length !== 4 || rows[0].textContent !== 'Save' || !rows.some((x) => x.classList.contains('gk-is-current'))) return 'menu should list the main action first and tick the current one: ' + rows.map((x) => x.textContent).join('|');
      await t.click(rows.find((x) => x.textContent?.startsWith('Save as draft'))!); await t.sleep(700);
      if (t.$('output')!.textContent !== 'draft' || label() !== 'Save as draft') return 'picking did not reach the state: ' + t.$('output')!.textContent + ' ' + label();
      if (!t.logged.some((e) => String(e) === 'change,draft') || !t.logged.some((e) => String(e) === 'select,draft')) return 'callbacks: ' + JSON.stringify(t.logged);
      await t.click('.reset'); await t.sleep(100);
      if (t.$('.gk-splitbtn') !== g) return 'remounted';
      if (label() !== 'Save' || t.$('.gk-splitbtn__icon')) return 'value={null} did not bring the main action back: ' + label();
    },
  },
  {
    name: 'BgTask · progress, minimise and done',
    render: ({ log }) => <BgTaskDemo log={log} />,
    check: async (root, t) => {
      const card = $('#gk-layers .gk-bgt');
      if (!card || cards('#gk-layers .gk-bgt').length !== 1) return 'no task card in the corner: ' + cards('#gk-layers .gk-bgt').length;
      if (card.querySelector('.gk-bgt__title')!.textContent !== 'Exporting report…' || card.querySelector('.gk-bgt__pct')!.textContent !== '20%') return 'card text: ' + card.textContent;
      if (card.querySelector('.gk-bgt__sub')!.textContent !== '8 of 40 pages') return 'sub: ' + card.querySelector('.gk-bgt__sub')!.textContent;
      await t.click('.more'); await t.sleep(100);
      if (card.querySelector('.gk-bgt__pct')!.textContent !== '60%' || card.querySelector('.gk-bgt__sub')!.textContent !== '24 of 40 pages') return 'progress / sub props: ' + card.textContent;
      await t.click(card.querySelector<HTMLElement>('[data-a="min"]')); await t.sleep(100);
      if (String(t.logged[0]) !== 'min,true' || t.$('output')!.textContent !== 'true' || !card.classList.contains('gk-is-min')) return 'minimise button: ' + JSON.stringify(t.logged);
      await t.click(card.querySelector<HTMLElement>('.gk-bgt__pill')); await t.sleep(100);
      if (String(t.logged[1]) !== 'min,false' || card.classList.contains('gk-is-min')) return 'pill: ' + JSON.stringify(t.logged);
      await t.click('.shrink'); await t.sleep(100);
      if (!card.classList.contains('gk-is-min')) return 'minimized={true} did not shrink it';
      await t.click('.grow'); await t.sleep(100);
      if (card.classList.contains('gk-is-min')) return 'minimized={false} did not open it';
      if (t.logged.length !== 2) return 'a prop change called onMinimizedChange: ' + JSON.stringify(t.logged);
      await t.click('.finish'); await t.sleep(200);
      if (card.dataset.s !== 'done' || card.querySelector('.gk-bgt__title')!.textContent !== 'Done' || t.logged.at(-1)?.[0] !== 'done') return 'status="done": ' + card.dataset.s + ' ' + JSON.stringify(t.logged);
      await t.click('.byref');
      if (String(t.logged.at(-1)) !== 'ref,done') return 'ref: ' + JSON.stringify(t.logged.at(-1));
      if ($('#gk-layers .gk-bgt') !== card) return 'the card was opened again';
    },
  },
  {
    name: 'BgTask · useBgTask with run',
    render: ({ log }) => <BgHookDemo log={log} />,
    check: async (root, t) => {
      await t.click('.ok'); await t.sleep(50);
      const card = $('#gk-layers .gk-bgts--end .gk-bgt');
      if (!card || card.querySelector('.gk-bgt__pct')!.textContent !== '50%') return 'run did not report progress: ' + card?.textContent;
      await t.sleep(400);
      if (card.dataset.s !== 'done' || !t.logged.some((x) => x[0] === 'done')) return 'run did not finish it: ' + card.dataset.s;
      await t.click('.bad'); await t.sleep(400);
      const bad = $('#gk-layers .gk-bgts--start .gk-bgt');
      if (!bad || bad.dataset.s !== 'error' || !t.logged.some((x) => String(x) === 'fail,Server is busy')) return 'a throwing run did not fail it: ' + JSON.stringify(t.logged);
      if (!/Server is busy/.test(bad.querySelector('.gk-bgt__sub')!.textContent || '') || bad.querySelector<HTMLElement>('[data-a="retry"]')!.hidden) return 'no message / Retry';
    },
  },
] satisfies Fixture[];
