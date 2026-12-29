
import { createClient } from '@supabase/supabase-js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
  const razorpaySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!supabaseUrl || !serviceKey || !razorpayKeyId || !razorpaySecret) {
    return res.status(500).json({
      error: 'Payment service is not configured.',
    });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  let sessionId: string | null = null;

  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Please log in first.',
      });
    }

    const token = authorization.slice(7);

    // Verify the customer's Supabase login.
    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      console.error('Supabase authentication failed:', {
        status: authError?.status,
        message: authError?.message,
        hasToken: Boolean(token),
      });

      return res.status(401).json({
        error: 'Invalid login session.',
      });
    }

    console.log('Supabase authentication successful:', {
      userFound: true,
      userId: authData.user.id,
    });

    const { items, shipping_address } = req.body || {};

    // Validate cart items.
    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return res.status(400).json({
        error: 'Invalid cart items.',
      });
    }

    const quantities = new Map<string, number>();

    for (const item of items) {
      if (!item) {
        return res.status(400).json({ error: 'Cart item is missing.' });
      }

      if (typeof item.product_id !== 'string') {
        return res.status(400).json({ error: 'Product ID is not a string.' });
      }

      if (
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          item.product_id
        )
      ) {
        return res.status(400).json({ error: 'Product ID is not a valid UUID.' });
      }

      if (!Number.isInteger(item.quantity)) {
        return res.status(400).json({ error: 'Quantity is not an integer.' });
      }

      if (item.quantity < 1 || item.quantity > 100) {
        return res.status(400).json({ error: 'Quantity is outside allowed limits.' });
      }

      const newQuantity =
        (quantities.get(item.product_id) || 0) + item.quantity;

      if (newQuantity > 100) {
        return res.status(400).json({
          error: 'Maximum quantity per product is 100.',
        });
      }

      quantities.set(item.product_id, newQuantity);
    }

    const cleanItems = [...quantities.entries()].map(
      ([product_id, quantity]) => ({
        product_id,
        quantity,
      })
    );

    // Validate shipping address.
    const requiredAddressFields = [
      'full_name',
      'phone',
      'address_line1',
      'city',
      'state',
      'pincode',
    ];

    if (
      !shipping_address ||
      requiredAddressFields.some(
        (field) =>
          typeof shipping_address[field] !== 'string' ||
          !shipping_address[field].trim()
      )
    ) {
      return res.status(400).json({
        error: 'Please provide a complete shipping address.',
      });
    }

    if (!/^[6-9][0-9]{9}$/.test(shipping_address.phone)) {
      return res.status(400).json({
        error: 'Invalid phone number.',
      });
    }

    if (!/^[0-9]{6}$/.test(shipping_address.pincode)) {
      return res.status(400).json({
        error: 'Invalid pincode.',
      });
    }

    // Reserve stock and create payment session atomically.
    const { data: reservation, error: reservationError } =
      await supabase.rpc('reserve_razorpay_stock', {
        p_user_id: authData.user.id,
        p_items: cleanItems,
        p_shipping_address: shipping_address,
      });

    if (reservationError) {
      console.error('Stock reservation failed:', reservationError);

      return res.status(400).json({
        error: reservationError.message.includes('insufficient stock')
          ? 'Some products do not have enough stock.'
          : 'Unable to reserve your products. Please try again.',
      });
    }

    sessionId = reservation?.session_id;

    if (!sessionId || !Number.isFinite(Number(reservation?.total))) {
      throw new Error('Invalid payment session response.');
    }

    const amountInPaise = Math.round(Number(reservation.total) * 100);

    if (amountInPaise <= 0 || amountInPaise > 100000000) {
      throw new Error('Invalid payment amount.');
    }

    // Create Razorpay order.
    const razorpayResponse = await fetch(
      'https://api.razorpay.com/v1/orders',
      {
        method: 'POST',
        headers: {
          Authorization:
            'Basic ' +
            Buffer.from(
              `${razorpayKeyId}:${razorpaySecret}`
            ).toString('base64'),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency: 'INR',
          receipt: sessionId,
          notes: {
            payment_session_id: sessionId,
            user_id: authData.user.id,
          },
        }),
      }
    );

    const razorpayOrder: unknown = await razorpayResponse.json();

    if (
      !razorpayResponse.ok ||
      typeof razorpayOrder !== 'object' ||
      razorpayOrder === null ||
      !('id' in razorpayOrder) ||
      typeof razorpayOrder.id !== 'string'
    ) {
      console.error('Razorpay order creation failed:', razorpayOrder);

      await supabase.rpc('release_razorpay_stock', {
        p_session_id: sessionId,
      });

      sessionId = null;

      return res.status(502).json({
        error: 'Unable to start payment. Please try again.',
      });
    }

    // Attach Razorpay order to payment session.
    const { data: updatedSession, error: updateError } = await supabase
      .from('payment_sessions')
      .update({
        razorpay_order_id: razorpayOrder.id,
        status: 'created',
      })
      .eq('id', sessionId)
      .eq('status', 'creating')
      .select('id')
      .maybeSingle();

    if (updateError || !updatedSession) {
      console.error('Payment session update failed:', updateError);

      await supabase.rpc('release_razorpay_stock', {
        p_session_id: sessionId,
      });

      sessionId = null;

      return res.status(500).json({
        error: 'Unable to prepare payment. Please try again.',
      });
    }

    return res.status(200).json({
      success: true,
      session_id: sessionId,
      order_id: razorpayOrder.id,
      razorpay_order_id: razorpayOrder.id,
      amount: amountInPaise,
      currency: 'INR',
      key_id: razorpayKeyId,
    });
  } catch (error) {
    console.error('Create payment API error:', error);

    if (sessionId) {
      await supabase.rpc('release_razorpay_stock', {
        p_session_id: sessionId,
      });
    }

    return res.status(500).json({
      error: 'Something went wrong while starting payment.',
    });
  }
}
