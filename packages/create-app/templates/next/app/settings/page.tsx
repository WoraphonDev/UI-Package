'use client';
// Settings: a small form with Gecko controls. Send the values to your API in save().
import { useState } from 'react';
import { PageHeader, Card, Field, Input, Select, Segmented, Switch, Button, toast } from '@gecko-ui-kit/react';

export default function Settings() {
  const [name, setName] = useState('My shop');
  const [currency, setCurrency] = useState('THB');
  const [week, setWeek] = useState('mon');
  const [email, setEmail] = useState(true);
  const save = () => toast(`Saved ${name}, ${currency}, week from ${week}, emails ${email ? 'on' : 'off'}`);
  return (
    <>
      <PageHeader title="Settings" />
      <Card title="Shop">
        <div className="app-form">
          <Field label="Shop name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Currency"><Select value={currency} onChange={setCurrency} options={[['THB', 'Thai baht'], ['USD', 'US dollar']]} /></Field>
          <Field label="Week starts on"><Segmented value={week} onChange={setWeek} options={[['mon', 'Monday'], ['sun', 'Sunday']]} /></Field>
          <div className="app-row"><span>Email me new orders</span><Switch checked={email} onChange={setEmail} label="Email me new orders" /></div>
          <Button variant="primary" onClick={save}>Save</Button>
        </div>
      </Card>
    </>
  );
}
