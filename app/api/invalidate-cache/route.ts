// Webhook called by TuPanel after content changes:
//   POST { "tags": ["site-data"], "paths": ["/"] } with header X-TuPanel-Key = API_KEY
import { invalidateCacheHandler } from '@adrianopulz/next-cms-core/server';

export async function POST(request: Request) {
  return invalidateCacheHandler(request);
}
