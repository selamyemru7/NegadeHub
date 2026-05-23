export const trackEvent = (eventName: string, payload: Record<string, unknown> = {}) => {
  if (typeof window === 'undefined') return;
  const data = { event: eventName, timestamp: new Date().toISOString(), ...payload };
  const win = window as unknown as { dataLayer?: unknown[] };
  if (!Array.isArray(win.dataLayer)) {
    win.dataLayer = [];
  }
  win.dataLayer.push(data);
  if (import.meta.env.DEV) {
    console.debug('[analytics]', data);
  }
};
