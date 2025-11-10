// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract LendingPool {
    address public owner;

    struct UserDeposits {
        mapping(string => uint256) balances;
    }

    mapping(address => UserDeposits) private userDeposits;
    mapping(string => IERC20) public tokens;

    event TokenAdded(string symbol, address tokenAddress);
    event Deposited(address indexed user, string symbol, uint256 amount);
    event Withdrawn(address indexed user, string symbol, uint256 amount);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }

    // Add a new token to the lending pool
    function addToken(string memory symbol, address tokenAddress) external onlyOwner {
        tokens[symbol] = IERC20(tokenAddress);
        emit TokenAdded(symbol, tokenAddress);
    }

    // Deposit tokens into the pool
    function deposit(string memory symbol, uint256 amount) external {
        require(address(tokens[symbol]) != address(0), "Token not supported");

        tokens[symbol].transferFrom(msg.sender, address(this), amount);
        userDeposits[msg.sender].balances[symbol] += amount;

        emit Deposited(msg.sender, symbol, amount);
    }

    // Withdraw deposited tokens
    function withdraw(string memory symbol, uint256 amount) external {
        require(userDeposits[msg.sender].balances[symbol] >= amount, "Insufficient balance");

        userDeposits[msg.sender].balances[symbol] -= amount;
        tokens[symbol].transfer(msg.sender, amount);

        emit Withdrawn(msg.sender, symbol, amount);
    }

    // Get user deposit balance for a token
    function getDepositBalance(address user, string memory symbol) public view returns (uint256) {
        return userDeposits[user].balances[symbol];
    }
}
