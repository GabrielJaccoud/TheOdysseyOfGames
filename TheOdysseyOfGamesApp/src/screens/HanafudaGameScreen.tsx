import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground, Alert, ScrollView } from 'react-native';

// Baralho completo Hanafuda (48 cartas, 4 por mês)
const HANAFUDA_DECK = [
  // Janeiro - Pinheiro (松 Matsu)
  { id: 1, month: 1, name: 'Pinheiro', type: 'bright', symbol: '🌲🕊️', points: 20, desc: 'Garça e Pinheiro' },
  { id: 2, month: 1, name: 'Pinheiro', type: 'ribbon', symbol: '🌲🎀', points: 5, desc: 'Faixa de Poesia' },
  { id: 3, month: 1, name: 'Pinheiro', type: 'plain', symbol: '🌲', points: 1, desc: 'Pinheiro Simples' },
  { id: 4, month: 1, name: 'Pinheiro', type: 'plain', symbol: '🌲', points: 1, desc: 'Pinheiro Simples' },

  // Fevereiro - Ameixa (梅 Ume)
  { id: 5, month: 2, name: 'Ameixa', type: 'animal', symbol: '🌸🐦', points: 10, desc: 'Rouxinol e Ameixa' },
  { id: 6, month: 2, name: 'Ameixa', type: 'ribbon', symbol: '🌸🎀', points: 5, desc: 'Faixa de Poesia' },
  { id: 7, month: 2, name: 'Ameixa', type: 'plain', symbol: '🌸', points: 1, desc: 'Ameixa Simples' },
  { id: 8, month: 2, name: 'Ameixa', type: 'plain', symbol: '🌸', points: 1, desc: 'Ameixa Simples' },

  // Março - Cerejeira (桜 Sakura)
  { id: 9, month: 3, name: 'Cerejeira', type: 'bright', symbol: '🌸🎭', points: 20, desc: 'Cortina e Cerejeira' },
  { id: 10, month: 3, name: 'Cerejeira', type: 'ribbon', symbol: '🌸🎀', points: 5, desc: 'Faixa de Poesia' },
  { id: 11, month: 3, name: 'Cerejeira', type: 'plain', symbol: '🌸', points: 1, desc: 'Cerejeira Simples' },
  { id: 12, month: 3, name: 'Cerejeira', type: 'plain', symbol: '🌸', points: 1, desc: 'Cerejeira Simples' },

  // Abril - Glicínia (藤 Fuji)
  { id: 13, month: 4, name: 'Glicínia', type: 'animal', symbol: '🟣🐦', points: 10, desc: 'Cuco e Glicínia' },
  { id: 14, month: 4, name: 'Glicínia', type: 'ribbon', symbol: '🟣🎀', points: 5, desc: 'Faixa Curta' },
  { id: 15, month: 4, name: 'Glicínia', type: 'plain', symbol: '🟣', points: 1, desc: 'Glicínia Simples' },
  { id: 16, month: 4, name: 'Glicínia', type: 'plain', symbol: '🟣', points: 1, desc: 'Glicínia Simples' },

  // Maio - Íris (菖蒲 Ayame)
  { id: 17, month: 5, name: 'Íris', type: 'animal', symbol: '🟢🏠', points: 10, desc: 'Casa de Íris' },
  { id: 18, month: 5, name: 'Íris', type: 'ribbon', symbol: '🟢🎀', points: 5, desc: 'Faixa Curta' },
  { id: 19, month: 5, name: 'Íris', type: 'plain', symbol: '🟢', points: 1, desc: 'Íris Simples' },
  { id: 20, month: 5, name: 'Íris', type: 'plain', symbol: '🟢', points: 1, desc: 'Íris Simples' },

  // Junho - Peônia (牡丹 Botan)
  { id: 21, month: 6, name: 'Peônia', type: 'animal', symbol: '🦋🌺', points: 10, desc: 'Borboleta e Peônia' },
  { id: 22, month: 6, name: 'Peônia', type: 'ribbon', symbol: '🌺🎀', points: 5, desc: 'Faixa Azul' },
  { id: 23, month: 6, name: 'Peônia', type: 'plain', symbol: '🌺', points: 1, desc: 'Peônia Simples' },
  { id: 24, month: 6, name: 'Peônia', type: 'plain', symbol: '🌺', points: 1, desc: 'Peônia Simples' },

  // Julho - Trevo (萩 Hagi)
  { id: 25, month: 7, name: 'Trevo', type: 'animal', symbol: '🐗🌿', points: 10, desc: 'Javali e Trevo' },
  { id: 26, month: 7, name: 'Trevo', type: 'ribbon', symbol: '🌿🎀', points: 5, desc: 'Faixa Curta' },
  { id: 27, month: 7, name: 'Trevo', type: 'plain', symbol: '🌿', points: 1, desc: 'Trevo Simples' },
  { id: 28, month: 7, name: 'Trevo', type: 'plain', symbol: '🌿', points: 1, desc: 'Trevo Simples' },

  // Agosto - Pampas (芒 Susuki)
  { id: 29, month: 8, name: 'Pampas', type: 'bright', symbol: '🌾🌕', points: 20, desc: 'Lua e Pampas' },
  { id: 30, month: 8, name: 'Pampas', type: 'animal', symbol: '🦆🌾', points: 10, desc: 'Ganso e Pampas' },
  { id: 31, month: 8, name: 'Pampas', type: 'plain', symbol: '🌾', points: 1, desc: 'Pampas Simples' },
  { id: 32, month: 8, name: 'Pampas', type: 'plain', symbol: '🌾', points: 1, desc: 'Pampas Simples' },

  // Setembro - Crisântemo (菊 Kiku)
  { id: 33, month: 9, name: 'Crisântemo', type: 'animal', symbol: '🍶🌼', points: 10, desc: 'Taça de Saquê' },
  { id: 34, month: 9, name: 'Crisântemo', type: 'ribbon', symbol: '🌼🎀', points: 5, desc: 'Faixa Azul' },
  { id: 35, month: 9, name: 'Crisântemo', type: 'plain', symbol: '🌼', points: 1, desc: 'Crisântemo Simples' },
  { id: 36, month: 9, name: 'Crisântemo', type: 'plain', symbol: '🌼', points: 1, desc: 'Crisântemo Simples' },

  // Outubro - Bordo (紅葉 Momiji)
  { id: 37, month: 10, name: 'Bordo', type: 'animal', symbol: '🦌🍁', points: 10, desc: 'Cervo e Bordo' },
  { id: 38, month: 10, name: 'Bordo', type: 'ribbon', symbol: '🍁🎀', points: 5, desc: 'Faixa Azul' },
  { id: 39, month: 10, name: 'Bordo', type: 'plain', symbol: '🍁', points: 1, desc: 'Bordo Simples' },
  { id: 40, month: 10, name: 'Bordo', type: 'plain', symbol: '🍁', points: 1, desc: 'Bordo Simples' },

  // Novembro - Salgueiro (柳 Yanagi)
  { id: 41, month: 11, name: 'Salgueiro', type: 'bright', symbol: '🌧️👤', points: 20, desc: 'Homem da Chuva' },
  { id: 42, month: 11, name: 'Salgueiro', type: 'animal', symbol: '🐸🌿', points: 10, desc: 'Andorinha e Salgueiro' },
  { id: 43, month: 11, name: 'Salgueiro', type: 'ribbon', symbol: '🌿🎀', points: 5, desc: 'Faixa Vermelha' },
  { id: 44, month: 11, name: 'Salgueiro', type: 'plain', symbol: '🌿', points: 1, desc: 'Salgueiro Simples' },

  // Dezembro - Paulownia (桐 Kiri)
  { id: 45, month: 12, name: 'Paulownia', type: 'bright', symbol: '🐦🌸', points: 20, desc: 'Fênix e Paulownia' },
  { id: 46, month: 12, name: 'Paulownia', type: 'plain', symbol: '🌸', points: 1, desc: 'Paulownia Simples' },
  { id: 47, month: 12, name: 'Paulownia', type: 'plain', symbol: '🌸', points: 1, desc: 'Paulownia Simples' },
  { id: 48, month: 12, name: 'Paulownia', type: 'plain', symbol: '🌸', points: 1, desc: 'Paulownia Simples' },
];

