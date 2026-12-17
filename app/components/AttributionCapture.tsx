"use client";

import { useEffect } from "react";
import { captureLandingAttribution } from "../lib/attribution";

// Saves utm_* and ref from the address bar before the visitor clicks through
// to the estimate form. The form itself reads the same saved values.
export default function AttributionCapture() {
  useEffect(() => {
    captureLandingAttribution();
  }, []);

  return null;
}
