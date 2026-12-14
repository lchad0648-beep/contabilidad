"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LogisticaRefresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 5000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}
