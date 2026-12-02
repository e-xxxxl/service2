// How the platform currently earns money, as set by a super admin:
//   mode "subscription" - providers pay a monthly fee, no cut of jobs
//   mode "commission"   - no subscription, platform keeps commissionPercent
//                         of the workmanship portion of each paid job
// Fetched once per page load and shared; falls back to subscription mode
// (no commission) if the request fails, which is the safe display default.
import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "https://service-server-e64r.onrender.com/api";
const FALLBACK = { mode: "subscription", commissionPercent: 0, subscriptionFee: 10000 };

let cache = null;
let inflight = null;

function load() {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = fetch(`${API_URL}/platform/config`)
      .then((r) => r.json())
      .then((d) => {
        cache = d?.success ? d.data : FALLBACK;
        return cache;
      })
      .catch(() => FALLBACK)
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export default function usePlatformConfig() {
  const [config, setConfig] = useState(cache || FALLBACK);

  useEffect(() => {
    let alive = true;
    load().then((c) => alive && setConfig(c));
    return () => {
      alive = false;
    };
  }, []);

  return config;
}
