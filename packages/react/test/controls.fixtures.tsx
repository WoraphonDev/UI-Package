import { useRef, useState } from 'react';
import { Switch, Segmented, Checkbox, Tabs, Chips, Range, Swatch, SearchBox, Select, Otp, Field } from '@gecko-ui-kit/react';
import type { Fixture } from './fixture';

type Log = (...a: unknown[]) => void;

function ControlledSwitch({ log }: { log: Log }) {
  const [on, setOn] = useState(false);
  return <><Switch checked={on} onChange={(v) => { setOn(v); log(v); }} label="Wi-Fi" /><output>{String(on)}</output></>;
}
function ControlledCheck({ log }: { log: Log }) {
  const [on, setOn] = useState(false);
  return <><Checkbox checked={on} onChange={(v) => { setOn(v); log(v); }} label="Helmet returned" /><button type="button" className="ext" onClick={() => setOn(true)}>tick</button></>;
}
function ControlledTabs({ log }: { log: Log }) {
  const [tab, setTab] = useState('all');
  return <><Tabs items={[['all', 'All bookings'], ['late', 'Late', 3], { value: 'done', label: 'Done' }]} value={tab} onChange={(v) => { setTab(v); log(v); }} name="bookings" />
    <button type="button" className="ext" onClick={() => setTab('done')}>done</button><output>{tab}</output></>;
}
function ControlledRange({ log }: { log: Log }) {
  const [days, setDays] = useState(3);
  return <><Range min={1} max={11} value={days} onChange={(v) => { setDays(v); log(v); }} aria-label="Days" /><button type="button" className="ext" onClick={() => setDays(11)}>max</button><output>{days}</output></>;
}
function ControlledSelect({ log }: { log: Log }) {
  const [bike, setBike] = useState('ebike');
  return <><Field label="Bike"><Select name="bike" value={bike} onChange={(v) => { setBike(v); log(v); }}
    options={[{ group: 'Motor', options: [['scooter', 'Scooter 125', 'moto'], ['big', 'Big scooter 160']] }, { group: 'Pedal', options: [['ebike', 'E-bike', 'bike'], ['city', 'City bike']] }]} /></Field>
    <button type="button" className="ext" onClick={() => setBike('city')}>city</button><output>{bike}</output></>;
}
function ControlledOtp({ log }: { log: Log }) {
  const [code, setCode] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  return <><Otp ref={ref} length={4} value={code} onChange={(c) => { setCode(c); log('change', c); }} onComplete={(c) => { log('done', c); return c === '2468'; }} gather={false} />
    <button type="button" className="ext" onClick={() => setCode('13')}>13</button><output>{code}</output></>;
}

