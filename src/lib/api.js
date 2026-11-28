async function requestJson(url, options = {}) {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed with status ${res.status}`);
    err.status = res.status;
    err.payload = data;
    throw err;
  }
  return data;
}

export function fetchHealth() {
  return requestJson('/api/health');
}

export function generateStudySession(payload) {
  return requestJson('/api/generate-study', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function generateExamRescuePlan(payload) {
  return requestJson('/api/exam-rescue', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function generateAudioTutor(payload) {
  return requestJson('/api/audio-tutor', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
