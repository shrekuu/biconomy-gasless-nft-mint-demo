'use client';

import { publicProvider } from '@wagmi/core/providers/public';
import { ReactNode } from 'react';
import { arbitrum, mainnet, sepolia } from 'viem/chains';
import { WagmiConfig, configureChains, createConfig } from 'wagmi';
import { polygonMumbai, lineaTestnet } from 'wagmi/chains';
import { InjectedConnector } from 'wagmi/connectors/injected';
import { MetaMaskConnector } from 'wagmi/connectors/metaMask';

const { chains, publicClient, webSocketPublicClient } = configureChains(
  [arbitrum, mainnet, sepolia, polygonMumbai, lineaTestnet],
  [publicProvider()]
);

const config = createConfig({
  autoConnect: true,
  publicClient,
  webSocketPublicClient,
  connectors: [
    new MetaMaskConnector({ chains }),
    new InjectedConnector({
      chains,
      options: {
        name: 'OKX Wallet',
        getProvider: () => (typeof window !== 'undefined' ? window.okxwallet : undefined),
      },
    }),
  ],
});

export default function WagmiProvider({ children }: { children: ReactNode }) {
  return <WagmiConfig config={config}>{children}</WagmiConfig>;
}
