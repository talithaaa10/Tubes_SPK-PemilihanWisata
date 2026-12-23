import { useCallback, useState } from "react";

/**
 * Menyimpan target dialog terpisah dari status buka/tutup supaya isi dialog
 * tetap ada selama animasi tutup, dan `nonce` dipakai sebagai key agar form
 * ter-reset setiap kali dibuka.
 */
export function useDialog<T>() {
  const [s, setS] = useState<{ open: boolean; target: T | null; nonce: number }>({
    open: false,
    target: null,
    nonce: 0,
  });
  const show = useCallback((target: T) => setS((p) => ({ open: true, target, nonce: p.nonce + 1 })), []);
  const hide = useCallback(() => setS((p) => ({ ...p, open: false })), []);
  return { ...s, show, hide };
}
