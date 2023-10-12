import WagmiProvider from '@/lib/WagmiProvider';
import { NiceModalProvider } from '@/lib/nice-modal-react';
import type { Metadata } from 'next';
import { ToastContainer } from 'react-toastify';
import './globals.css';

export const metadata: Metadata = {
  title: 'Based Account Abstraction',
  description: 'Based Account Abstraction',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <NiceModalProvider>
          <WagmiProvider>{children}</WagmiProvider>
        </NiceModalProvider>

        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
        />
      </body>
    </html>
  );
}
