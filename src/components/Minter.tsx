import styles from '@/styles/Index.module.css';
import { BiconomySmartAccountV2 } from '@biconomy/account';
import { IHybridPaymaster, PaymasterMode, SponsorUserOperationDto } from '@biconomy/paymaster';
import { ethers } from 'ethers';
import { useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import dingningAbi1 from '../utils/dingning-abi-1.json';
import dingningAbi2 from '../utils/dingning-abi-2.json';
// import dingningAbi3 from '../utils/dingning-abi-3.json';

const nftAddress = process.env.NEXT_PUBLIC_NFT_ADDRESS as string;

const abi = dingningAbi2;

export default function Minter({
  smartAccount,
  address,
  provider,
}: {
  smartAccount: BiconomySmartAccountV2;
  address: string;
  provider: ethers.providers.Provider;
}) {
  const [minted, setMinted] = useState<boolean>(false);

  const handleMint = async () => {
    const contract = new ethers.Contract(nftAddress, abi, provider);
    try {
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

      const minTx = await contract.populateTransaction.claim(address);

      // dingning abi 3, no params
      // const minTx = await contract.populateTransaction.claim();

      console.log(minTx.data);
      const tx1 = {
        to: nftAddress,
        data: minTx.data,
      };
      console.log('here before userop');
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
      console.log('txHash', receipt.transactionHash);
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
    } catch (err: any) {
      console.error(err);
      console.log(err);
    }
  };

  return (
    <>
      {address && (
        <button onClick={handleMint} className={styles.connect}>
          Mint NFT
        </button>
      )}
      {minted && <a href={`https://testnets.opensea.io/${address}`} target='_blank'> Click to view minted nfts for smart account</a>}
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
    </>
  );
}
