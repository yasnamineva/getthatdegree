"use client";

import dynamic from "next/dynamic";

/** Loads the assistant's code only on pages that show it. */
export const AssistantLoader = dynamic(() => import("./assistant").then((m) => m.Assistant), { ssr: false });
