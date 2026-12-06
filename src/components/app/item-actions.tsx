"use client";

import { useEffect, useRef, useState } from "react";
import { LIBRARY_COPY } from "@/lib/library-copy";
import { LABELS } from "@/lib/constants";
import { notify } from "@/lib/notify";
import { cn } from "@/lib/utils";

type CopyButtonProps = {
  value: string;
  label?: string;
  onCopy?: () => void;
};

const feedbackDuration = 2000;

export function CopyButton({
  value,
  label = LABELS.copy,
  onCopy,
}: CopyButtonProps) {
  const [feedback, setFeedback] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setFeedback(LABELS.copied);
      notify.success("Copied to clipboard.");
      onCopy?.();
    } catch (error) {
      setFeedback(LABELS.copyFailed);
      notify.error("Could not copy to clipboard.", error);
    }
    timer.current = setTimeout(() => setFeedback(""), feedbackDuration);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="min-h-6 shrink-0 rounded-sm text-small text-link hover:underline"
      >
        {feedback || label}
      </button>
      <span role="status" className="sr-only">
        {feedback}
      </span>
    </>
  );
}

export function FavoriteButton({
  title,
  favorite,
  onToggle,
}: {
  title: string;
  favorite: boolean;
  onToggle: () => Promise<void>;
}) {
  const [pending, setPending] = useState(false);
  const label = favorite ? LIBRARY_COPY.saved : LIBRARY_COPY.save;
  return (
    <button
      type="button"
      aria-label={`${label} ${LIBRARY_COPY.favoriteLabel}: ${title}`}
      aria-pressed={favorite}
      disabled={pending}
      onClick={async () => {
        if (pending) return;
        setPending(true);
        try {
          await onToggle();
        } finally {
          setPending(false);
        }
      }}
      className={cn(
        "min-h-6 shrink-0 rounded-sm text-small hover:underline",
        favorite ? "text-link" : "text-muted",
      )}
    >
      {label}
    </button>
  );
}
