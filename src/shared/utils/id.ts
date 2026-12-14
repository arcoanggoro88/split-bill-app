/**
 * Generates a lightweight unique client-side identifier for session entities.
 * Always invoke inside event handlers or factory actions, never during SSR render.
 */
export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}