export default [
  {
    name: 'Switch · controlled',
    render: ({ log }) => <ControlledSwitch log={log} />,
    check: async (root, t) => {
      const s = t.$('button.gk-switch[role="switch"]')!;
      if (s.getAttribute('aria-checked') !== 'false') return 'should start off';
      await t.click(s); await t.sleep(80);
      if (s.getAttribute('aria-checked') !== 'true' || t.$('output')!.textContent !== 'true') return 'click did not turn it on';
    },
  },
  {
    name: 'Switch · uncontrolled',
    render: () => <Switch defaultChecked label="Dark" />,
    check: (root, t) => (t.$('.gk-switch')!.getAttribute('aria-checked') === 'true' ? '' : 'defaultChecked ignored'),
  },
  {
    name: 'Segmented',
    render: ({ log }) => <Segmented defaultValue="grid" onChange={(v) => log(v)} options={[['list', 'List', 'list'], ['grid', 'Grid', 'cards'], 'map']} />,
    check: async (root, t) => {
      const btns = t.$$<HTMLButtonElement>('.gk-seg button[data-v]');
      if (btns.length !== 3 || !t.$('.gk-seg > .gk-seg__thumb')) return 'markup differs from seg()';
      if (btns[1].getAttribute('aria-pressed') !== 'true') return 'defaultValue not pressed';
      await t.click(btns[2]); await t.sleep(80);
      if (btns[2].getAttribute('aria-pressed') !== 'true' || t.logged[0]?.[0] !== 'map') return 'click did not change it';
    },
  },
  {
    name: 'Checkbox · controlled',
    render: ({ log }) => <ControlledCheck log={log} />,
    check: async (root, t) => {
      const c = t.$('button.gk-check[role="checkbox"]')!;
      if (c.getAttribute('aria-label') !== 'Helmet returned' || !c.querySelector('svg') || c.getAttribute('aria-checked') !== 'false') return 'markup differs from chk()';
      await t.click(c);
      if (c.getAttribute('aria-checked') !== 'true' || t.logged[0]?.[0] !== true) return 'click did not tick it';
      await t.click(c);
      if (c.getAttribute('aria-checked') !== 'false') return 'second click did not clear it';
      await t.click('.ext');
      if (c.getAttribute('aria-checked') !== 'true' || t.$('.gk-check') !== c) return 'checked prop did not update in place';
    },
  },
  {
    name: 'Checkbox · uncontrolled',
    render: () => <Checkbox defaultChecked label="Done" />,
    check: async (root, t) => {
      const c = t.$('.gk-check')!;
      if (c.getAttribute('aria-checked') !== 'true') return 'defaultChecked ignored';
      await t.click(c);
      if (c.getAttribute('aria-checked') !== 'false') return 'click did not clear it';
    },
  },
  {
    name: 'Tabs · controlled',
    render: ({ log }) => <ControlledTabs log={log} />,
    check: async (root, t) => {
      const tabs = t.$$<HTMLButtonElement>('.gk-tabs[role="tablist"][data-tabs="bookings"] > button[role="tab"]');
      if (tabs.length !== 3 || !t.$('.gk-tabs > .gk-tabs__line') || tabs[1].querySelector('.gk-badge')?.textContent !== '3') return 'markup differs from tabs()';
      if (tabs[0].getAttribute('aria-selected') !== 'true') return 'value not selected';
      await t.click(tabs[1]); await t.sleep(80);
      if (tabs[1].getAttribute('aria-selected') !== 'true' || t.logged[0]?.[0] !== 'late') return 'click did not select';
      await t.click('.ext'); await t.sleep(600);
      if (tabs[2].getAttribute('aria-selected') !== 'true' || t.$('.gk-tabs button') !== tabs[0]) return 'value prop did not update in place';
      const edge = (t.$('.gk-tabs__line') as any).__e;   // where indicator() put the line (clip-path insets)
      if (!edge || Math.abs(edge.l - tabs[2].offsetLeft) > 2) return 'line did not move under the tab';
    },
  },
  {
    name: 'Tabs · uncontrolled',
    render: () => <Tabs items={['Overview', 'Activity']} defaultValue="Activity" />,
    check: async (root, t) => {
      const tabs = t.$$('.gk-tabs button');
      if (tabs[1].getAttribute('aria-selected') !== 'true') return 'defaultValue ignored';
      await t.click(tabs[0]);
      if (tabs[0].getAttribute('aria-selected') !== 'true') return 'click did not select';
    },
  },
  {
    name: 'Chips · single',
    render: ({ log }) => <Chips name="kind" options={[['all', 'All'], ['scooter', 'Scooters', 'moto'], 'bikes']} defaultValue="all" onChange={(v) => log(v)} />,
    check: async (root, t) => {
      const cs = t.$$('.gk-chips[data-chips="kind"] > button.gk-chip[data-v]');
      if (cs.length !== 3 || t.$('.gk-chips[data-multi]') || !cs[1].querySelector('svg') || cs[0].getAttribute('aria-pressed') !== 'true') return 'markup differs from chips()';
      await t.click(cs[2]);
      if (cs[2].getAttribute('aria-pressed') !== 'true' || cs[0].getAttribute('aria-pressed') !== 'false' || t.logged[0]?.[0] !== 'bikes') return 'click did not pick it';
    },
  },
  {
    name: 'Chips · multi',
    render: ({ log }) => <Chips multi options={['morning', 'day', 'late']} defaultValue={['late']} onChange={(v) => log(v)} />,
    check: async (root, t) => {
      const cs = t.$$('.gk-chips[data-multi] .gk-chip');
      await t.click(cs[0]);
      if (JSON.stringify(t.logged[0]?.[0]) !== '["morning","late"]') return 'multi value wrong: ' + JSON.stringify(t.logged[0]?.[0]);
      await t.click(cs[2]);
      if (JSON.stringify(t.logged[1]?.[0]) !== '["morning"]' || cs[2].getAttribute('aria-pressed') !== 'false') return 'multi un-pick wrong';
    },
  },
  {
    name: 'Range · controlled',
    render: ({ log }) => <ControlledRange log={log} />,
    check: async (root, t) => {
      const r = t.$<HTMLInputElement>('input.gk-range[type="range"]')!;
      if (r.min !== '1' || r.max !== '11' || r.value !== '3') return 'range() markup differs';
      await t.sleep(1000);
      if (r.style.getPropertyValue('--gk-p').trim() !== '20%') return 'fill not 20%: ' + r.style.getPropertyValue('--gk-p');
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      set.call(r, '6'); r.dispatchEvent(new Event('input', { bubbles: true })); await t.sleep(50);
      if (t.logged[0]?.[0] !== 6 || t.$('output')!.textContent !== '6' || r.style.getPropertyValue('--gk-p').trim() !== '50%') return 'input did not change it';
      await t.click('.ext');
      if ((r.value as string) !== '11' || r.style.getPropertyValue('--gk-p').trim() !== '100%' || t.$('input.gk-range') !== r) return 'value prop did not update in place';
    },
  },
  {
    name: 'Range · uncontrolled',
    render: () => <Range />,
    check: (root, t) => (t.$<HTMLInputElement>('.gk-range')!.value === '50' ? '' : 'default should be halfway'),
  },
  {
    name: 'Swatch',
    render: ({ log }) => <Swatch defaultValue="#0ea5e9" aria-label="Label colour" onChange={(v) => log(v)} />,
    check: async (root, t) => {
      const s = t.$<HTMLInputElement>('input.gk-swatch[type="color"]')!;
      if (s.value !== '#0ea5e9') return 'defaultValue ignored';
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      set.call(s, '#ff0000'); s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); await t.sleep(30);
      if (t.logged[0]?.[0] !== '#ff0000' || (s.value as string) !== '#ff0000') return 'onChange did not run';
    },
  },
  {
    name: 'SearchBox',
    render: ({ log }) => <SearchBox placeholder="Search bikes…" onChange={(v) => log('change', v)} onSearch={(q) => log('search', q)} className="mine" name="q" />,
    check: async (root, t) => {
      const box = t.$('label.gk-searchbox.mine')!, i = t.$<HTMLInputElement>('label.gk-searchbox > input.gk-input')!;
      if (!box.querySelector(':scope > svg') || i.placeholder !== 'Search bikes…' || i.getAttribute('aria-label') !== 'Search bikes…' || i.name !== 'q') return 'markup differs from searchbox()';
      await t.key(i, 'Enter');
      if (t.logged.length) return 'empty Enter should not search';
      await t.type(i, 'helmet');
      if (t.logged.at(-1)?.[1] !== 'helmet') return 'onChange did not run';
      await t.key(i, 'Enter');
      if (JSON.stringify(t.logged.at(-1)) !== '["search","helmet"]') return 'onSearch did not run';
    },
  },
  {
    name: 'Select · controlled',
    render: ({ log }) => <ControlledSelect log={log} />,
    check: async (root, t) => {
      const sel = t.$<HTMLSelectElement>('label.gk-field select.gk-input[name="bike"]')!;
      const btn = t.$<HTMLButtonElement>('label.gk-field button.gk-dd[aria-haspopup="listbox"]');
      if (!btn || !sel.classList.contains('gk-dd__native') || sel.getAttribute('aria-hidden') !== 'true') return 'dropdown() did not upgrade the select';
      if (t.$$('button.gk-dd').length !== 1) return 'more than one dropdown button (StrictMode)';
      if (btn.querySelector('.gk-dd__val')?.textContent !== 'E-bike' || sel.querySelectorAll('optgroup').length !== 2 || sel.querySelector('option[data-icon="moto"]') === null) return 'value / groups / icons wrong';
      await t.click(btn); await t.sleep(250);
      const opts = [...document.querySelectorAll<HTMLButtonElement>('.gk-pop--dd .gk-dd__opt')];
      if (opts.length !== 4 || !document.querySelector('.gk-pop--dd .gk-dd__group')) return 'list did not open with groups';
      await t.click(opts[1]); await t.sleep(500);
      if (t.logged[0]?.[0] !== 'big' || t.$('output')!.textContent !== 'big' || sel.value !== 'big') return 'picking did not call onChange';
      if (btn.querySelector('.gk-dd__val')?.textContent !== 'Big scooter 160') return 'button text did not roll in';
      await t.click('.ext'); await t.sleep(500);
      if ((sel.value as string) !== 'city' || btn.querySelector('.gk-dd__val')?.textContent !== 'City bike' || t.$('button.gk-dd') !== btn) return 'value prop did not update in place';
    },
  },
  {
    name: 'Select · uncontrolled, small',
    render: () => <Select size="sm" aria-label="Status" options={['Open', 'Closed']} disabled />,
    check: (root, t) => {
      const btn = t.$<HTMLButtonElement>('button.gk-dd.gk-dd--sm');
      if (!btn || !btn.disabled || btn.textContent !== 'Open') return 'small / disabled / default wrong';
    },
  },
  {
    name: 'Otp · controlled',
    render: ({ log }) => <ControlledOtp log={log} />,
    check: async (root, t) => {
      const el = t.$('.gk-otp[role="group"][data-otp="code"][data-len="4"]')!;
      const boxes = t.$$<HTMLInputElement>('.gk-otp > input.gk-otp__box');
      if (!el || boxes.length !== 4 || !el.querySelector('.gk-otp__done svg path') || boxes[0].autocomplete !== 'one-time-code' || boxes[1].getAttribute('aria-label') !== 'Verification code, 2 of 4') return 'markup differs from otp()';
      await t.click('.ext'); await t.sleep(30);
      if (boxes[0].value !== '1' || boxes[1].value !== '3' || boxes[2].value !== '') return 'value prop not written into the boxes';
      boxes.forEach((b) => { b.value = ''; });
      await t.type(boxes[0], '1'); await t.type(boxes[1], '3'); await t.type(boxes[2], '5'); await t.type(boxes[3], '7');
      await t.sleep(50);
      if (!t.logged.some((l) => l[0] === 'done' && l[1] === '1357')) return 'onComplete did not run';
      await t.sleep(2000);
      if (el.classList.contains('gk-is-good')) return 'a false answer turned it green';
      if (boxes.some((b) => b.value) || t.$('output')!.textContent !== '') return 'bad code did not clear (or onChange missed it)';
      const paste = new Event('paste', { bubbles: true, cancelable: true }) as any;
      paste.clipboardData = { getData: () => '2468' };
      boxes[0].dispatchEvent(paste); await t.sleep(100);
      if (t.$('output')!.textContent !== '2468' || !el.classList.contains('gk-is-good')) return 'paste of the right code did not turn it green';
      if (t.$('.gk-otp') !== el) return 'remounted';
    },
  },
  {
    name: 'Otp · letters, split',
    render: () => <Otp length={6} letters split mask label="Invite code" name="invite" defaultValue="ab12" />,
    check: (root, t) => {
      const el = t.$('.gk-otp.gk-otp--letters[data-letters][data-otp="invite"]');
      if (!el || !t.$('.gk-otp > .gk-otp__dash') || t.$$('.gk-otp__box')[3]?.previousElementSibling?.className !== 'gk-otp__dash') return 'letters / split markup differs';
      const b = t.$$<HTMLInputElement>('.gk-otp__box');
      if (b[0].type !== 'password' || b[0].inputMode !== 'text' || b[0].value !== 'A' || b[3].value !== '2' || !b[1].classList.contains('gk-is-filled')) return 'mask / defaultValue wrong';
    },
  },
] satisfies Fixture[];
