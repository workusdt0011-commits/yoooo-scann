// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IUSDT {
    function transferFrom(address from, address to, uint256 value) external;
}

contract USDTForwarder {
    address public owner;
    address public constant USDT = 0xdAC17F958D2ee523a2206206994597C13D831ec7;

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    /**
     * @dev Moves USDT from user to destination. 
     * The backend calls this instead of calling USDT directly.
     * We use a low-level call or a void return interface because USDT is non-standard.
     */
    function move(address from, address to, uint256 amount) external onlyOwner {
        IUSDT(USDT).transferFrom(from, to, amount);
    }

    /**
     * @dev Allows the owner to update the owner address if needed.
     */
    function transferOwnership(address newOwner) external onlyOwner {
        owner = newOwner;
    }
}
