import { Suspense } from "react";
import { connection } from "next/server";

async function ConnectionMarker() {
  await connection();
  return null;
}

export default function DynamicMarker() {
  return (
    <Suspense fallback={null}>
      <ConnectionMarker />
    </Suspense>
  );
}
