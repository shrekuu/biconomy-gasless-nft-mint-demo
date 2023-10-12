'use client';

import styles from '@/styles/Index.module.css';
import { BiconomySmartAccountV2, DEFAULT_ENTRYPOINT_ADDRESS } from '@biconomy/account';
import { Bundler, IBundler } from '@biconomy/bundler';
import { ChainId } from '@biconomy/core-types';
import { DEFAULT_ECDSA_OWNERSHIP_MODULE, ECDSAOwnershipValidationModule } from '@biconomy/modules';
import { BiconomyPaymaster, IHybridPaymaster, IPaymaster, PaymasterMode, SponsorUserOperationDto } from '@biconomy/paymaster';
import { ethers } from 'ethers';
import { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import bondAbi from '@/utils/bond-abi.json';
import dingningAbi3 from '@/utils/dingning-abi-3.json';
import { arbitrum, mainnet, sepolia } from 'viem/chains';
import { useRef } from 'react';
import { rejects } from 'assert';
import { MutableRefObject } from 'react';
import { LegacyRef } from 'react';
import { Modal, Button, Space } from 'antd';
import NiceModal, { useModal, antdModal } from '@ebay/nice-modal-react';
import { polygonMumbai, lineaTestnet } from 'wagmi/chains';

const nftAddress = process.env.NEXT_PUBLIC_NFT_ADDRESS as string;

const abi = bondAbi;
// const abi = dingningAbi3;

let bundler: IBundler
let paymaster: IPaymaster

const walletNameEnum = {
  metamask: 'MetaMask',
  okx: 'OKX Wallet'
} as const

type TWalletName = 'MetaMask' | 'OKX Wallet'

let web3Provider: ethers.providers.Web3Provider
let smartAccount: BiconomySmartAccountV2
let myAddress: string

const availableChains = [polygonMumbai, lineaTestnet];

const WalletPickerPromiseModal = NiceModal.create(() => {
  const modal = useModal();
  const handleResolve = (wallet: TWalletName) => {
    modal.resolve(wallet);
    modal.hide();
  };
  const handleReject = () => {
    modal.reject();
    modal.hide();
  };
  return (
    <Modal title="Select Wallet" {...antdModal(modal)} footer={null}>
      <p>Select the wallet used to connect.</p>
        <div className='space-x-2 flex justify-between'>
          <div className='space-x-2'>
            <button className="btn btn-primary" onClick={() => handleResolve(walletNameEnum.metamask)}>{walletNameEnum.metamask}</button>
          <button className="btn btn-primary" onClick={() => handleResolve(walletNameEnum.okx)}>{walletNameEnum.okx}</button>
          </div>
          <button className="btn btn-error" onClick={() =>handleReject()}>Reject</button>
        </div>
    </Modal>
  );
});

export default function PageContent() {

  const { connector: activeConnector, isConnected } = useAccount();
  const [selectedChainId, setSelectedChainId] = useState<number>(availableChains[0].id);
  const [selectedWallet, setSelectedWallet] = useState<TWalletName>('MetaMask');

  const { connect, connectAsync, connectors } = useConnect({
    onSuccess: (res) => {
      console.log('connect onSuccess:', res);
    },
    onError: (err: any) => {
      console.error('connect onError: ', err);
    },
  });

  const [loading, setLoading] = useState<boolean>(false);
  // const [smartAccount, setSmartAccount] = useState<BiconomySmartAccountV2 | null>(null);
  // const [provider, setProvider] = useState<ethers.providers.Provider | null>(null);
  const [minted, setMinted] = useState<boolean>(false);

  const getWeb3Provider = async (selectedWalletName: TWalletName) => {
    if (web3Provider) {
      return web3Provider;
    }

    let wagmiProvider;
    if (!activeConnector) {
      const publicClient = await connectAsync({ chainId: selectedChainId, connector: connectors.find((e) => e.ready && e.name === selectedWalletName) });
      console.log('publicClient', publicClient);
      wagmiProvider = await publicClient.connector?.getProvider()
    } else {
      wagmiProvider = await activeConnector?.getProvider()
    }
    
    console.log('wagmiProvider', wagmiProvider);

    web3Provider = new ethers.providers.Web3Provider(wagmiProvider);
    console.log('web3Provider', web3Provider);

    return web3Provider
  }

  const getSmartAccount = async (provider: ethers.providers.Web3Provider) => {
    if (smartAccount) {
      return smartAccount;
    }

    bundler = new Bundler({
      bundlerUrl: process.env.NEXT_PUBLIC_BICONOMY_BUNDLER_URL as string,
      chainId: ChainId.POLYGON_MUMBAI,
      // chainId: ChainId.LINEA_TESTNET,
      entryPointAddress: DEFAULT_ENTRYPOINT_ADDRESS,
    });
  
    paymaster = new BiconomyPaymaster({
      paymasterUrl: process.env.NEXT_PUBLIC_BICONOMY_PAYMASTER_URL as string,
    });

    const module = await ECDSAOwnershipValidationModule.create({
      signer: provider.getSigner(),
      moduleAddress: DEFAULT_ECDSA_OWNERSHIP_MODULE,
    });

    let biconomySmartAccount = await BiconomySmartAccountV2.create({
      chainId: ChainId.POLYGON_MUMBAI,
      // chainId: ChainId.LINEA_TESTNET,
      bundler: bundler,
      paymaster: paymaster,
      entryPointAddress: DEFAULT_ENTRYPOINT_ADDRESS,
      defaultValidationModule: module,
      activeValidationModule: module,
    });

    smartAccount = biconomySmartAccount
    return smartAccount
  }

  const onClickBtnMintNftGasFree = async () => {
    try {
      setLoading(true);

      const provider = await getWeb3Provider(walletNameEnum.metamask)

      myAddress = await provider.getSigner().getAddress()
      console.log('myAddress: ', myAddress);

      const smartAccount = await getSmartAccount(provider)

      if (!provider || !myAddress) {
        console.log('no provider: ', provider);
        return
      }

      const smartAccountsResponse = await smartAccount.getSmartAccountsByOwner({
        owner: myAddress,
        chainId: ChainId.POLYGON_MUMBAI,
        index: 0,
      });

      console.log('smartAccountsResponse', smartAccountsResponse);

      return


      const contract = new ethers.Contract(nftAddress, abi, provider);

      toast.info('Minting your NFT...', {
        position: 'top-right',
        autoClose: 15000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'dark',
      });

      const minTx = await contract.populateTransaction.safeMint(myAddress);

      // dingning abi 3, no params
      // const minTx = await contract.populateTransaction.claim();

      console.log(minTx.data);

      const tx1 = {
        to: nftAddress,
        data: minTx.data,
      };
      console.log('here before userop');

      if (!smartAccount) {
        toast('Smart account not ready')
        return
      }

      let userOp = await smartAccount.buildUserOp([tx1]);

      console.log({ userOp });

      const biconomyPaymaster = smartAccount.paymaster as IHybridPaymaster<SponsorUserOperationDto>;
      let paymasterServiceData: SponsorUserOperationDto = {
        mode: PaymasterMode.SPONSORED,
        smartAccountInfo: {
          name: 'BICONOMY',
          version: '2.0.0',
        },
      };
      const paymasterAndDataResponse = await biconomyPaymaster.getPaymasterAndData(userOp, paymasterServiceData);

      userOp.paymasterAndData = paymasterAndDataResponse.paymasterAndData;
      const userOpResponse = await smartAccount.sendUserOp(userOp);
      console.log('userOpHash: ', userOpResponse);
      const { receipt } = await userOpResponse.wait(1);
      console.log('txHash: ', receipt.transactionHash);
      setMinted(true);
      toast.success(`Success! Here is your transaction:${receipt.transactionHash} `, {
        position: 'top-right',
        autoClose: 18000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'dark',
      });

    } catch (error) {
      console.error(error);
    }
  };

  const onClickBtnMintNft = async () => {

    let selectedWallet: TWalletName
    try {
      const selectedWalletName: TWalletName = await NiceModal.show(WalletPickerPromiseModal)
      const provider = await getWeb3Provider(selectedWalletName)

      myAddress = await provider.getSigner().getAddress()
      console.log('myAddress: ', myAddress);

      // const smartAccount = await getSmartAccount(provider)

      if (!provider || !myAddress) {
        console.log('no provider: ', provider);
        return
      }


    } catch (err) {
      console.log('selectedWallet err:', err);
      return
    }
    console.log('selectedWallet: ', selectedWallet);
  }

  return (
    <main className='mx-auto max-w-3xl px-4'>

      <header className=''>
        <h1 className='text-5xl font-bold py-4 border-b-blue-100'>NFT Mint Demo</h1>
        <hr />
      </header>

      <div className='py-4 space-x-2'>
        <div className='my-2 border-b-blue-100 bg-slate-50 p-4 rounded'>
          <h1>select chain</h1>
          <div className='space-x-2 my-2'>
            <div className='join'>
              {availableChains.map((chain) => (
                <input 
                key={chain.id} onClick={() => setSelectedChainId(chain.id)}
                className="join-item btn" type="radio" name="options" aria-label={chain.name} />
                
              ))}
            </div>
          </div>

          <hr />

          <div className='space-x-2 my-2'>
            <button onClick={onClickBtnMintNft} className='btn btn-primary'>
              Mint NFT
            </button>
            <button onClick={onClickBtnMintNftGasFree} className='btn btn-primary'>
              Mint NFT Gas Free
            </button>
          </div>
        </div>
      </div>

      <div className='bd1 p-4 bg-neutral-50 rounded'>

        <div>Smart account: {smartAccount?.accountAddress}</div>

        <div>Selected wallet address: {myAddress}</div>
      </div>
      
      {minted && (
        <a href={`https://testnets.opensea.io/${myAddress}`} target="_blank">
          {' '}
          Click to view minted nfts for smart account
        </a>
      )}
    </main>
  );
}
