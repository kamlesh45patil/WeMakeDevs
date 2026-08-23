import { NextResponse } from 'next/server';
import {
  getMockStoreState,
  breakMockStoreSelector,
  healMockStoreSelector,
  updateMockStorePrice
} from '@/lib/mock-service';

export async function GET() {
  const state = getMockStoreState();
  return NextResponse.json(state);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, field, price, originalPrice } = body;

    let updatedState;
    if (action === 'break') {
      updatedState = breakMockStoreSelector(field || 'price');
    } else if (action === 'heal') {
      updatedState = healMockStoreSelector();
    } else if (action === 'update_price') {
      updatedState = updateMockStorePrice(price || '$59.99', originalPrice);
    } else if (action === 'reset') {
      healMockStoreSelector();
      updatedState = updateMockStorePrice('$79.99', '$129.99');
    } else {
      return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      state: updatedState
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Action failed' }, { status: 500 });
  }
}
