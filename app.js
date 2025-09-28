// Contract configuration - MOCK MODE for testing
const MOCK_MODE = true; // Set to false when contract is deployed
const CONTRACT_ADDRESS = "0x7222F6872ae99662A0b6fAC469143493711a3B2f"; // Update with deployed contract
const CONTRACT_ABI = [
    "function claimInitialTickets() external",
    "function generateDeck() external payable",
    "function createBattle() external payable",
    "function joinBattle(uint256 battleId) external payable",
    "function getUserDeck(address user) external view returns (uint[5] memory)",
    "function getUserBalance(address user) external view returns (uint256)",
    "function hasDeck(address user) external view returns (bool)",
    "function getEntropyFee() external view returns (uint256)",
    "function getBattle(uint256 battleId) external view returns (tuple(address player1, address player2, uint256 stakeAmount, bool isActive, bool player1Ready, bool player2Ready, address winner, uint64 entropyRequestId))",
    "function getActiveBattles() external view returns (uint256[] memory)",
    "function calculateTotalPower(address player) external view returns (uint256)",
    "event DeckGenerated(address indexed user, uint[5] deck, bytes32 randomNumber)",
    "event BattleCreated(uint256 indexed battleId, address indexed creator, uint256 stakeAmount)",
    "event BattleJoined(uint256 indexed battleId, address indexed joiner)",
    "event BattleResult(uint256 indexed battleId, address indexed winner, address indexed loser)",
    "event TicketsUsed(address indexed user, uint256 amount)"
];

// Card data mapped to exact images from cards.png design
const CARD_DATA = [
    { id: 0, name: "Lil Aeon", attack: 70, defense: 80, hp: 60, image: "ltc.png", symbol: "⚡", color: "#FFD700", feedId: "0x6e3f3fa8253588df9326580180233eb791e03b443a3ba7a1d892e73874e19a54" },
    { id: 1, name: "Vitalik", attack: 90, defense: 90, hp: 90, image: "eth.png", symbol: "💎", color: "#627EEA", feedId: "0xff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace" },
    { id: 2, name: "Zen", attack: 90, defense: 70, hp: 30, image: "sol.png", symbol: "🌊", color: "#2F4F4F", feedId: "0xef0d8b6fda2ceba41da15d4095d1da392a0d2f8ed0c6c7bc0f4cfac8c280b56d" },
    { id: 3, name: "Drolygon", attack: 95, defense: 110, hp: 50, image: "ada.png", symbol: "🔮", color: "#8B008B", feedId: "0x2a01deaec9e51a579277b34b122399984d0bbf57e2458a7e42fecd2829867a0d" },
    { id: 4, name: "Sato Nako", attack: 90, defense: 85, hp: 30, image: "btc.png", symbol: "₿", color: "#F7931A", feedId: "0xe62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43" },
    { id: 5, name: "DOGE Pup", attack: 85, defense: 75, hp: 170, image: "doge.png", symbol: "🐕", color: "#C2A633", feedId: "0xdcef50dd0a4cd2dcc17e45df1676dcb336a11a61c69dfff93a5c3c426e19ed5d" },
    { id: 6, name: "ADA Phoenix", attack: 105, defense: 95, hp: 210, image: "avax.png", symbol: "🔥", color: "#0033AD", feedId: "0x93da3352f9f1d105fdfe4971cfa80e9dd777bfc5d0f683ebb6e1294b92137bb7" },
    { id: 7, name: "XRP Swift", attack: 80, defense: 100, hp: 195, image: "xrp.png", symbol: "⚡", color: "#23292F", feedId: "0xec5d399846a9209f3fe5881d70aae9268c94339ff9817e8d18ff19fa05eea1c8" },
    { id: 8, name: "LINK Oracle", attack: 115, defense: 65, hp: 175, image: "link.png", symbol: "🔗", color: "#375BD2", feedId: "0x8ac0c70fff57e9aefdf5edf44b51d62c2d433653cbb2cf5cc06bb115af04d221" },
    { id: 9, name: "AVAX Frost", attack: 100, defense: 80, hp: 200, image: "usdt.png", symbol: "❄️", color: "#E84142", feedId: "0x2b89b9dc8fdf9f34709a5b106b472f0f39bb6ca9ce04b0fd7f951e18babcd5dd" },
    { id: 10, name: "DOT Connector", attack: 90, defense: 90, hp: 185, image: "dot.png", symbol: "🔴", color: "#E6007A", feedId: "0xca3eed9b267293f6595901c734c7525ce8ef49adafe8284606ceb307afa2ca5b" },
    { id: 11, name: "LTC Silver", attack: 110, defense: 70, hp: 165, image: "bnb.png", symbol: "Ł", color: "#BFBBBB", feedId: "0x2f95862b045670cd22bee3114c39763be169b185b3d5240de93bd4d97cf94993" },
    { id: 12, name: "BCH Fork", attack: 95, defense: 85, hp: 205, image: "bch.png", symbol: "🍴", color: "#8DC351", feedId: "0x3dd2b63686a450ec7290df3a1e0b583c0481f651351edfa7636f39aed55cf8a3" },
    { id: 13, name: "TRX Speed", attack: 85, defense: 95, hp: 190, image: "trx.png", symbol: "⚡", color: "#FF060A", feedId: "0x67be68291ed263944c8b95efb3cad1ae82b04a1fb3cb2f849b8c3ebcb2da9705" },
    { id: 14, name: "SHIB Rocket", attack: 120, defense: 60, hp: 160, image: "shib.png", symbol: "🚀", color: "#FFA409", feedId: "0x3a6fa6660cee6875230246421e715cf567aa47354dc687cd0c571af5cf34fcae" },
    { id: 15, name: "Hypurr Cat", attack: 125, defense: 55, hp: 155, image: "hypurr.png", symbol: "🐱", color: "#2D5A87", feedId: "0x3a6fa6660cee6875230246421e715cf567aa47354dc687cd0c571af5cf34fcae" }
];

