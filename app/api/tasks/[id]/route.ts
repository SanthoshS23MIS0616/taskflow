import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const task = db.tasks.findById(id);
  if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  if (task.userId !== auth.userId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const body = await req.json();
    const updated = db.tasks.update(id, body);
    return NextResponse.json({ task: updated });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const task = db.tasks.findById(id);
  if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  if (task.userId !== auth.userId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  db.tasks.delete(id);
  return NextResponse.json({ success: true });
}
