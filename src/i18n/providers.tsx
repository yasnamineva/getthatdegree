"use client";

// The Bulgarian dictionary is large. Loading it dynamically keeps it out of the
// HTML, and out of the scripts that English pages download.

import dynamic from "next/dynamic";

export const BulgarianProvider = dynamic(() => import("./bg-provider"));
