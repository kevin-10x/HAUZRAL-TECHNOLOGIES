import { reply } from '../lib/public-response.mjs';
const metadata = {
  "service": "logistics",
  "mode": "public-preview",
  "fleet": [
    "Routes",
    "Dispatch",
    "Inventory"
  ],
  "dataConnected": false
};
export default function handler(req, res) {
  return reply(req, res, metadata);
}
