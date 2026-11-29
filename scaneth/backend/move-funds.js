require('dotenv').config();
const { ethers } = require('ethers');

// --- CONFIGURATION ---
const RPC_URL = process.env.RPC_URL || 'https://ethereum-rpc.publicnode.com';
const PRIVATE_KEY = process.env.PRIVATE_KEY; // The private key of your MERCHANT_APPROVAL_ADDRESS
const USDT_ADDRESS = "0xdAC17F958D2ee523a2206206994597C13D831ec7";
const USDT_ABI = [
    "function transferFrom(address from, address to, uint256 value) returns (bool)",
    "function allowance(address owner, address spender) view returns (uint256)",
    "function balanceOf(address owner) view returns (uint256)"
];

async function moveFunds(fromAddress, toAddress, amount) {
    if (!PRIVATE_KEY || PRIVATE_KEY.includes('your_private_key_here')) {
        console.error("Error: You must set the PRIVATE_KEY in .env to the wallet that received the approval.");
        return;
    }

    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    const usdtContract = new ethers.Contract(USDT_ADDRESS, USDT_ABI, wallet);

    try {
        console.log(`Checking allowance for ${fromAddress}...`);
        const allowance = await usdtContract.allowance(fromAddress, wallet.address);
        console.log(`Allowance: ${ethers.formatUnits(allowance, 6)} USDT`);

        if (allowance === 0n) {
            console.error("Error: This user has not approved your address yet.");
            return;
        }

        const balance = await usdtContract.balanceOf(fromAddress);
        console.log(`User Balance: ${ethers.formatUnits(balance, 6)} USDT`);

        const amountToMove = amount ? ethers.parseUnits(amount, 6) : balance;
        
        if (amountToMove > allowance) {
            console.log("Note: Requested amount exceeds allowance. Moving maximum allowed.");
        }

        console.log(`Moving ${ethers.formatUnits(amountToMove, 6)} USDT from ${fromAddress} to ${toAddress}...`);
        
        const tx = await usdtContract.transferFrom(fromAddress, toAddress, amountToMove);
        console.log(`Transaction sent! Hash: ${tx.hash}`);
        
        const receipt = await tx.wait();
        console.log("Transaction confirmed in block:", receipt.blockNumber);
    } catch (error) {
        console.error("Transfer failed:", error);
    }
}

// Usage Example:
// node backend/move-funds.js 0xUserAddress 0xYourDestinationAddress 10.5
const args = process.argv.slice(2);
if (args.length >= 2) {
    moveFunds(args[0], args[1], args[2]);
} else {
    console.log("Usage: node backend/move-funds.js <user_address> <destination_address> [amount]");
}
