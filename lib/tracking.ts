'use client';

/**
 * Basic universal telemetry framework for user-behavior tracking.
 * Designed to cleanly log standardized events to the console as requested,
 * serving as a direct drop-in architecture for future PostHog/Supabase SQL pipelines.
 */

export function logEvent(eventName: string, payload?: Record<string, any>) {
  if (typeof window === 'undefined') return;

  const eventData = {
    event_name: eventName,
    timestamp: new Date().toISOString(),
    payload: payload || {}
  };

  // Temporarily streams to the console.
  // TODO: Replace this single execution line with a supabase.from('events').insert(...) later!
  console.log(`%c[Sellytics Telemetry] %c${eventName}`, 'color: #a855f7; font-weight: bold', 'color: white', eventData);
}
