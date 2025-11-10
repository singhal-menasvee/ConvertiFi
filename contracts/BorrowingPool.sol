// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "./LendingPool.sol";
import "./PriceOracle.sol";

contract BorrowingPool {
    address public owner;
    LendingPool public lendingPool;
    PriceOracle public priceOracle;

    uint256 public constant COLLATERAL_RATIO = 70; // 70% max borrow limit

    mapping(address => mapping(string => uint256)) public borrowedAmounts;
    mapping(string => IERC20) public tokens;

    event TokenAdded(string symbol, address tokenAddress);
    event Borrowed(address indexed user, string symbol, uint256 amount);
    event Repaid(address indexed user, string symbol, uint256 amount);

    constructor(address _lendingPool, address _priceOracle) {
        owner = msg.sender;
        lendingPool = LendingPool(_lendingPool);
        priceOracle = PriceOracle(_priceOracle);
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }

    // Add token support for borrowing
    function addToken(string memory symbol, address tokenAddress) external onlyOwner {
        tokens[symbol] = IERC20(tokenAddress);
        emit TokenAdded(symbol, tokenAddress);
    }

    // Borrow tokens based on your collateral value
    function borrow(string memory symbol, uint256 amount) external {
        require(address(tokens[symbol]) != address(0), "Token not supported");

        uint256 collateralUSD = getUserCollateralValue(msg.sender);
        uint256 borrowedUSD = getUserBorrowedValue(msg.sender);

        (uint256 price, ) = priceOracle.getPrice(symbol);
        uint256 newBorrowValueUSD = (amount * price) / 1e8;

        require(
            borrowedUSD + newBorrowValueUSD <= (collateralUSD * COLLATERAL_RATIO) / 100,
            "Exceeds borrow limit"
        );

        borrowedAmounts[msg.sender][symbol] += amount;
        tokens[symbol].transfer(msg.sender, amount);

        emit Borrowed(msg.sender, symbol, amount);
    }

    // Repay borrowed tokens
    function repay(string memory symbol, uint256 amount) external {
        require(borrowedAmounts[msg.sender][symbol] >= amount, "Nothing to repay");

        tokens[symbol].transferFrom(msg.sender, address(this), amount);
        borrowedAmounts[msg.sender][symbol] -= amount;

        emit Repaid(msg.sender, symbol, amount);
    }

    // Calculate total collateral value (in USD) for a user
    function getUserCollateralValue(address user) public view returns (uint256 totalValueUSD) {
        string[5] memory supported = ["BTC", "ETH", "BNB", "USDT", "SUI"];

        for (uint256 i = 0; i < supported.length; i++) {
            string memory sym = supported[i];
            uint256 amount = lendingPool.getDepositBalance(user, sym);
            if (amount > 0) {
                (uint256 price, ) = priceOracle.getPrice(sym);
                totalValueUSD += (amount * price) / 1e8;
            }
        }
    }

    // Calculate total borrowed value (in USD)
    function getUserBorrowedValue(address user) public view returns (uint256 totalValueUSD) {
        string[5] memory supported = ["BTC", "ETH", "BNB", "USDT", "SUI"];

        for (uint256 i = 0; i < supported.length; i++) {
            string memory sym = supported[i];
            uint256 amount = borrowedAmounts[user][sym];
            if (amount > 0) {
                (uint256 price, ) = priceOracle.getPrice(sym);
                totalValueUSD += (amount * price) / 1e8;
            }
        }
    }
}
