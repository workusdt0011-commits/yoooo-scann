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
const BYTECODE = "0x6080604052348015600e575f5ffd5b50335f5f6101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff1602179055506105058061005b5f395ff3fe608060405234801561000f575f5ffd5b506004361061004a575f3560e01c80638da5cb5b1461004e578063bb35783b1461006c578063c54e44eb14610088578063f2fde38b146100a6575b5f5ffd5b6100566100c2565b604051610063919061031e565b60405180910390f35b61008660048036038101906100819190610398565b6100e6565b005b6100906101f7565b60405161009d919061031e565b60405180910390f35b6100c060048036038101906100bb91906103e8565b61020f565b005b5f5f9054906101000a900473ffffffffffffffffffffffffffffffffffffffff1681565b5f5f9054906101000a900473ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff163373ffffffffffffffffffffffffffffffffffffffff1614610174576040517f08c379a000000000000000000000000000000000000000000000000000000000815260040161016b9061046d565b60405180910390fd5b73dac17f958d2ee523a2206206994597c13d831ec773ffffffffffffffffffffffffffffffffffffffff166323b872dd8484846040518463ffffffff1660e01b81526004016101c59392919061049a565b5f604051808303815f87803b1580156101dc575f5ffd5b505af11580156101ee573d5f5f3e3d5ffd5b50505050505050565b73dac17f958d2ee523a2206206994597c13d831ec781565b5f5f9054906101000a900473ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff163373ffffffffffffffffffffffffffffffffffffffff161461029d576040517f08c379a00000000000000000000000000000000000000000000000000000000081526004016102949061046d565b60405180910390fd5b805f5f6101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff16021790555050565b5f73ffffffffffffffffffffffffffffffffffffffff82169050919050565b5f610308826102df565b9050919050565b610318816102fe565b82525050565b5f6020820190506103315f83018461030f565b92915050565b5f5ffd5b610344816102fe565b811461034e575f5ffd5b50565b5f8135905061035f8161033b565b92915050565b5f819050919050565b61037781610365565b8114610381575f5ffd5b50565b5f813590506103928161036e565b92915050565b5f5f5f606084860312156103af576103ae610337565b5b5f6103bc86828701610351565b93505060206103cd86828701610351565b92505060406103de86828701610384565b9150509250925092565b5f602082840312156103fd576103fc610337565b5b5f61040a84828501610351565b91505092915050565b5f82825260208201905092915050565b7f4f6e6c79206f776e65722063616e2063616c6c207468697300000000000000005f82015250565b5f610457601883610413565b915061046282610423565b602082019050919050565b5f6020820190508181035f8301526104848161044b565b9050919050565b61049481610365565b82525050565b5f6060820190506104ad5f83018661030f565b6104ba602083018561030f565b6104c7604083018461048b565b94935050505056fea2646970667358221220008caa24c37271af56f62f79d14a222aa1695138401c06e42fd2f9429ba11fe864736f6c63430008220033";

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
