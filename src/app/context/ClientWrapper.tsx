"use client";

import { ProjectContextProvider } from "./ProjectContext";
import type { ReactNode } from "react";

export function ClientWrapper({ children }: { children: ReactNode }) {
  return <ProjectContextProvider>{children}</ProjectContextProvider>;
}
