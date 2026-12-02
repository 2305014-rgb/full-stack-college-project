import dns from 'dns';

/**
 * Some ISP resolvers (e.g. Jio Fiber) fail mongodb+srv SRV lookups.
 * Prefer public DNS so Atlas hostnames resolve reliably.
 */
export function fixDnsForAtlas() {
  try {
    dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
  } catch {
    // ignore — fall back to system DNS
  }
}
