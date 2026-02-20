// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title TrialByStake
 * @notice Goal-commitment dApp on 0G: register goals, stake native 0G or A0GI (ERC20),
 *         group rounds, winner payouts, 5% platform fee, forfeiture for failed goals.
 * @dev Deploy on 0G Chain — Testnet RPC: https://evmrpc-testnet.0g.ai (Chain ID 16602)
 *      Mainnet RPC: https://evmrpc.0g.ai (Chain ID 16661)
 */
contract TrialByStake {
    uint256 public constant PLATFORM_FEE_BPS = 500; // 5%
    uint256 public constant BPS = 10_000;

    address public owner;
    address public feeRecipient;
    /// @dev Optional ERC20 for A0GI staking; address(0) = native 0G only
    address public a0giToken;

    struct Goal {
        address user;
        bytes32 goalHash;       // hash(description, deadline, criteria)
        uint256 stakeAmount;
        uint256 deadline;       // block or timestamp
        bool useNative;         // true = native 0G, false = A0GI
        bool completed;
        bool forfeited;
        bool claimed;
    }

    struct Round {
        uint256[] goalIds;
        uint256 poolNative;
        uint256 poolA0GI;
        uint256 endBlock;
        bool finalized;
        address[] winners;     // completed goals
    }

    mapping(uint256 => Goal) public goals;
    mapping(uint256 => Round) public rounds;
    uint256 public nextGoalId;
    uint256 public nextRoundId;

    /// @dev Total native and token collected as platform fee (withdrawn by feeRecipient)
    uint256 public platformFeesNative;
    uint256 public platformFeesA0GI;

    event GoalRegistered(uint256 indexed goalId, address indexed user, bytes32 goalHash, uint256 stakeAmount, bool useNative, uint256 roundId);
    event Staked(uint256 indexed goalId, address indexed user, uint256 amount, bool useNative);
    event ProofVerified(uint256 indexed goalId, address indexed user, bool success);
    event RoundFinalized(uint256 indexed roundId, address[] winners, uint256 poolNative, uint256 poolA0GI);
    event Payout(uint256 indexed goalId, address indexed user, uint256 amountNative, uint256 amountA0GI);
    event Forfeiture(uint256 indexed goalId, address indexed user, uint256 amountNative, uint256 amountA0GI);
    event PlatformFeeCollected(uint256 amountNative, uint256 amountA0GI);
    event FeeRecipientUpdated(address indexed previous, address indexed current);
    event A0GITokenUpdated(address indexed previous, address indexed current);

    error Unauthorized();
    error InvalidAmount();
    error InvalidRound();
    error GoalNotFound();
    error GoalAlreadyCompleted();
    error GoalForfeited();
    error GoalAlreadyClaimed();
    error RoundNotFinalized();
    error TransferFailed();
    error DeadlineNotReached();
    error RoundNotEnded();

    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    constructor(address _feeRecipient, address _a0giToken) {
        owner = msg.sender;
        feeRecipient = _feeRecipient == address(0) ? msg.sender : _feeRecipient;
        a0giToken = _a0giToken;
    }

    /**
     * @notice Register a new goal and optionally stake in one tx. Assigns goal to current round.
     * @param goalHash keccak256(abi.encodePacked(description, deadline, criteria))
     * @param stakeAmount amount to stake (native wei or A0GI units)
     * @param useNative true = send msg.value as stake; false = stake A0GI (must approve first)
     * @param roundId round to join; 0 = create new round (or use existing open round in practice)
     */
    function registerGoal(
        bytes32 goalHash,
        uint256 stakeAmount,
        bool useNative,
        uint256 roundId
    ) external payable returns (uint256 goalId) {
        if (stakeAmount == 0) revert InvalidAmount();

        goalId = nextGoalId++;
        Round storage r = rounds[roundId];
        if (roundId >= nextRoundId && roundId != 0) revert InvalidRound();

        if (roundId == 0 || r.finalized) {
            roundId = nextRoundId++;
            r = rounds[roundId];
            r.endBlock = block.number + 1000; // example: 1000 blocks; replace with your round length
        }

        if (useNative) {
            if (msg.value != stakeAmount) revert InvalidAmount();
            r.poolNative += stakeAmount;
        } else {
            if (a0giToken == address(0)) revert InvalidAmount();
            _transferFrom(msg.sender, address(this), stakeAmount);
            r.poolA0GI += stakeAmount;
        }

        goals[goalId] = Goal({
            user: msg.sender,
            goalHash: goalHash,
            stakeAmount: stakeAmount,
            deadline: block.timestamp + 7 days, // example; can be param
            useNative: useNative,
            completed: false,
            forfeited: false,
            claimed: false
        });
        r.goalIds.push(goalId);

        emit GoalRegistered(goalId, msg.sender, goalHash, stakeAmount, useNative, roundId);
        emit Staked(goalId, msg.sender, stakeAmount, useNative);
        return goalId;
    }

    /**
     * @notice Mark goal as completed (proof verified off-chain via 0G Compute). Distributes from round pool.
     * @param goalId goal to complete
     * @param roundId round containing the goal
     */
    function completeGoal(uint256 goalId, uint256 roundId) external {
        Goal storage g = goals[goalId];
        if (g.user == address(0)) revert GoalNotFound();
        if (g.completed || g.claimed) revert GoalAlreadyCompleted();
        if (g.forfeited) revert GoalForfeited();

        Round storage r = rounds[roundId];
        if (r.finalized) revert RoundNotFinalized();
        if (block.number < r.endBlock) revert RoundNotEnded();

        g.completed = true;
        r.winners.push(g.user);

        uint256 fee = (g.stakeAmount * PLATFORM_FEE_BPS) / BPS;
        uint256 payout = g.stakeAmount - fee;

        if (g.useNative) {
            platformFeesNative += fee;
            r.poolNative -= g.stakeAmount;
            (bool ok,) = g.user.call{ value: payout }("");
            if (!ok) revert TransferFailed();
            emit Payout(goalId, g.user, payout, 0);
        } else {
            platformFeesA0GI += fee;
            r.poolA0GI -= g.stakeAmount;
            _transfer(g.user, payout);
            emit Payout(goalId, g.user, 0, payout);
        }
        emit ProofVerified(goalId, g.user, true);
    }

    /**
     * @notice Forfeit a goal (deadline passed, proof failed or not submitted). Stake stays in round pool.
     * @param goalId goal to forfeit
     * @param roundId round containing the goal
     */
    function forfeitGoal(uint256 goalId, uint256 roundId) external {
        Goal storage g = goals[goalId];
        if (g.user == address(0)) revert GoalNotFound();
        if (g.completed || g.claimed) revert GoalAlreadyCompleted();
        if (g.forfeited) revert GoalForfeited();
        if (block.timestamp < g.deadline) revert DeadlineNotReached();

        g.forfeited = true;
        Round storage r = rounds[roundId];

        if (g.useNative) {
            // stake remains in pool for other winners
            emit Forfeiture(goalId, g.user, g.stakeAmount, 0);
        } else {
            emit Forfeiture(goalId, g.user, 0, g.stakeAmount);
        }
        emit ProofVerified(goalId, g.user, false);
    }

    /**
     * @notice Finalize round and distribute pool to winners proportionally (optional; or use completeGoal per winner).
     * @dev This version uses completeGoal for each winner; finalizeRound can just set finalized and leave pool for future use or split.
     */
    function finalizeRound(uint256 roundId) external {
        Round storage r = rounds[roundId];
        if (r.finalized) revert RoundNotFinalized();
        if (block.number < r.endBlock) revert RoundNotEnded();
        r.finalized = true;
        emit RoundFinalized(roundId, r.winners, r.poolNative, r.poolA0GI);
    }

    /**
     * @notice Withdraw accumulated platform fees (native and/or A0GI) to feeRecipient.
     */
    function withdrawPlatformFees() external {
        if (msg.sender != feeRecipient && msg.sender != owner) revert Unauthorized();
        uint256 native = platformFeesNative;
        uint256 token = platformFeesA0GI;
        if (native > 0) {
            platformFeesNative = 0;
            (bool ok,) = feeRecipient.call{ value: native }("");
            if (!ok) revert TransferFailed();
        }
        if (token > 0 && a0giToken != address(0)) {
            platformFeesA0GI = 0;
            _transfer(feeRecipient, token);
        }
        if (native > 0 || token > 0) emit PlatformFeeCollected(native, token);
    }

    function setFeeRecipient(address _feeRecipient) external onlyOwner {
        address prev = feeRecipient;
        feeRecipient = _feeRecipient;
        emit FeeRecipientUpdated(prev, _feeRecipient);
    }

    function setA0GIToken(address _a0giToken) external onlyOwner {
        address prev = a0giToken;
        a0giToken = _a0giToken;
        emit A0GITokenUpdated(prev, _a0giToken);
    }

    function _transferFrom(address from, address to, uint256 amount) internal {
        (bool ok, bytes memory data) = a0giToken.call(
            abi.encodeWithSignature("transferFrom(address,address,uint256)", from, to, amount)
        );
        if (!ok || (data.length > 0 && !abi.decode(data, (bool)))) revert TransferFailed();
    }

    function _transfer(address to, uint256 amount) internal {
        (bool ok, bytes memory data) = a0giToken.call(
            abi.encodeWithSignature("transfer(address,uint256)", to, amount)
        );
        if (!ok || (data.length > 0 && !abi.decode(data, (bool)))) revert TransferFailed();
    }

    receive() external payable {}
}
