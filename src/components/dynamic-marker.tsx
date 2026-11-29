import { connection } from "next/server";
import { Suspense } from "react";

async function Connection() {
  await connection();
  return null;
}

// Renders nothing. Tells Next.js this route is meant to render per request (signed-in pages),
// so its metadata may wait for request data. See the generateMetadata docs, "With Cache Components".
export function DynamicMarker() {
  return (
    <Suspense>
      <Connection />
    </Suspense>
  );
}