// Combinações tradicionais (Yaku)
const YAKU_COMBINATIONS = {
  'Cinco Brilhantes': { cards: ['bright'], minCount: 5, points: 100, desc: 'Todas as cartas brilhantes' },
  'Quatro Brilhantes': { cards: ['bright'], minCount: 4, points: 60, desc: 'Quatro cartas brilhantes' },
  'Três Brilhantes': { cards: ['bright'], minCount: 3, points: 30, desc: 'Três cartas brilhantes' },
  'Faixas de Poesia': { cards: ['ribbon'], special: 'poetry', points: 30, desc: 'Faixas com poesia' },
  'Faixas Azuis': { cards: ['ribbon'], special: 'blue', points: 30, desc: 'Faixas azuis' },
  'Todas as Faixas': { cards: ['ribbon'], minCount: 10, points: 40, desc: 'Todas as faixas' },
  'Animais': { cards: ['animal'], minCount: 5, points: 30, desc: 'Cinco animais' },
  'Flores de Cerejeira': { month: 3, minCount: 3, points: 30, desc: 'Três cerejeiras' },
  'Lua Cheia': { month: 8, minCount: 3, points: 30, desc: 'Três pampas com lua' }
};

function HanafudaGameScreen() {
  const [deck, setDeck] = useState([]);
  const [playerHand, setPlayerHand] = useState([]);
  const [opponentHand, setOpponentHand] = useState([]);
  const [table, setTable] = useState([]);
  const [playerCaptures, setPlayerCaptures] = useState([]);
  const [opponentCaptures, setOpponentCaptures] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [selectedCard, setSelectedCard] = useState(null);
  const [gamePhase, setGamePhase] = useState('deal'); // 'deal', 'play', 'end'
  const [scores, setScores] = useState({ player: 0, opponent: 0 });
  const [round, setRound] = useState(1);
  const [gameEnded, setGameEnded] = useState(false);

  // Embaralha o baralho
  const shuffleDeck = (cards) => {
    const shuffled = [...cards];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Distribui as cartas
  const dealCards = () => {
    const shuffled = shuffleDeck(HANAFUDA_DECK);
    
    // 8 cartas para cada jogador, 8 para a mesa
    const newPlayerHand = shuffled.slice(0, 8);
    const newOpponentHand = shuffled.slice(8, 16);
    const newTable = shuffled.slice(16, 24);
    const newDeck = shuffled.slice(24);
    
    setPlayerHand(newPlayerHand);
    setOpponentHand(newOpponentHand);
    setTable(newTable);
    setDeck(newDeck);
    setPlayerCaptures([]);
    setOpponentCaptures([]);
    setGamePhase('play');
    setCurrentPlayer(1);
    setSelectedCard(null);
  };

  // Verifica se duas cartas combinam (mesmo mês)
  const cardsMatch = (card1, card2) => {
    return card1.month === card2.month;
  };

  // Encontra cartas que combinam na mesa
  const findMatchingCards = (card, tableCards) => {
    return tableCards.filter(tableCard => cardsMatch(card, tableCard));
  };

  // Calcula pontuação das capturas
  const calculateScore = (captures) => {
    let score = 0;
    const cardTypes = { bright: 0, animal: 0, ribbon: 0, plain: 0 };
    
    captures.forEach(card => {
      score += card.points;
      cardTypes[card.type]++;
    });
    
    // Verifica combinações especiais (Yaku)
    let yakuBonus = 0;
    
    // Cinco Brilhantes
    if (cardTypes.bright >= 5) yakuBonus += 100;
    else if (cardTypes.bright >= 4) yakuBonus += 60;
    else if (cardTypes.bright >= 3) yakuBonus += 30;
    
    // Animais
    if (cardTypes.animal >= 5) yakuBonus += 30;
    
    // Faixas
    if (cardTypes.ribbon >= 10) yakuBonus += 40;
    else if (cardTypes.ribbon >= 5) yakuBonus += 20;
    
    return score + yakuBonus;
  };

  // Jogada do jogador
  const playCard = (cardIndex) => {
    if (currentPlayer !== 1 || gamePhase !== 'play') return;
    
    const card = playerHand[cardIndex];
    const matchingCards = findMatchingCards(card, table);
    
    if (matchingCards.length === 0) {
      // Nenhuma combinação - carta vai para a mesa
      const newTable = [...table, card];
      const newPlayerHand = playerHand.filter((_, i) => i !== cardIndex);
      
      setTable(newTable);
      setPlayerHand(newPlayerHand);
      
      // Vira carta do deck
      if (deck.length > 0) {
        const deckCard = deck[0];
        const deckMatches = findMatchingCards(deckCard, newTable);
        
        if (deckMatches.length > 0) {
          // Captura com carta do deck
          const capturedCards = [deckCard, deckMatches[0]];
          setPlayerCaptures(prev => [...prev, ...capturedCards]);
          setTable(prev => prev.filter(c => c.id !== deckMatches[0].id));
        } else {
          // Carta do deck vai para a mesa
          setTable(prev => [...prev, deckCard]);
        }
        
        setDeck(prev => prev.slice(1));
      }
      
    } else if (matchingCards.length === 1) {
      // Uma combinação - captura automática
      const capturedCards = [card, matchingCards[0]];
      setPlayerCaptures(prev => [...prev, ...capturedCards]);
      setTable(prev => prev.filter(c => c.id !== matchingCards[0].id));
      setPlayerHand(prev => prev.filter((_, i) => i !== cardIndex));
      
      // Vira carta do deck
      if (deck.length > 0) {
        const deckCard = deck[0];
        const deckMatches = findMatchingCards(deckCard, table.filter(c => c.id !== matchingCards[0].id));
        
        if (deckMatches.length > 0) {
          const capturedDeckCards = [deckCard, deckMatches[0]];
          setPlayerCaptures(prev => [...prev, ...capturedDeckCards]);
          setTable(prev => prev.filter(c => c.id !== deckMatches[0].id));
        } else {
          setTable(prev => [...prev, deckCard]);
        }
        
        setDeck(prev => prev.slice(1));
      }
      
    } else {
      // Múltiplas combinações - jogador escolhe
      setSelectedCard({ card, cardIndex, matches: matchingCards });
      return;
    }
    
    // Troca de jogador
    setCurrentPlayer(2);
    
    // Jogada automática do oponente (simplificada)
    setTimeout(() => {
      playOpponentTurn();
    }, 1000);
  };

  // Jogada automática do oponente
  const playOpponentTurn = () => {
    if (opponentHand.length === 0 || gamePhase !== 'play') return;
    
    // IA simples - joga a primeira carta que pode
    const cardIndex = 0;
    const card = opponentHand[cardIndex];
    const matchingCards = findMatchingCards(card, table);
    
    if (matchingCards.length === 0) {
      setTable(prev => [...prev, card]);
    } else {
      const capturedCards = [card, matchingCards[0]];
      setOpponentCaptures(prev => [...prev, ...capturedCards]);
      setTable(prev => prev.filter(c => c.id !== matchingCards[0].id));
    }
    
    setOpponentHand(prev => prev.slice(1));
    
    // Vira carta do deck
    if (deck.length > 0) {
      const deckCard = deck[0];
      const deckMatches = findMatchingCards(deckCard, table);
      
      if (deckMatches.length > 0) {
        const capturedDeckCards = [deckCard, deckMatches[0]];
        setOpponentCaptures(prev => [...prev, ...capturedDeckCards]);
        setTable(prev => prev.filter(c => c.id !== deckMatches[0].id));
      } else {
        setTable(prev => [...prev, deckCard]);
      }
      
      setDeck(prev => prev.slice(1));
    }
    
    // Verifica fim de jogo
    if (opponentHand.length === 1) {
      endGame();
    } else {
      setCurrentPlayer(1);
    }
  };

  // Finaliza o jogo
  const endGame = () => {
    const playerScore = calculateScore(playerCaptures);
    const opponentScore = calculateScore(opponentCaptures);
    
    setScores({ player: playerScore, opponent: opponentScore });
    setGamePhase('end');
    setGameEnded(true);
    
    const winner = playerScore > opponentScore ? 'Jogador' : 'Oponente';
    Alert.alert('Fim de Jogo!', `${winner} venceu!\n\nJogador: ${playerScore} pontos\nOponente: ${opponentScore} pontos`);
  };

  // Reinicia o jogo
  const resetGame = () => {
    setGamePhase('deal');
    setGameEnded(false);
    setRound(prev => prev + 1);
    setScores({ player: 0, opponent: 0 });
  };

  const renderCard = (card, index, isSelectable = false, onPress = null) => {
    const isSelected = selectedCard && selectedCard.card.id === card.id;
    
    return (
      <TouchableOpacity
        key={card.id}
        style={[
          styles.card,
          card.type === 'bright' && styles.brightCard,
          card.type === 'animal' && styles.animalCard,
          card.type === 'ribbon' && styles.ribbonCard,
          isSelected && styles.selectedCard
        ]}
        onPress={() => onPress ? onPress(index) : null}
        disabled={!isSelectable}
      >
        <Text style={styles.cardSymbol}>{card.symbol}</Text>
        <Text style={styles.cardName}>{card.name}</Text>
        <Text style={styles.cardPoints}>{card.points}pt</Text>
      </TouchableOpacity>
    );
  };

  return (
    <ImageBackground source={require("../assets/background.jpg")} style={styles.background}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>🌸 Hanafuda - Cartas Florais</Text>
        
        {gamePhase === 'deal' && (
          <View style={styles.dealSection}>
            <Text style={styles.roundText}>Rodada {round}</Text>
            <TouchableOpacity style={styles.dealButton} onPress={dealCards}>
              <Text style={styles.dealButtonText}>Distribuir Cartas</Text>
            </TouchableOpacity>
          </View>
        )}

        {gamePhase === 'play' && (
          <>
            <View style={styles.scoresContainer}>
              <Text style={styles.scoreText}>
                Jogador: {calculateScore(playerCaptures)} | Oponente: {calculateScore(opponentCaptures)}
              </Text>
              <Text style={styles.turnText}>
                Turno: {currentPlayer === 1 ? 'Jogador' : 'Oponente'}
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Mesa ({table.length} cartas):</Text>
              <View style={styles.tableContainer}>
                {table.map((card, index) => renderCard(card, index))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Sua Mão ({playerHand.length} cartas):</Text>
              <View style={styles.handContainer}>
                {playerHand.map((card, index) => 
                  renderCard(card, index, currentPlayer === 1, playCard)
                )}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Suas Capturas ({playerCaptures.length} cartas):</Text>
              <View style={styles.capturesContainer}>
                {playerCaptures.map((card, index) => renderCard(card, index))}
              </View>
            </View>
          </>
        )}

        {gamePhase === 'end' && (
          <View style={styles.endGameSection}>
            <Text style={styles.winnerText}>
              {scores.player > scores.opponent ? '🏆 Você Venceu!' : '😔 Você Perdeu!'}
            </Text>
            <Text style={styles.finalScoreText}>
              Jogador: {scores.player} pontos
            </Text>
            <Text style={styles.finalScoreText}>
              Oponente: {scores.opponent} pontos
            </Text>
            <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
              <Text style={styles.resetButtonText}>Nova Rodada</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.instructions}>
          <Text style={styles.instructionTitle}>Como Jogar:</Text>
          <Text style={styles.instructionText}>• Combine cartas do mesmo mês</Text>
          <Text style={styles.instructionText}>• Capture cartas para ganhar pontos</Text>
          <Text style={styles.instructionText}>• Brilhantes: 20pt | Animais: 10pt | Faixas: 5pt | Simples: 1pt</Text>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 15,
  },
  dealSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  roundText: {
    fontSize: 16,
    color: '#FFF',
    marginBottom: 10,
  },
  dealButton: {
    backgroundColor: '#FF69B4',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  dealButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scoresContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  scoreText: {
    fontSize: 14,
    color: '#90EE90',
    fontWeight: 'bold',
  },
  turnText: {
    fontSize: 12,
    color: '#FFF',
    marginTop: 5,
  },
  section: {
    marginBottom: 15,
    width: '100%',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  tableContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    minHeight: 60,
  },
  handContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  capturesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxHeight: 120,
  },
  card: {
    width: 50,
    height: 70,
    backgroundColor: '#FFF',
    borderRadius: 6,
    margin: 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#DDD',
  },
  brightCard: {
    borderColor: '#FFD700',
    backgroundColor: '#FFFACD',
  },
  animalCard: {
    borderColor: '#FF6347',
    backgroundColor: '#FFE4E1',
  },
  ribbonCard: {
    borderColor: '#9370DB',
    backgroundColor: '#E6E6FA',
  },
  selectedCard: {
    borderColor: '#00FF00',
    borderWidth: 3,
  },
  cardSymbol: {
    fontSize: 16,
    marginBottom: 2,
  },
  cardName: {
    fontSize: 8,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  cardPoints: {
    fontSize: 7,
    color: '#666',
  },
  endGameSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  winnerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 10,
  },
  finalScoreText: {
    fontSize: 14,
    color: '#FFF',
    marginBottom: 5,
  },
  resetButton: {
    backgroundColor: '#32CD32',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  resetButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  instructions: {
    alignItems: 'center',
    marginTop: 15,
  },
  instructionTitle: {
    fontSize: 12,
    color: '#FFD700',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  instructionText: {
    fontSize: 10,
    color: '#CCC',
    textAlign: 'center',
    marginBottom: 2,
  },
});

export default HanafudaGameScreen;

