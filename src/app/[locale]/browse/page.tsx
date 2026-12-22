import { Suspense } from "react";
import { BrowseClient } from "@/components/browse-client";

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-card bg-surface" />}>
      <BrowseClient />
    </Suspense>
  );
}
