import { NextResponse } from 'next/server';
import { getMonitorById, updateMonitor, deleteMonitor, getSnapshots, getEvents } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const monitor = await getMonitorById(params.id);
    if (!monitor) {
      return NextResponse.json({ error: 'Monitor not found' }, { status: 404 });
    }

    const [snapshots, events] = await Promise.all([
      getSnapshots(params.id, 10),
      getEvents(params.id, 25)
    ]);

    return NextResponse.json({
      monitor,
      snapshots,
      events
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch monitor' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const updated = await updateMonitor(params.id, body);
    if (!updated) {
      return NextResponse.json({ error: 'Monitor not found' }, { status: 404 });
    }
    return NextResponse.json({ monitor: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update monitor' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const deleted = await deleteMonitor(params.id);
    return NextResponse.json({ success: deleted });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete monitor' }, { status: 500 });
  }
}
