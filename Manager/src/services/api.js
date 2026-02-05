const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export async function fetchPrediction(villageId) {
  const res = await fetch(`${API_BASE_URL}/predict?village_id=${villageId}`);
  if (!res.ok) throw new Error('Failed to fetch prediction');
  return await res.json();
}

export async function updateZone(villageId, zone) {
  const res = await fetch(`${API_BASE_URL}/zones`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ village_id: villageId, zone })
  });
  if (!res.ok) throw new Error('Failed to update zone');
  return await res.json();
}

export async function broadcastToZone(zone, message) {
  const res = await fetch(`${API_BASE_URL}/broadcast`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ zone, message })
  });
  if (!res.ok) throw new Error('Failed to broadcast');
  return await res.json();
}

export async function submitRequirement(villageId, type, quantity) {
  const res = await fetch(`${API_BASE_URL}/requirements`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ village_id: villageId, type, quantity })
  });
  if (!res.ok) throw new Error('Failed to submit requirement');
  return await res.json();
}

export async function approveAllocation(requirementId, approvedQuantity) {
  const res = await fetch(`${API_BASE_URL}/allocations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requirement_id: requirementId, approved_quantity: approvedQuantity })
  });
  if (!res.ok) throw new Error('Failed to approve allocation');
  return await res.json();
}

export function connectRealtime(onEvent) {
  // Prefer SSE if Flask provides /events endpoint; fall back to mock timer
  const url = `${API_BASE_URL}/events`;
  try {
    const source = new EventSource(url);
    source.onmessage = (e) => {
      try { onEvent(JSON.parse(e.data)); } catch { /* ignore */ }
    };
    return () => source.close();
  } catch {
    const id = setInterval(() => {
      onEvent({
        id: Date.now(),
        type: 'update',
        message: 'Sample realtime event',
        ts: new Date().toISOString()
      });
    }, 5000);
    return () => clearInterval(id);
  }
}

export async function updateIssue(villageId, issueId, status) {
  const res = await fetch(`${API_BASE_URL}/issues`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ village_id: villageId, issue_id: issueId, status })
  });
  if (!res.ok) throw new Error('Failed to update issue');
  return await res.json();
}

export async function updateWorkerStatus(workerId, status) {
  const res = await fetch(`${API_BASE_URL}/workers/${workerId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  if (!res.ok) throw new Error('Failed to update worker');
  return await res.json();
}


