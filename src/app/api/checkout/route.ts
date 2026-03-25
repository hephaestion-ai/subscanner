import { NextRequest, NextResponse } from 'next/server';
import { stripe, PRICE_CENTS, PRODUCT_NAME } from '@/lib/stripe';

export async function POST(req: NextRequest) {
  try {
    const { scanId } = await req.json();

    const origin = req.headers.get('origin') ?? 'https://subscanner.vercel.app';

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: PRODUCT_NAME,
              description: 'Full savings report with step-by-step action plan',
            },
            unit_amount: PRICE_CENTS,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${origin}/report?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/results`,
      metadata: {
        scanId: scanId ?? 'unknown',
      },
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error('Checkout error:', err);
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 });
  }
}
