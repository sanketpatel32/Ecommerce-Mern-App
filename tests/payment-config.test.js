import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import express from 'express';
import paymentRoutes from '../backend/routes/paymentRoutes.js';

test('checkout configuration returns only the public key ID', async t => {
  const app = express();
  app.use('/api/v1/payment', paymentRoutes);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');

  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  t.after(() => {
    if (RAZORPAY_KEY_ID === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = RAZORPAY_KEY_ID;
    if (RAZORPAY_KEY_SECRET === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = RAZORPAY_KEY_SECRET;
  });
  process.env.RAZORPAY_KEY_ID = 'fixture-public-id';
  process.env.RAZORPAY_KEY_SECRET = 'fixture-private-value';

  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/api/v1/payment/razorpay/config`
  );
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { razorpayKeyId: 'fixture-public-id' });
  assert.equal(response.headers.get('cache-control'), 'no-store');
});
