import { handle } from './handler.mjs';
Deno.serve((req: Request) => handle(req, (k: string) => Deno.env.get(k), fetch));
