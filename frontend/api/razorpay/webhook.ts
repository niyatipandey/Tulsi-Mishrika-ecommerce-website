
import { createClient } from '@supabase/supabase-js';
import { createHmac, timingSafeEqual } from 'node:crypto';

export const config = {
  api: {
    bodyParser: false,
  },
};

async function getRawBody(req: any): Promise<Buffer> {
  const chunks: Buffer[] = [];

  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  return Buffer.concat(chunks);
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!supabaseUrl || !serviceKey || !webhookSecret) {
      return res.status(500).json({
        error: 'Webhook service is not configured.',
      });
    }

    // Read the original, unmodified request body.
    const rawBody = await getRawBody(req);
    const receivedSignature = req.headers['x-razorpay-signature'];

    if (
      typeof receivedSignature !== 'string' ||
      !/^[a-f0-9]{64}$/i.test(receivedSignature)
    ) {
      return res.status(400).json({ error: 'Invalid webhook signature.' });
    }

    // Verify that this request genuinely came from Razorpay.
    const expectedSignature = createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'hex');
    const receivedBuffer = Buffer.from(receivedSignature, 'hex');

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({ error: 'Signature verification failed.' });
    }

    const event = JSON.parse(rawBody.toString('utf8'));

    // We only process successfully captured payments.
    if (event.event !== 'payment.captured') {
      return res.status(200).json({
        success: true,
        message: 'Event acknowledged.',
      });
    }

    const payment = event.payload?.payment?.entity;

    if (
      !payment ||
      typeof payment.id !== 'string' ||
      typeof payment.order_id !== 'string' ||
      payment.status !== 'captured' ||
      payment.captured !== true
    ) {
      return res.status(400).json({
        error: 'Invalid captured payment details.',
      });
    }

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // Find the payment session using Razorpay's order ID.
    const { data: session, error: sessionError } = await supabase
      .from('payment_sessions')
      .select('*')
      .eq('razorpay_order_id', payment.order_id)
      .maybeSingle();

    if (sessionError) {
      console.error('Webhook session lookup failed:', sessionError);
      return res.status(500).json({ error: 'Unable to find payment session.' });
    }

    if (!session) {
      console.error('No payment session for Razorpay order:', payment.order_id);
      return res.status(404).json({ error: 'Payment session not found.' });
    }

    const expectedAmount = Math.round(Number(session.total_amount) * 100);

    if (
      payment.amount !== expectedAmount ||
      payment.currency !== 'INR'
    ) {
      console.error('Webhook payment amount mismatch:', payment.id);
      return res.status(400).json({ error: 'Payment amount mismatch.' });
    }

    // Finalize the order. The database function handles duplicate requests.
    const { data: orderResult, error: orderError } = await supabase.rpc(
      'finalize_razorpay_order',
      {
        p_session_id: session.id,
        p_razorpay_payment_id: payment.id,
      }
    );

    
    if (
    orderError ||
    !orderResult ||
    orderResult.success !== true ||
    !orderResult.order_id
    ) {
    console.error(
        'Webhook order finalization failed:',
        orderError || orderResult
    );

    return res.status(500).json({
        error: 'Order finalization failed. Razorpay should retry this event.',
    });
    }

    return res.status(200).json({
    success: true,
    order_id: orderResult.order_id,
    });

  } catch (error) {
    console.error('Razorpay webhook error:', error);

    return res.status(500).json({
      error: 'Webhook processing failed.',
    });
  }
}