// Global variables
let provider, signer, contract, userAddress;
let userDeck = [];
let currentScreen = 'home';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    showScreen('home');
});

function setupEventListeners() {
    // Navigation
    document.getElementById('myDeckTab').addEventListener('click', () => {
        setActiveTab('deck');
        showScreen('deck');
    });
    
    document.getElementById('battleTab').addEventListener('click', () => {
        setActiveTab('battle');
        showScreen('battle');
    });
    
    // Wallet connection
    document.getElementById('connectWallet').addEventListener('click', connectWallet);
    document.getElementById('startBtn').addEventListener('click', connectWallet);
    
    // Pack and deck actions
    document.getElementById('editDeck').addEventListener('click', openUnlockPack);
    document.getElementById('continueBtn').addEventListener('click', closeUnlockPack);
    
    // Battle actions
    document.getElementById('createBattleBtn').addEventListener('click', createBattle);
    document.getElementById('joinBattleBtn').addEventListener('click', joinBattle);
    document.getElementById('quickBattleBtn').addEventListener('click', quickBattle);
    document.getElementById('closeBattle').addEventListener('click', closeBattleArena);
}

function setActiveTab(tab) {
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    if (tab === 'deck') {
        document.getElementById('myDeckTab').classList.add('active');
    } else if (tab === 'battle') {
        document.getElementById('battleTab').classList.add('active');
    }
}

function showScreen(screen) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screen + 'Screen').classList.add('active');
    currentScreen = screen;
}

