'use client';

import { MessageCircle } from 'lucide-react';

export function openChat(detail?: { productId?: string; productName?: string }) {
  window.dispatchEvent(new CustomEvent('open-chat', { detail }));
}

export default function OpenChatButton({
  label,
  className = 'btn-primary',
  productId,
  productName,
}: {
  label: string;
  className?: string;
  productId?: string;
  productName?: string;
}) {
  return (
    <button type="button" className={className} onClick={() => openChat({ productId, productName })}>
      <MessageCircle size={18} />
      {label}
    </button>
  );
}
