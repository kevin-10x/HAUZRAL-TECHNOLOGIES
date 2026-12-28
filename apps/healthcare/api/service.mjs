import { reply } from '../lib/public-response.mjs';
const metadata = {
  "service": "healthcare",
  "mode": "public-preview",
  "modules": [
    "Appointments",
    "Records",
    "Billing"
  ],
  "dataConnected": false
};
export default function handler(req, res) {
  return reply(req, res, metadata);
}