async function connectWallet() {
    try {
        showLoading('Connecting wallet...');
        
        if (typeof window.ethereum === 'undefined') {
            throw new Error('Please install MetaMask!');
        }

        provider = new ethers.BrowserProvider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        signer = await provider.getSigner();
        userAddress = await signer.getAddress();
        contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

        // Update UI
        document.getElementById('connectWallet').style.display = 'none';
        document.getElementById('startBtn').textContent = 'Generate Deck';
        document.getElementById('startBtn').onclick = generateDeck;
        
        // Show user stats
        document.getElementById('userStatsSection').style.display = 'flex';
        document.getElementById('walletAddress').textContent = `${userAddress.slice(0, 6)}...${userAddress.slice(-4)}`;
        
        // Load user data
        await loadUserData();
        
        // Switch to deck tab if connected
        setActiveTab('deck');
        showScreen('deck');
        
        hideLoading();
    } catch (error) {
        console.error('Connection error:', error);
        showStatus(`Error: ${error.message}`, 'error');
        hideLoading();
    }
}

async function loadUserData() {
    try {
        if (MOCK_MODE) {
            // Mock data for testing
            const mockBalance = localStorage.getItem(`balance_${userAddress}`) || '5';
            document.getElementById('ticketCount').textContent = mockBalance;
            
            // Check for existing deck in localStorage
            const savedDeck = localStorage.getItem(`deck_${userAddress}`);
            if (savedDeck) {
                userDeck = JSON.parse(savedDeck);
                displayDeckInSlots(userDeck);
            }
            return;
        }
        
        // Real contract calls
        const balance = await contract.getUserBalance(userAddress);
        document.getElementById('ticketCount').textContent = balance.toString();
        
        const hasDeck = await contract.hasDeck(userAddress);
        if (hasDeck) {
            const deck = await contract.getUserDeck(userAddress);
            userDeck = Array.from(deck).map(id => Number(id));
            displayDeckInSlots(userDeck);
        }
    } catch (error) {
        console.error('Error loading user data:', error);
        showStatus(`Error loading data: ${error.message}`, 'error');
    }
}

function displayDeckInSlots(deck) {
    // Display cards in deck slots
    for (let i = 0; i < 6; i++) {
        const slot = document.getElementById(`deckSlot${i + 1}`);
        if (i < deck.length) {
            const card = CARD_DATA[deck[i]];
            slot.innerHTML = `
                <div class="deck-card">
                    <div class="deck-card-name">${card.name}</div>
                </div>
            `;
        } else {
            slot.innerHTML = '<div class="card-placeholder">Card Name</div>';
        }
    }
}

async function generateDeck() {
    if (!userAddress) {
        await connectWallet();
        return;
    }
    
    try {
        showLoading('Generating deck with Pyth Entropy...');
        
        if (MOCK_MODE) {
            // Generate random deck using mock entropy
            const randomDeck = [];
            for (let i = 0; i < 5; i++) {
                randomDeck.push(Math.floor(Math.random() * CARD_DATA.length));
            }
            
            // Simulate delay
            setTimeout(() => {
                userDeck = randomDeck;
                localStorage.setItem(`deck_${userAddress}`, JSON.stringify(userDeck));
                showUnlockPackModal(randomDeck);
                
                // Update balance
                const currentBalance = parseInt(localStorage.getItem(`balance_${userAddress}`) || '5');
                if (currentBalance >= 5) {
                    localStorage.setItem(`balance_${userAddress}`, '0');
                    document.getElementById('ticketCount').textContent = '0';
                }
                
                hideLoading();
            }, 2000);
            return;
        }
        
        const fee = await contract.getEntropyFee();
        const tx = await contract.generateDeck({ value: fee });
        await tx.wait();
        
        contract.once("DeckGenerated", (user, deck, randomNumber) => {
            if (user.toLowerCase() === userAddress.toLowerCase()) {
                userDeck = Array.from(deck).map(id => Number(id));
                showUnlockPackModal(userDeck);
                hideLoading();
                loadUserData();
            }
        });
        
        setTimeout(() => {
            hideLoading();
            showStatus('Deck generation is taking longer than expected. Please check back in a moment.', 'error');
        }, 30000);
        
    } catch (error) {
        console.error('Generate deck error:', error);
        showStatus(`Error: ${error.message}`, 'error');
        hideLoading();
    }
}

