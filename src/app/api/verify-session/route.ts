import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('session_id');

  if (!sessionId) {
    return NextResponse.json({ unlocked: false, error: 'Missing session_id' }, { status: 400 });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === 'paid') {
      return NextResponse.json({ unlocked: true, sessionId: session.id });
    }

    return NextResponse.json({ unlocked: false, error: 'Payment not completed' });
  } catch (err) {
    console.error('Verify session error:', err);
    return NextResponse.json({ unlocked: false, error: 'Invalid session' }, { status: 400 });
  }
}
