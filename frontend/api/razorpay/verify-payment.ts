
import { createClient } from '@supabase/supabase-js';
import { createHmac, timingSafeEqual } from 'node:crypto';

interface RazorpayPayment {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  captured: boolean;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
    const razorpaySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!supabaseUrl || !serviceKey || !razorpayKeyId || !razorpaySecret) {
      return res.status(500).json({
        error: 'Payment service is not configured.',
      });
    }

    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Please log in first.' });
    }

    const token = authorization.slice(7);

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // Verify the customer's Supabase login.
    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return res.status(401).json({ error: 'Invalid login session.' });
    }

    const {
      session_id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body || {};

    if (
      typeof session_id !== 'string' ||
      !session_id.trim() ||
      typeof razorpay_order_id !== 'string' ||
      !razorpay_order_id.trim() ||
      typeof razorpay_payment_id !== 'string' ||
      !razorpay_payment_id.trim() ||
      typeof razorpay_signature !== 'string' ||
      !/^[a-f0-9]{64}$/i.test(razorpay_signature)
    ) {
      return res.status(400).json({
        error: 'Missing or invalid payment verification details.',
      });
    }

    // Find the payment session belonging to this customer.
    const { data: paymentSession, error: sessionError } = await supabase
      .from('payment_sessions')
      .select('*')
      .eq('id', session_id)
      .eq('user_id', authData.user.id)
      .maybeSingle();

    if (sessionError || !paymentSession) {
      return res.status(404).json({
        error: 'Payment session not found.',
      });
    }

    if (paymentSession.razorpay_order_id !== razorpay_order_id) {
      return res.status(400).json({
        error: 'Payment order does not match.',
      });
    }

    if (
        paymentSession.status !== 'created' &&
        paymentSession.status !== 'paid'
        ) {
        return res.status(400).json({
            error: 'This payment session cannot be verified.',
        });
        }

        if (
        paymentSession.status === 'paid' &&
        paymentSession.razorpay_payment_id !== razorpay_payment_id
        ) {
        return res.status(409).json({
            error: 'This session has already been completed with another payment.',
        });
        }
    // Do not reject a genuinely captured payment just because
    // the original 30-minute session time has passed.
    // The database finalization function checks the session status.

    // Verify Razorpay's HMAC signature.
    const expectedSignature = createHmac('sha256', razorpaySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'hex');
    const receivedBuffer = Buffer.from(razorpay_signature, 'hex');

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        error: 'Payment signature verification failed.',
      });
    }

    // Ask Razorpay directly for the payment details.
    const paymentResponse = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpay_payment_id)}`,
      {
        headers: {
          Authorization:
            'Basic ' +
            Buffer.from(`${razorpayKeyId}:${razorpaySecret}`).toString('base64'),
        },
      }
    );

    const paymentData: unknown = await paymentResponse.json();

    if (
      typeof paymentData !== 'object' ||
      paymentData === null ||
      !('id' in paymentData) ||
      !('order_id' in paymentData) ||
      !('amount' in paymentData) ||
      !('currency' in paymentData) ||
      !('status' in paymentData) ||
      !('captured' in paymentData)
    ) {
      return res.status(502).json({
        error: 'Invalid payment response received from Razorpay.',
      });
    }

    const payment = paymentData as RazorpayPayment;

    if (!paymentResponse.ok) {
      console.error('Razorpay payment lookup failed:', payment);

      return res.status(502).json({
        error: 'Unable to verify payment with Razorpay.',
      });
    }

    const expectedAmount = Math.round(
      Number(paymentSession.total_amount) * 100
    );

    if (
      payment.id !== razorpay_payment_id ||
      payment.order_id !== razorpay_order_id ||
      payment.amount !== expectedAmount ||
      payment.currency !== 'INR' ||
      payment.status !== 'captured' ||
      payment.captured !== true
    ) {
      return res.status(400).json({
        error: 'Payment is not successfully captured or does not match.',
      });
    }

    // Atomically create the paid order using a database function.
    const { data: orderResult, error: orderError } = await supabase.rpc(
      'finalize_razorpay_order',
      {
        p_session_id: session_id,
        p_razorpay_payment_id: razorpay_payment_id,
      }
    );

    if (orderError) {
      console.error('Paid order finalization failed:', orderError);

      return res.status(500).json({
        error: 'Payment was received, but order creation needs attention. Please contact support.',
      });
    }

    if (!orderResult?.success || !orderResult?.order_id) {
      console.error('Unexpected order finalization result:', orderResult);

      return res.status(500).json({
        error: 'Payment was received, but order confirmation needs attention. Please contact support.',
      });
    }

    return res.status(200).json({
      success: true,
      order_id: orderResult.order_id,
      message: 'Payment verified and order created successfully.',
    });
  } catch (error) {
    console.error('Payment verification error:', error);

    return res.status(500).json({
      error: 'Something went wrong while verifying payment.',
    });
  }
}