function showUnlockPackModal(deck) {
    const modal = document.getElementById('unlockPackModal');
    const cardsRow = document.getElementById('packCardsRow');
    
    cardsRow.innerHTML = '';
    
    deck.forEach((cardId, index) => {
        const card = CARD_DATA[cardId];
        const cardElement = createPackCard(card, index);
        cardsRow.appendChild(cardElement);
    });
    
    modal.classList.add('active');
}

function createPackCard(card, index) {
    const cardDiv = document.createElement('div');
    cardDiv.className = `game-card ${card.name.toLowerCase().replace(' ', '-')}`;
    
    cardDiv.innerHTML = `
        <div class="card-header">
            <div class="card-name">${card.name}</div>
        </div>
        <div class="card-artwork">
            <img src="images/cards/${card.image}" alt="${card.name}" class="card-image">
        </div>
        <div class="card-stats-row">
            <div class="stat-group">
                <div class="stat-label">Attack</div>
                <div class="stat-value">${card.attack}</div>
            </div>
            <div class="stat-icon" style="background-color: ${card.color};">
                ${card.symbol}
            </div>
            <div class="stat-group">
                <div class="stat-label">Health</div>
                <div class="stat-value">${card.hp}</div>
            </div>
        </div>
    `;
    
    return cardDiv;
}

function openUnlockPack() {
    if (userDeck.length > 0) {
        showUnlockPackModal(userDeck);
    } else {
        showStatus('Generate a deck first!', 'error');
    }
}

function closeUnlockPack() {
    document.getElementById('unlockPackModal').classList.remove('active');
    displayDeckInSlots(userDeck);
    showScreen('deck');
}

async function createBattle() {
    try {
        showLoading('Creating battle...');
        
        if (MOCK_MODE) {
            setTimeout(() => {
                hideLoading();
                showStatus('Battle created! (Mock Mode)', 'success');
            }, 1000);
            return;
        }
        
        const stakeWei = ethers.parseEther('0.01');
        const tx = await contract.createBattle({ value: stakeWei });
        await tx.wait();
        
        showStatus('Battle created successfully!', 'success');
        hideLoading();
        
    } catch (error) {
        console.error('Create battle error:', error);
        showStatus(`Error: ${error.message}`, 'error');
        hideLoading();
    }
}

async function joinBattle() {
    try {
        showLoading('Looking for battles...');
        
        if (MOCK_MODE) {
            setTimeout(() => {
                hideLoading();
                showStatus('No active battles found (Mock Mode)', 'error');
            }, 1000);
            return;
        }
        
        const battleIds = await contract.getActiveBattles();
        if (battleIds.length === 0) {
            showStatus('No active battles available', 'error');
            hideLoading();
            return;
        }
        
        // Join first available battle
        const battleId = battleIds[0];
        const battle = await contract.getBattle(battleId);
        const tx = await contract.joinBattle(battleId, { value: battle.stakeAmount });
        await tx.wait();
        
        showStatus('Battle joined successfully!', 'success');
        hideLoading();
        
    } catch (error) {
        console.error('Join battle error:', error);
        showStatus(`Error: ${error.message}`, 'error');
        hideLoading();
    }
}

async function quickBattle() {
    if (userDeck.length === 0) {
        showStatus('Generate a deck first!', 'error');
        return;
    }
    
    try {
        showLoading('Fetching real-time crypto prices for battle...');
        
        // Get real price changes from Pyth
        const priceChanges = await getPriceChanges();
        
        // Generate bot deck
        const botDeck = generateBotDeck();
        
        // Apply price boosts to both decks
        const boostedPlayerCards = applyPriceBoosts(userDeck, priceChanges);
        const boostedBotCards = applyPriceBoosts(botDeck, priceChanges);
        
        // Show battle arena modal
        showBattleArena(boostedPlayerCards, boostedBotCards);
        
        hideLoading();
        
        // Show price impact message
        showStatus('💹 Cards boosted by real crypto price movements!', 'success');
        
        // Simulate battle after 3 seconds
        setTimeout(() => {
            const playerPower = boostedPlayerCards.reduce((total, card) => total + card.boostedAttack, 0);
            const botPower = boostedBotCards.reduce((total, card) => total + card.boostedAttack, 0);
            const isWinner = playerPower > botPower || (playerPower === botPower && Math.random() > 0.5);
            showBattleResult(isWinner);
        }, 3000);
        
    } catch (error) {
        console.error('Quick battle error:', error);
        showStatus(`Error: ${error.message}`, 'error');
        hideLoading();
    }
}

