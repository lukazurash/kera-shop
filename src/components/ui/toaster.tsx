"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast: "!bg-ink !text-bg !border-0 !rounded-md !font-sans !shadow-lg",
          description: "!text-inv-muted",
        },
      }}
    />
  );
}
