"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** Menghormati pengaturan "kurangi gerakan" milik pengguna */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
