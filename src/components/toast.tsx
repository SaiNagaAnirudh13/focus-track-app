"use client";

export function Toast({ message }: { message: string | null }) {
  if (!message) {
    return null;
  }

  return (
    <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[var(--border)] bg-[var(--panel)] px-4 py-2 text-sm text-[var(--foreground)] shadow-lg">
      {message}
    </div>
  );
}
