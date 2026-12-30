
import {
  createClient,
  type SupabaseClient,
} from '@supabase/supabase-js';

import {
  createHmac,
  timingSafeEqual,
} from 'node:crypto';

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

function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[char];
  });
}

function formatINR(value: unknown): string {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return '₹0.00';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
}

async function sendAdminOrderEmail(
  supabase: SupabaseClient,
  orderId: string
): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME;
  const recipientEmail = process.env.ORDER_NOTIFICATION_EMAIL;

  if (!apiKey || !senderEmail || !senderName || !recipientEmail) {
    throw new Error('Brevo email environment variables are missing.');
  }

  const { data: claimed, error: claimError } = await supabase.rpc(
    'claim_order_email_notification',
    { p_order_id: orderId }
  );

  if (claimError) {
    console.error('Notification claim failed:', claimError);
    throw new Error('Could not claim order notification.');
  }

  if (claimed !== true) {
    return;
  }

  try {
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select(
        'id, order_number, total_amount, shipping_address, user_id, created_at'
      )
      .eq('id', orderId)
      .single();

    if (orderError || !order) {
      throw new Error('Could not retrieve finalized order.');
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('name, full_name, phone')
      .eq('id', order.user_id)
      .maybeSingle();

    if (profileError) {
      throw new Error('Could not retrieve customer profile.');
    }

    const { data: orderItems, error: itemsError } = await supabase
      .from('order_items')
      .select('product_id, quantity, price')
      .eq('order_id', orderId);

    if (itemsError || !orderItems || orderItems.length === 0) {
      throw new Error('Could not retrieve order items.');
    }

    const productIds = [
      ...new Set(
        orderItems
          .map((item: any) => item.product_id)
          .filter(
            (id: unknown): id is string => typeof id === 'string'
          )
      ),
    ];

    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, name')
      .in('id', productIds);

    if (productsError) {
      throw new Error('Could not retrieve product names.');
    }

    const productNames = new Map<string, string>(
      (products ?? []).map((product: any) => [
        product.id,
        product.name,
      ])
    );

    const address = (
      order.shipping_address &&
      typeof order.shipping_address === 'object'
    )
      ? order.shipping_address as Record<string, unknown>
      : {};

    const customerName = String(
      profile?.full_name ||
      profile?.name ||
      address.full_name ||
      'Customer'
    );

    const customerPhone = String(
      profile?.phone ||
      address.phone ||
      'Not provided'
    );

    const addressParts = [
      address.address_line1,
      address.address_line2,
      address.city,
      address.state,
      address.pincode,
    ].filter(Boolean);

    const deliveryAddress = addressParts.length
      ? addressParts.map(String).join(', ')
      : 'Address not available';

    const orderNumber = String(order.order_number || order.id);

    const itemRows = orderItems.map((item: any) => {
      const name = String(
        productNames.get(item.product_id) || 'Product'
      );

      const quantity = Number(item.quantity) || 0;
      const price = Number(item.price) || 0;

      return {
        name,
        quantity,
        price,
        subtotal: quantity * price,
      };
    });

    const htmlItems = itemRows.map((item) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #eee;">
          ${escapeHtml(item.name)}
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;">
          ${item.quantity}
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;">
          ${escapeHtml(formatINR(item.price))}
        </td>
        <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;">
          ${escapeHtml(formatINR(item.subtotal))}
        </td>
      </tr>
    `).join('');

    const textItems = itemRows.map((item) =>
      `${item.name} | Qty: ${item.quantity} | Price: ${formatINR(item.price)} | Subtotal: ${formatINR(item.subtotal)}`
    ).join('\n');

    const subject = `New paid order ${orderNumber} - MADHU वन`;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <body style="font-family:Arial,sans-serif;color:#333;line-height:1.5;">
        <div style="max-width:700px;margin:auto;padding:20px;">
          <h2 style="color:#68452e;">New Paid Order - MADHU वन</h2>

          <p>A payment has been captured and the order has been saved successfully.</p>

          <h3>Order details</h3>
          <p>
            <strong>Order number:</strong> ${escapeHtml(orderNumber)}<br>
            <strong>Order ID:</strong> ${escapeHtml(order.id)}<br>
            <strong>Total:</strong> ${escapeHtml(formatINR(order.total_amount))}<br>
            <strong>Payment:</strong> Razorpay - Captured
          </p>

          <h3>Customer details</h3>
          <p>
            <strong>Name:</strong> ${escapeHtml(customerName)}<br>
            <strong>Phone:</strong> ${escapeHtml(customerPhone)}
          </p>

          <h3>Products ordered</h3>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#f5f0e9;">
                <th style="padding:10px;text-align:left;">Product</th>
                <th style="padding:10px;">Qty</th>
                <th style="padding:10px;text-align:right;">Price</th>
                <th style="padding:10px;text-align:right;">Subtotal</th>
              </tr>
            </thead>
            <tbody>${htmlItems}</tbody>
          </table>

          <h3>Delivery address</h3>
          <p>${escapeHtml(deliveryAddress)}</p>

          <hr style="border:none;border-top:1px solid #eee;margin:24px 0;">

          <p style="color:#777;font-size:12px;">
            Automated order notification from MADHU वन.
          </p>
        </div>
      </body>
      </html>
    `;

    const textContent = `
New paid order - MADHU वन

Order number: ${orderNumber}
Order ID: ${order.id}
Total: ${formatINR(order.total_amount)}
Payment: Razorpay - Captured

Customer: ${customerName}
Phone: ${customerPhone}

Products:
${textItems}

Delivery address:
${deliveryAddress}
    `.trim();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    let response: Response;

    try {
      response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'api-key': apiKey,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          sender: {
            name: senderName,
            email: senderEmail,
          },
          to: [
            {
              email: recipientEmail,
            },
          ],
          subject,
          htmlContent,
          textContent,
          tags: ['madhuvan-order-notification'],
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      const responseText = await response.text();

      console.error(
        'Brevo email request failed:',
        response.status,
        responseText.slice(0, 1000)
      );

      throw new Error(
        `Brevo rejected the email request (${response.status}).`
      );
    }

    const { error: updateError } = await supabase
      .from('order_email_notifications')
      .update({
        status: 'sent',
        sent_at: new Date().toISOString(),
        last_error: null,
        updated_at: new Date().toISOString(),
      })
      .eq('order_id', orderId);

    if (updateError) {
      console.error('Could not mark notification as sent:', updateError);
      throw new Error('Email accepted but notification status update failed.');
    }

  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : 'Unknown email notification error';

    const { error: updateError } = await supabase
      .from('order_email_notifications')
      .update({
        status: 'failed',
        last_error: message.slice(0, 1000),
        updated_at: new Date().toISOString(),
      })
      .eq('order_id', orderId);

    if (updateError) {
      console.error('Could not record notification failure:', updateError);
    }

    throw error;
  }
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
      console.error('Webhook environment configuration is incomplete.');

      return res.status(500).json({
        error: 'Webhook service is not configured.',
      });
    }

    const rawBody = await getRawBody(req);
    const receivedSignature = req.headers['x-razorpay-signature'];

    if (
      typeof receivedSignature !== 'string' ||
      !/^[a-f0-9]{64}$/i.test(receivedSignature)
    ) {
      return res.status(400).json({
        error: 'Invalid webhook signature.',
      });
    }

    const expectedSignature = createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'hex');
    const receivedBuffer = Buffer.from(receivedSignature, 'hex');

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        error: 'Signature verification failed.',
      });
    }

    const event = JSON.parse(rawBody.toString('utf8'));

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
      payment.captured !== true ||
      !Number.isSafeInteger(payment.amount) ||
      payment.amount <= 0 ||
      payment.currency !== 'INR'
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

    const { data: session, error: sessionError } = await supabase
      .from('payment_sessions')
      .select('*')
      .eq('razorpay_order_id', payment.order_id)
      .maybeSingle();

    if (sessionError) {
      console.error('Webhook session lookup failed:', sessionError);

      return res.status(500).json({
        error: 'Unable to find payment session.',
      });
    }

    if (!session) {
      console.error('Payment session not found.');

      return res.status(404).json({
        error: 'Payment session not found.',
      });
    }

    const expectedAmount = Math.round(
      Number(session.total_amount) * 100
    );

    if (
      !Number.isSafeInteger(expectedAmount) ||
      expectedAmount <= 0 ||
      payment.amount !== expectedAmount
    ) {
      console.error('Webhook payment amount mismatch.');

      return res.status(400).json({
        error: 'Payment amount mismatch.',
      });
    }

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
        'Order finalization failed:',
        orderError || orderResult
      );

      return res.status(500).json({
        error: 'Order finalization failed. Please retry the webhook.',
      });
    }

    await sendAdminOrderEmail(supabase, orderResult.order_id);

    return res.status(200).json({
      success: true,
      order_id: orderResult.order_id,
      notification: 'processed',
    });

  } catch (error) {
    console.error(
      'Razorpay webhook processing error:',
      error instanceof Error ? error.message : 'Unknown error'
    );

    return res.status(500).json({
      error: 'Webhook processing failed. Please retry.',
    });
  }
}
