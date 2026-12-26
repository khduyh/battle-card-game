import { ethers } from 'ethers';
import artifact from './deploy-artifact.json';

const button = document.getElementById('go');
const out = document.getElementById('out');
const log = (text) => { out.textContent += text + '\n'; };

button.onclick = async () => {
  button.disabled = true;
  out.textContent = '';
  try {
    const wallet = window.avalanche || window.ethereum;
    if (!wallet) throw new Error('Khong tim thay vi Core tren trinh duyet nay');
    const provider = new ethers.providers.Web3Provider(wallet);
    await provider.send('eth_requestAccounts', []);
    const chainId = await provider.send('eth_chainId', []);
    if (parseInt(chainId, 16) !== 43113) throw new Error('Vi chua o mang Fuji. Bat Testnet Mode trong Core roi thu lai.');

    log('Xac nhan giao dich trong cua so Core...');
    const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, provider.getSigner());
    const contract = await factory.deploy('https://gateway.pinata.cloud/ipfs/https://gateway.pinata.cloud/ipfs/QmX2ubhtBPtYw75Wrpv6HLb1fhbJqxrnbhDo1RViW3oVoi');
    log('Dang cho mang xac nhan: ' + contract.deployTransaction.hash);
    await contract.deployed();
    log('\nXONG! Dia chi contract moi:\n' + contract.address);
  } catch (error) {
    log('Loi: ' + (error?.data?.message || error.message));
    button.disabled = false;
  }
};
