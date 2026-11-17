/**
 * The website's waiting list: takes an email or a phone number once, refuses anything else,
 * and only administrators can read it. Against a running API:
 *   API_URL=http://localhost:4000 npx tsx apps/api/scripts/waitlist-check.ts
 */
import assert from 'node:assert/strict';
import { normalise } from '../src/modules/waitlist/waitlist.routes';

const BASE = process.env.API_URL ?? 'http://localhost:4000';
const post = async (body: unknown) => {
  const res = await fetch(`${BASE}/api/waitlist`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return res.status;
};
const ok = (name: string) => console.log(`  ✓ ${name}`);

async function main() {
  assert.deepEqual(normalise(' Ana@Example.COM '), { contact: 'ana@example.com', kind: 'email' });
  assert.deepEqual(normalise('+355 69 123 4567'), { contact: '+355691234567', kind: 'phone' });
  for (const bad of ['hello', 'a@b', '12345', '+355 69 12a 4567', '@example.com']) assert.equal(normalise(bad), null, bad);
  ok('an email is lower-cased, a phone number is reduced to digits, anything else is refused');

  const tag = Date.now();
  assert.equal(await post({ contact: `check-${tag}@example.com`, role: 'citizen', lang: 'en' }), 201);
  assert.equal(await post({ contact: `CHECK-${tag}@example.com`, role: 'medic' }), 201, 'same person again: same answer');
  assert.equal(await post({ contact: 'not a contact', role: 'citizen' }), 400);
  assert.equal(await post({ contact: `x-${tag}@example.com`, role: 'admin' }), 400);
  assert.equal(await post({ contact: `x-${tag}@example.com`, role: 'citizen', extra: 1 }), 400);
  ok('joining works once per contact; bad contacts, roles and extra fields are refused');

  assert.equal((await fetch(`${BASE}/api/admin/waitlist`)).status, 401);
  ok('the list itself needs an administrator');

  let limited = false;
  for (let i = 0; i < 8 && !limited; i++) limited = (await post({ contact: `flood-${tag}-${i}@example.com`, role: 'citizen' })) === 429;
  assert.ok(limited, 'more than five a minute from one address is cut off');
  ok('rate-limited');
}
main().then(() => console.log('waitlist: all good'), e => { console.error(e); process.exit(1); });