function showBattleArena(playerCards, botCards) {
    const modal = document.getElementById('battleArenaModal');
    
    // Display player cards
    const playerCardsContainer = document.getElementById('playerCards');
    playerCardsContainer.innerHTML = '';
    playerCards.forEach(card => {
        const cardElement = createBattleCard(card);
        playerCardsContainer.appendChild(cardElement);
    });
    
    // Display bot cards  
    const opponentCardsContainer = document.getElementById('opponentCards');
    opponentCardsContainer.innerHTML = '';
    botCards.forEach(card => {
        const cardElement = createBattleCard(card);
        opponentCardsContainer.appendChild(cardElement);
    });
    
    // Calculate and show powers
    const playerPower = playerCards.reduce((total, card) => total + card.boostedAttack, 0);
    const botPower = botCards.reduce((total, card) => total + card.boostedAttack, 0);
    
    document.getElementById('playerPower').textContent = playerPower;
    document.getElementById('opponentPower').textContent = botPower;
    document.getElementById('playerHP').textContent = calculateDeckHP(playerCards.map(c => c.id));
    document.getElementById('opponentHP').textContent = calculateDeckHP(botCards.map(c => c.id));
    
    modal.classList.add('active');
}

function createBattleCard(card) {
    const cardDiv = document.createElement('div');
    cardDiv.className = `game-card battle-size ${card.name.toLowerCase().replace(' ', '-')}`;
    
    cardDiv.innerHTML = `
        <div class="card-header">
            <div class="card-name">${card.name}</div>
        </div>
        <div class="card-artwork">
            <img src="images/cards/${card.image}" alt="${card.name}" class="card-image">
        </div>
        <div class="card-stats-row">
            <div class="stat-group">
                <div class="stat-label">Attack</div>
                <div class="stat-value">${card.boostedAttack || card.attack}</div>
            </div>
            <div class="stat-icon" style="background-color: ${card.color};">
                ${card.symbol}
            </div>
            <div class="stat-group">
                <div class="stat-label">Health</div>
                <div class="stat-value">${card.hp}</div>
            </div>
        </div>
    `;
    
    return cardDiv;
}

function showBattleResult(isWinner) {
    const resultDiv = document.getElementById('battleResult');
    resultDiv.style.display = 'block';
    resultDiv.className = `battle-result ${isWinner ? 'win' : 'lose'}`;
    resultDiv.innerHTML = `
        <h2>${isWinner ? '🎉 Victory!' : '💔 Defeat'}</h2>
        <p>You ${isWinner ? 'won' : 'lost'} the battle!</p>
    `;
}

function closeBattleArena() {
    document.getElementById('battleArenaModal').classList.remove('active');
    document.getElementById('battleResult').style.display = 'none';
}

function generateBotDeck() {
    const deck = [];
    for (let i = 0; i < 5; i++) {
        deck.push(Math.floor(Math.random() * CARD_DATA.length));
    }
    return deck;
}

function calculateDeckHP(deck) {
    return deck.reduce((total, cardId) => {
        const card = CARD_DATA[cardId];
        return total + card.hp;
    }, 0);
}

function showLoading(message) {
    document.getElementById('loadingText').textContent = message;
    document.getElementById('loadingOverlay').classList.add('active');
}

function hideLoading() {
    document.getElementById('loadingOverlay').classList.remove('active');
}

