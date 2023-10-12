'use client';

import NiceModal from '@ebay/nice-modal-react';

export { useModal } from '@ebay/nice-modal-react';
export default NiceModal;

export function NiceModalProvider({ children }: { children: React.ReactNode }) {
  return <NiceModal.Provider>{children}</NiceModal.Provider>;
}
