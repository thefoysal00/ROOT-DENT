// Phase 1 skeleton. Hibernatable WebSocket hub implemented in Phase 2/8/9.
export class ClinicHub implements DurableObject {
  constructor(private state: DurableObjectState, private env: unknown) {}
  async fetch(_req: Request): Promise<Response> {
    return new Response('ClinicHub: not implemented yet', { status: 501 });
  }
}
