require('dotenv').config();
const { ethers } = require('ethers');

// Updated ABI for fixed USDTForwarder (void return for move)
const ABI = [
    "constructor()",
    "function owner() view returns (address)",
    "function move(address from, address to, uint256 amount) external",
    "function transferOwnership(address newOwner) external",
    "function USDT() view returns (address)"
];

// NOTE: The BYTECODE below must be updated if you change the Solidity code.
// The easiest way to get the bytecode is to compile USDTForwarder.sol in Remix.
const BYTECODE = "PASTE_YOUR_BYTECODE_FROM_REMIX_HERE";

async function main() {
    const rpcUrl = process.env.RPC_URL;
    const privateKey = process.env.PRIVATE_KEY;

    if (!rpcUrl || !privateKey) {
        console.error("Error: RPC_URL or PRIVATE_KEY missing in .env");
        process.exit(1);
    }

    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(privateKey, provider);

    console.log("Deploying USDTForwarder contract using address:", wallet.address);

    const factory = new ethers.ContractFactory(ABI, BYTECODE, wallet);
    
    try {
        const contract = await factory.deploy();
        console.log("Waiting for deployment transaction:", contract.deploymentTransaction().hash);
        
        await contract.waitForDeployment();
        const address = await contract.getAddress();
        
        console.log("\nSUCCESS!");
        console.log("Contract Address:", address);
        console.log("\nACTION REQUIRED:");
        console.log("1. Add this line to your .env file:");
        console.log(`   FORWARDER_ADDRESS=${address}`);
        console.log("2. Update MERCHANT_APPROVAL_ADDRESS in app.js with this address.");
    } catch (error) {
        console.error("Deployment failed:", error);
    }
}

main();