function showStatus(message, type = '') {
    // For now, just console log - you can add a status display if needed
    console.log(`${type.toUpperCase()}: ${message}`);
    
    // Show in browser notification style
    if ('Notification' in window) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#333'};
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 4000;
            font-size: 14px;
            max-width: 300px;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 5000);
    }
}

// Get real price changes from Pyth Network  
async function getPriceChanges() {
    try {
        const changes = new Array(16).fill(0);
        const now = Math.floor(Date.now() / 1000);
        const historicalTime = now - 86400; // 24 hours ago
        
        // Extract unique feed IDs
        const feedIds = CARD_DATA.map(card => card.feedId);
        
        // Fetch current prices for all IDs in one request
        const currentQuery = feedIds.map(id => `ids[]=${id}`).join('&');
        const currentRes = await fetch(`https://hermes.pyth.network/v2/updates/price/latest?${currentQuery}`);
        const currentData = await currentRes.json();
        
        const currentPrices = {};
        if (currentData.parsed) {
            currentData.parsed.forEach(item => {
                const normalizedId = item.id.startsWith('0x') ? item.id : '0x' + item.id;
                const price = Number(item.price.price) * Math.pow(10, item.price.expo);
                currentPrices[normalizedId] = price;
                
                const cardIndex = feedIds.indexOf(normalizedId);
                if (cardIndex !== -1) {
                    console.log(`Current ${CARD_DATA[cardIndex].name}: $${price.toFixed(6)}`);
                }
            });
        }
        
        // Fetch historical prices one by one
        for (let i = 0; i < feedIds.length; i++) {
            const feedId = feedIds[i];
            try {
                const historicalRes = await fetch(
                    `https://benchmarks.pyth.network/v1/updates/price/${historicalTime}?ids=${feedId}&encoding=hex&parsed=true`
                );
                const historicalData = await historicalRes.json();
                
                if (historicalData.parsed && historicalData.parsed.length > 0) {
                    const historicalPrice = Number(historicalData.parsed[0].price.price) * 
                                          Math.pow(10, historicalData.parsed[0].price.expo);
                    const currentPrice = currentPrices[feedId];
                    
                    if (currentPrice && historicalPrice > 0) {
                        let change = ((currentPrice - historicalPrice) / historicalPrice) * 100;
                        // Scale to integer and cap at ±100% (±1000 scaled)
                        change = Math.max(-1000, Math.min(1000, Math.round(change * 10)));
                        changes[i] = change;
                        
                        const sign = change >= 0 ? '+' : '';
                        console.log(`${CARD_DATA[i].name} 24h change: ${sign}${(change/10).toFixed(1)}%`);
                    } else {
                        changes[i] = 0;
                        console.log(`${CARD_DATA[i].name}: No price data, using 0% change`);
                    }
                } else {
                    changes[i] = 0;
                    console.log(`${CARD_DATA[i].name}: No historical data, using 0% change`);
                }
            } catch (error) {
                console.warn(`Error fetching price for ${CARD_DATA[i].name}:`, error.message);
                changes[i] = 0;
            }
        }
        
        console.log("Final price changes (scaled x10):", changes);
        return changes;
        
    } catch (error) {
        console.error("Price API error:", error);
        console.log("Using mock price changes");
        // Return mock data with some variation
        return CARD_DATA.map(() => Math.floor(Math.random() * 200) - 100); // -100 to +100 scaled
    }
}

// Apply price-based boosts to cards
function applyPriceBoosts(deck, priceChanges) {
    return deck.map((cardId, index) => {
        const card = CARD_DATA[cardId];
        const change = priceChanges[cardId] || 0;
        const boostPercent = change / 10; // Convert back from scaled
        
        return {
            ...card,
            boostedAttack: Math.round(card.attack * (100 + boostPercent) / 100),
            boostedDefense: card.defense,
            boostedHP: card.hp,
            priceChange: boostPercent,
            boostText: `${boostPercent >= 0 ? '+' : ''}${boostPercent.toFixed(1)}%`
        };
    });
}