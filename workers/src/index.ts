import { handleRequest } from './handlers';

interface Env {
  DOMAIN: string;
  QUOTE_CACHE: KVNamespace;
  ASSETS_BUCKET: R2Bucket;
  DB: D1Database;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
};
