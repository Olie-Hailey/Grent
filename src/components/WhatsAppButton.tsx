"use client";

import { ReactNode } from "react";
import { useToast } from "@/components/ToastProvider";

type Props = {
  children: ReactNode;
  className?: string;
  title?: string;
  ariaLabel?: string;
  message?: string;
};

/**
 * Tombol placeholder WhatsApp sementara sambil menunggu tautan resmi toko terhubung.
 */
export function WhatsAppButton({
  children,
  className = "",
  title,
  ariaLabel,
}: Props) {
  const { showToast } = useToast();

  return (
    <button
      type="button"
      onClick={() => showToast("Maaf ya lagi diperbaiki link nya", "info")}
      className={className}
      title={title}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}
