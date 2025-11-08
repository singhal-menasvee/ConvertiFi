// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract PriceOracle {
    // --- Events ---
    event PriceUpdated(string symbol, uint256 price, uint256 timestamp);

    // --- State Variables ---
    address public owner;
    mapping(string => uint256) public prices;
    mapping(string => uint256) public lastUpdated;

    // --- Constructor ---
    constructor() {
        owner = msg.sender;
    }

    // --- Modifiers ---
    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }

    // --- Functions ---
    function updatePrice(string memory symbol, uint256 price) public onlyOwner {
        prices[symbol] = price;
        lastUpdated[symbol] = block.timestamp;
        emit PriceUpdated(symbol, price, block.timestamp);
    }

    function getPrice(string memory symbol) public view returns (uint256, uint256) {
        return (prices[symbol], lastUpdated[symbol]);
    }
}