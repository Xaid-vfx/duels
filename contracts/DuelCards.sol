// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@pythnetwork/pyth-sdk-solidity/IPyth.sol";
import "@pythnetwork/pyth-sdk-solidity/PythStructs.sol";
import "@pythnetwork/entropy-sdk-solidity/IEntropyConsumer.sol";
import "@pythnetwork/entropy-sdk-solidity/IEntropyV2.sol";

contract DuelCards is IEntropyConsumer {
    IPyth public pyth;
    IEntropyV2 public entropy;
    
    struct Card {
        uint id;
        string name;
        uint baseAttack;
        uint baseDefense;
        uint baseHP;
        bytes32 pythFeedId;
    }
    
    struct Battle {
        address player1;
        address player2;
        uint256 stakeAmount;
        bool isActive;
        bool player1Ready;
        bool player2Ready;
        address winner;
        uint64 entropyRequestId;
    }
    
    Card[] public allCards;
    mapping(address => uint[5]) public userDecks;
    mapping(address => bool) public hasDeck;
    mapping(address => uint256) public userBalance;
    mapping(uint64 => address) private deckRequestToUser;
    mapping(uint64 => uint256) private battleRequestToBattle;
    mapping(uint256 => Battle) public battles;
    
    uint256 public nextBattleId = 1;
    uint256 public constant INITIAL_TICKETS = 5;
    
    event DeckGenerated(address indexed user, uint[5] deck, bytes32 randomNumber);
    event BattleCreated(uint256 indexed battleId, address indexed creator, uint256 stakeAmount);
    event BattleJoined(uint256 indexed battleId, address indexed joiner);
    event BattleResult(uint256 indexed battleId, address indexed winner, address indexed loser);
    event TicketsUsed(address indexed user, uint256 amount);
    
    constructor(address _pythAddress, address _entropyAddress) {
        pyth = IPyth(_pythAddress);
        entropy = IEntropyV2(_entropyAddress);
        
        // Initialize crypto cards with Pyth price feed IDs
        allCards.push(Card(0, "BTC Knight", 100, 80, 200, 0xe62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43));
        allCards.push(Card(1, "ETH Wizard", 90, 90, 180, 0xff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace));
        allCards.push(Card(2, "SOL Warrior", 110, 70, 160, 0xef0d8b6fda2ceba41da15d4095d1da392a0d2f8ed0c6c7bc0f4cfac8c280b56d));
        allCards.push(Card(3, "USDT Shield", 70, 110, 220, 0x2b89b9dc8fdf9f34709a5b106b472f0f39bb6ca9ce04b0fd7f951e18babcd5dd));
        allCards.push(Card(4, "BNB Beast", 95, 85, 190, 0x2f95862b045670cd22bee3114c39763be169b185b3d5240de93bd4d97cf94993));
        allCards.push(Card(5, "DOGE Pup", 85, 75, 170, 0xdcef50dd0a4cd2dcc17e45df1676dcb336a11a61c69dfff93a5c3c426e19ed5d));
        allCards.push(Card(6, "ADA Phoenix", 105, 95, 210, 0x2a01deaec9e51a579277b34b122399984d0bbf57e2458a7e42fecd2829867a0d));
        allCards.push(Card(7, "XRP Swift", 80, 100, 195, 0xec5d399846a9209f3fe5881d70aae9268c94339ff9817e8d18ff19fa05eea1c8));
        allCards.push(Card(8, "LINK Oracle", 115, 65, 175, 0x8ac0c70fff57e9aefdf5edf44b51d62c2d433653cbb2cf5cc06bb115af04d221));
        allCards.push(Card(9, "AVAX Frost", 100, 80, 200, 0x93da3352f9f1d105fdfe4971cfa80e9dd777bfc5d0f683ebb6e1294b92137bb7));
        allCards.push(Card(10, "DOT Connector", 90, 90, 185, 0xca3eed9b267293f6595901c734c7525ce8ef49adafe8284606ceb307afa2ca5b));
        allCards.push(Card(11, "LTC Silver", 110, 70, 165, 0x6e3f3fa8253588df9326580180233eb791e03b443a3ba7a1d892e73874e19a54));
        allCards.push(Card(12, "BCH Fork", 95, 85, 205, 0x3dd2b63686a450ec7290df3a1e0b583c0481f651351edfa7636f39aed55cf8a3));
        allCards.push(Card(13, "TRX Speed", 85, 95, 190, 0x67be68291ed263944c8b95efb3cad1ae82b04a1fb3cb2f849b8c3ebcb2da9705));
        allCards.push(Card(14, "SHIB Rocket", 120, 60, 160, 0x3a6fa6660cee6875230246421e715cf567aa47354dc687cd0c571af5cf34fcae));
        allCards.push(Card(15, "Hypurr Cat", 125, 55, 155, 0x3a6fa6660cee6875230246421e715cf567aa47354dc687cd0c571af5cf34fcae));
    }
    
    // Give initial tickets to new users
    function claimInitialTickets() external {
        require(userBalance[msg.sender] == 0, "Already claimed");
        userBalance[msg.sender] = INITIAL_TICKETS;
    }
    
    // Generate random deck using Pyth Entropy
    function generateDeck() external payable {
        require(userBalance[msg.sender] >= INITIAL_TICKETS || hasDeck[msg.sender], "Need tickets or already have deck");
        
        uint256 fee = entropy.getFeeV2();
        require(msg.value >= fee, "Insufficient fee for entropy");
        
        if (!hasDeck[msg.sender]) {
            userBalance[msg.sender] -= INITIAL_TICKETS;
            emit TicketsUsed(msg.sender, INITIAL_TICKETS);
        }
        
        uint64 sequenceNumber = entropy.requestV2{value: fee}();
        deckRequestToUser[sequenceNumber] = msg.sender;
    }
    
    // Create a new battle
    function createBattle() external payable {
        require(hasDeck[msg.sender], "Need deck first");
        require(msg.value > 0, "Must stake something");
        
        uint256 battleId = nextBattleId++;
        battles[battleId] = Battle({
            player1: msg.sender,
            player2: address(0),
            stakeAmount: msg.value,
            isActive: true,
            player1Ready: true,
            player2Ready: false,
            winner: address(0),
            entropyRequestId: 0
        });
        
        emit BattleCreated(battleId, msg.sender, msg.value);
    }
    
    // Join an existing battle
    function joinBattle(uint256 battleId) external payable {
        require(hasDeck[msg.sender], "Need deck first");
        Battle storage battle = battles[battleId];
        require(battle.isActive, "Battle not active");
        require(battle.player2 == address(0), "Battle full");
        require(msg.value >= battle.stakeAmount, "Insufficient stake");
        require(msg.sender != battle.player1, "Cannot battle yourself");
        
        battle.player2 = msg.sender;
        battle.player2Ready = true;
        
        // Refund excess
        if (msg.value > battle.stakeAmount) {
            payable(msg.sender).transfer(msg.value - battle.stakeAmount);
        }
        
        emit BattleJoined(battleId, msg.sender);
        
        // Request entropy for battle resolution
        uint256 fee = entropy.getFeeV2();
        uint64 sequenceNumber = entropy.requestV2{value: fee}();
        battle.entropyRequestId = sequenceNumber;
        battleRequestToBattle[sequenceNumber] = battleId;
    }
    
    // Entropy callback for deck generation and battle resolution
    function entropyCallback(
        uint64 sequenceNumber,
        address /* provider */,
        bytes32 randomNumber
    ) internal override {
        // Check if it's for deck generation
        address deckUser = deckRequestToUser[sequenceNumber];
        if (deckUser != address(0)) {
            uint[5] memory deck;
            for (uint i = 0; i < 5; i++) {
                deck[i] = uint(keccak256(abi.encodePacked(randomNumber, i))) % allCards.length;
            }
            userDecks[deckUser] = deck;
            hasDeck[deckUser] = true;
            emit DeckGenerated(deckUser, deck, randomNumber);
            delete deckRequestToUser[sequenceNumber];
            return;
        }
        
        // Check if it's for battle resolution
        uint256 battleId = battleRequestToBattle[sequenceNumber];
        if (battleId != 0) {
            Battle storage battle = battles[battleId];
            require(battle.isActive, "Battle not active");
            
            // Simple battle resolution using entropy
            uint256 randomResult = uint256(randomNumber) % 100;
            
            // Get price-based boosts for both players
            uint256 player1Power = calculateTotalPower(battle.player1);
            uint256 player2Power = calculateTotalPower(battle.player2);
            
            // Determine winner with some randomness
            bool player1Wins = (randomResult < 50 && player1Power >= player2Power) || 
                              (randomResult >= 50 && player1Power > player2Power * 90 / 100);
            
            address winner = player1Wins ? battle.player1 : battle.player2;
            address loser = player1Wins ? battle.player2 : battle.player1;
            
            battle.winner = winner;
            battle.isActive = false;
            
            // Transfer winnings
            uint256 totalPrize = battle.stakeAmount * 2;
            payable(winner).transfer(totalPrize);
            
            emit BattleResult(battleId, winner, loser);
            delete battleRequestToBattle[sequenceNumber];
        }
    }
    
    function calculateTotalPower(address player) internal view returns (uint256) {
        if (!hasDeck[player]) return 0;
        
        uint[5] memory deck = userDecks[player];
        uint256 totalPower = 0;
        
        for (uint i = 0; i < 5; i++) {
            Card memory card = allCards[deck[i]];
            
            // Try to get price boost (simplified for MVP)
            try pyth.getPriceUnsafe(card.pythFeedId) returns (PythStructs.Price memory price) {
                if (price.price > 0) {
                    // Simple price-based boost (can be enhanced)
                    uint256 boost = uint256(uint64(price.price)) % 50; // 0-49% boost
                    totalPower += card.baseAttack + card.baseDefense + card.baseHP + boost;
                } else {
                    totalPower += card.baseAttack + card.baseDefense + card.baseHP;
                }
            } catch {
                totalPower += card.baseAttack + card.baseDefense + card.baseHP;
            }
        }
        
        return totalPower;
    }
    
    function getEntropy() internal view override returns (address) {
        return address(entropy);
    }
    
    // View functions
    function getUserDeck(address user) external view returns (uint[5] memory) {
        require(hasDeck[user], "No deck");
        return userDecks[user];
    }
    
    function getUserBalance(address user) external view returns (uint256) {
        return userBalance[user];
    }
    
    function getEntropyFee() external view returns (uint256) {
        return entropy.getFeeV2();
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
        
        // Resize array to actual count
        uint256[] memory result = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            result[i] = activeBattles[i];
        }
        
        return result;
    }
}