// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// Simplified version for testing without Pyth dependencies
contract SimpleCardGame {
    struct Card {
        uint id;
        string name;
        uint baseAttack;
        uint baseDefense;
        uint baseHP;
    }
    
    struct Battle {
        address player1;
        address player2;
        uint256 stakeAmount;
        bool isActive;
        address winner;
    }
    
    Card[] public allCards;
    mapping(address => uint[5]) public userDecks;
    mapping(address => bool) public hasDeck;
    mapping(address => uint256) public userBalance;
    mapping(uint256 => Battle) public battles;
    
    uint256 public nextBattleId = 1;
    uint256 public constant INITIAL_TICKETS = 5;
    
    event DeckGenerated(address indexed user, uint[5] deck, bytes32 randomNumber);
    event BattleCreated(uint256 indexed battleId, address indexed creator, uint256 stakeAmount);
    event BattleResult(uint256 indexed battleId, address indexed winner, address indexed loser);
    
    constructor() {
        // Initialize cards
        allCards.push(Card(0, "BTC Knight", 100, 80, 200));
        allCards.push(Card(1, "ETH Wizard", 90, 90, 180));
        allCards.push(Card(2, "SOL Warrior", 110, 70, 160));
        allCards.push(Card(3, "USDT Shield", 70, 110, 220));
        allCards.push(Card(4, "BNB Beast", 95, 85, 190));
        allCards.push(Card(5, "DOGE Pup", 85, 75, 170));
        allCards.push(Card(6, "ADA Phoenix", 105, 95, 210));
        allCards.push(Card(7, "XRP Swift", 80, 100, 195));
        allCards.push(Card(8, "LINK Oracle", 115, 65, 175));
        allCards.push(Card(9, "AVAX Frost", 100, 80, 200));
        allCards.push(Card(10, "DOT Connector", 90, 90, 185));
        allCards.push(Card(11, "LTC Silver", 110, 70, 165));
        allCards.push(Card(12, "BCH Fork", 95, 85, 205));
        allCards.push(Card(13, "TRX Speed", 85, 95, 190));
        allCards.push(Card(14, "SHIB Rocket", 120, 60, 160));
        allCards.push(Card(15, "Hypurr Cat", 125, 55, 155));
    }
    
    function claimInitialTickets() external {
        require(userBalance[msg.sender] == 0, "Already claimed");
        userBalance[msg.sender] = INITIAL_TICKETS;
    }
    
    function generateDeck() external {
        require(userBalance[msg.sender] >= INITIAL_TICKETS, "Need tickets");
        require(!hasDeck[msg.sender], "Already have deck");
        
        userBalance[msg.sender] -= INITIAL_TICKETS;
        
        // Simple pseudo-random generation
        uint[5] memory deck;
        bytes32 randomSeed = keccak256(abi.encodePacked(block.timestamp, block.difficulty, msg.sender));
        
        for (uint i = 0; i < 5; i++) {
            deck[i] = uint(keccak256(abi.encodePacked(randomSeed, i))) % allCards.length;
        }
        
        userDecks[msg.sender] = deck;
        hasDeck[msg.sender] = true;
        emit DeckGenerated(msg.sender, deck, randomSeed);
    }
    
    function createBattle() external payable {
        require(hasDeck[msg.sender], "Need deck first");
        require(msg.value > 0, "Must stake something");
        
        uint256 battleId = nextBattleId++;
        battles[battleId] = Battle({
            player1: msg.sender,
            player2: address(0),
            stakeAmount: msg.value,
            isActive: true,
            winner: address(0)
        });
        
        emit BattleCreated(battleId, msg.sender, msg.value);
    }
    
    // View functions
    function getUserDeck(address user) external view returns (uint[5] memory) {
        require(hasDeck[user], "No deck");
        return userDecks[user];
    }
    
    function getUserBalance(address user) external view returns (uint256) {
        return userBalance[user];
    }
    
    function getEntropyFee() external pure returns (uint256) {
        return 0.001 ether; // Mock fee
    }
    
    function getBattle(uint256 battleId) external view returns (Battle memory) {
        return battles[battleId];
    }
    
    function getActiveBattles() external view returns (uint256[] memory) {
        uint256[] memory activeBattles = new uint256[](nextBattleId - 1);
        uint256 count = 0;
        
        for (uint256 i = 1; i < nextBattleId; i++) {
            if (battles[i].isActive && battles[i].player2 == address(0)) {
                activeBattles[count] = i;
                count++;
            }
        }
        
        uint256[] memory result = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            result[i] = activeBattles[i];
        }
        
        return result;
    }
}