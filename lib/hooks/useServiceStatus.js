"use client";

import { useEffect, useState } from "react";

/** Which AI services the server has configured (no secrets are returned). */
export function useServiceStatus() {
  const [status, setStatus] = useState(null);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => !cancelled && setStatus(s ?? { error: true }))
      .catch(() => !cancelled && setStatus({ error: true }));
    return () => {
      cancelled = true;
    };
  }, []);
  return status;
}
