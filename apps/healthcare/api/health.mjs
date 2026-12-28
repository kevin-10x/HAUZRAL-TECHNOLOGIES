import { reply } from '../lib/public-response.mjs';
export default function handler(req, res) {
  return reply(req, res, {status: 'ok', service: 'healthcare', mode: 'public-preview'});
}
