import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground, Alert, Animated } from 'react-native';

const PITS_PER_PLAYER = 6;
const INITIAL_SEEDS = 4;
const PLAYER1_PITS = [0, 1, 2, 3, 4, 5]; // Índices dos buracos do jogador 1
const PLAYER2_PITS = [7, 8, 9, 10, 11, 12]; // Índices dos buracos do jogador 2
const PLAYER1_STORE = 6; // Kalah do jogador 1
const PLAYER2_STORE = 13; // Kalah do jogador 2
const TOTAL_PITS = 14;

function MancalaGameScreen() {
  const [board, setBoard] = useState(() => {
    const initialBoard = Array(TOTAL_PITS).fill(0);
    // Preenche os buracos com sementes iniciais
    PLAYER1_PITS.forEach(pit => initialBoard[pit] = INITIAL_SEEDS);
    PLAYER2_PITS.forEach(pit => initialBoard[pit] = INITIAL_SEEDS);
    return initialBoard;
  });
  
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [gameEnded, setGameEnded] = useState(false);
  const [winner, setWinner] = useState(null);
  const [lastMove, setLastMove] = useState(null);
  const [animatingSeeds, setAnimatingSeeds] = useState(false);

  // Verifica se o jogo terminou
  const checkGameEnd = (board) => {
    const player1Empty = PLAYER1_PITS.every(pit => board[pit] === 0);
    const player2Empty = PLAYER2_PITS.every(pit => board[pit] === 0);
    return player1Empty || player2Empty;
  };

  // Coleta todas as sementes restantes para o kalah do jogador
  const collectRemainingSeeds = (board) => {
    const newBoard = [...board];
    
    // Coleta sementes restantes do jogador 1
    let player1Remaining = 0;
    PLAYER1_PITS.forEach(pit => {
      player1Remaining += newBoard[pit];
      newBoard[pit] = 0;
    });
    newBoard[PLAYER1_STORE] += player1Remaining;
    
    // Coleta sementes restantes do jogador 2
    let player2Remaining = 0;
    PLAYER2_PITS.forEach(pit => {
      player2Remaining += newBoard[pit];
      newBoard[pit] = 0;
    });
    newBoard[PLAYER2_STORE] += player2Remaining;
    
    return newBoard;
  };

  // Determina o vencedor
  const determineWinner = (board) => {
    const player1Score = board[PLAYER1_STORE];
    const player2Score = board[PLAYER2_STORE];
    
    if (player1Score > player2Score) return 1;
    if (player2Score > player1Score) return 2;
    return 0; // Empate
  };

  // Obtém o buraco oposto
  const getOppositePit = (pitIndex) => {
    if (PLAYER1_PITS.includes(pitIndex)) {
      return 12 - pitIndex; // Buraco oposto do jogador 2
    } else if (PLAYER2_PITS.includes(pitIndex)) {
      return 12 - pitIndex; // Buraco oposto do jogador 1
    }
    return -1;
  };

  // Verifica se o buraco pertence ao jogador atual
  const isPitOwnedByCurrentPlayer = (pitIndex, player) => {
    if (player === 1) return PLAYER1_PITS.includes(pitIndex);
    if (player === 2) return PLAYER2_PITS.includes(pitIndex);
    return false;
  };

  // Obtém o próximo buraco na sequência
  const getNextPit = (currentPit, player) => {
    let nextPit = (currentPit + 1) % TOTAL_PITS;
    
    // Pula o kalah do oponente
    if (player === 1 && nextPit === PLAYER2_STORE) {
      nextPit = 0; // Volta para o primeiro buraco do jogador 1
    } else if (player === 2 && nextPit === PLAYER1_STORE) {
      nextPit = 7; // Vai para o primeiro buraco do jogador 2
    }
    
    return nextPit;
  };

  const handlePitPress = (pitIndex) => {
    if (gameEnded || animatingSeeds) return;
    
    // Verifica se é um buraco válido para o jogador atual
    if (!isPitOwnedByCurrentPlayer(pitIndex, currentPlayer)) {
      Alert.alert('Movimento Inválido', 'Você só pode jogar com seus próprios buracos!');
      return;
    }
    
    // Verifica se o buraco tem sementes
    if (board[pitIndex] === 0) {
      Alert.alert('Movimento Inválido', 'Este buraco está vazio!');
      return;
    }

    setAnimatingSeeds(true);
    
    // Simula animação de sementes
    setTimeout(() => {
      executeMove(pitIndex);
      setAnimatingSeeds(false);
    }, 500);
  };

  const executeMove = (pitIndex) => {
    const newBoard = [...board];
    let seedsToSow = newBoard[pitIndex];
    newBoard[pitIndex] = 0;
    
    let currentPit = pitIndex;
    let lastPitSown = -1;
    
    // Distribui as sementes
    while (seedsToSow > 0) {
      currentPit = getNextPit(currentPit, currentPlayer);
      newBoard[currentPit]++;
      seedsToSow--;
      lastPitSown = currentPit;
    }
    
    setLastMove(pitIndex);
    
    // Verifica captura (regra do buraco vazio)
    const playerKalah = currentPlayer === 1 ? PLAYER1_STORE : PLAYER2_STORE;
    const isOwnPit = isPitOwnedByCurrentPlayer(lastPitSown, currentPlayer);
    const landedInEmptyPit = newBoard[lastPitSown] === 1; // Era 0, agora é 1
    const oppositePit = getOppositePit(lastPitSown);
    
    if (isOwnPit && landedInEmptyPit && oppositePit !== -1 && newBoard[oppositePit] > 0) {
      // Captura: move a semente do buraco atual e todas do buraco oposto para o kalah
      const capturedSeeds = newBoard[lastPitSown] + newBoard[oppositePit];
      newBoard[lastPitSown] = 0;
      newBoard[oppositePit] = 0;
      newBoard[playerKalah] += capturedSeeds;
      
      Alert.alert('Captura!', `Você capturou ${capturedSeeds} sementes!`);
    }
    
    // Verifica se o jogo terminou
    if (checkGameEnd(newBoard)) {
      const finalBoard = collectRemainingSeeds(newBoard);
      const gameWinner = determineWinner(finalBoard);
      
      setBoard(finalBoard);
      setGameEnded(true);
      setWinner(gameWinner);
      
      const player1Score = finalBoard[PLAYER1_STORE];
      const player2Score = finalBoard[PLAYER2_STORE];
      
      if (gameWinner === 0) {
        Alert.alert('Empate!', `Ambos jogadores: ${player1Score} sementes`);
      } else {
        Alert.alert(
          'Fim de Jogo!', 
          `Jogador ${gameWinner} venceu!\n\nJogador 1: ${player1Score} sementes\nJogador 2: ${player2Score} sementes`
        );
      }
      return;
    }
    
    setBoard(newBoard);
    
    // Verifica se o jogador joga novamente (última semente no próprio kalah)
    if (lastPitSown === playerKalah) {
      Alert.alert('Jogue Novamente!', 'Sua última semente caiu no seu kalah!');
    } else {
      // Troca de jogador
      setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
    }
  };

  const resetGame = () => {
    const initialBoard = Array(TOTAL_PITS).fill(0);
    PLAYER1_PITS.forEach(pit => initialBoard[pit] = INITIAL_SEEDS);
    PLAYER2_PITS.forEach(pit => initialBoard[pit] = INITIAL_SEEDS);
    
    setBoard(initialBoard);
    setCurrentPlayer(1);
    setGameEnded(false);
    setWinner(null);
    setLastMove(null);
    setAnimatingSeeds(false);
  };

  const renderPit = (pitIndex) => {
    const isStore = pitIndex === PLAYER1_STORE || pitIndex === PLAYER2_STORE;
    const isPlayer1Pit = PLAYER1_PITS.includes(pitIndex);
    const isPlayer2Pit = PLAYER2_PITS.includes(pitIndex);
    const isCurrentPlayerPit = isPitOwnedByCurrentPlayer(pitIndex, currentPlayer);
    const isLastMove = lastMove === pitIndex;
    const seeds = board[pitIndex];
    
    // Determina se o buraco pode ser clicado
    const canClick = !gameEnded && !animatingSeeds && isCurrentPlayerPit && seeds > 0;
    
    return (
      <TouchableOpacity
        key={pitIndex}
        style={[
          isStore ? styles.store : styles.pit,
          isLastMove && styles.lastMovePit,
          canClick && styles.clickablePit,
          isStore && pitIndex === PLAYER1_STORE && styles.player1Store,
          isStore && pitIndex === PLAYER2_STORE && styles.player2Store
        ]}
        onPress={() => handlePitPress(pitIndex)}
        disabled={!canClick}
      >
        <Text style={[styles.pitText, isStore && styles.storeText]}>
          {seeds}
        </Text>
        {isStore && (
          <Text style={styles.storeLabel}>
            {pitIndex === PLAYER1_STORE ? 'P1' : 'P2'}
          </Text>
        )}
        {seeds > 0 && (
          <View style={styles.seedsContainer}>
            {Array.from({ length: Math.min(seeds, 8) }).map((_, i) => (
              <View key={i} style={styles.seed} />
            ))}
            {seeds > 8 && <Text style={styles.moreSeedsText}>+{seeds - 8}</Text>}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ImageBackground source={require("../assets/background.jpg")} style={styles.background}>
      <View style={styles.container}>
        <Text style={styles.title}>🌰 Mancala - Kalah</Text>
        
        {!gameEnded ? (
          <Text style={styles.playerTurn}>
            Turno do Jogador {currentPlayer} {animatingSeeds && '(Distribuindo...)'}
          </Text>
        ) : (
          <View style={styles.gameOverContainer}>
            <Text style={styles.winnerText}>
              {winner === 0 ? '🤝 Empate!' : `🏆 Jogador ${winner} Venceu!`}
            </Text>
            <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
              <Text style={styles.resetButtonText}>Nova Partida</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.scoreContainer}>
          <Text style={styles.scoreText}>
            Jogador 1: {board[PLAYER1_STORE]} sementes
          </Text>
          <Text style={styles.scoreText}>
            Jogador 2: {board[PLAYER2_STORE]} sementes
          </Text>
        </View>

        <View style={styles.boardContainer}>
          {/* Linha superior - Buracos do Jogador 2 (invertida) */}
          <View style={styles.playerRow}>
            <Text style={styles.playerLabel}>Jogador 2</Text>
            <View style={styles.pitsRow}>
              {PLAYER2_PITS.slice().reverse().map(pitIndex => renderPit(pitIndex))}
            </View>
          </View>

          {/* Linha dos Kalahs */}
          <View style={styles.storesRow}>
            {renderPit(PLAYER2_STORE)}
            {renderPit(PLAYER1_STORE)}
          </View>

          {/* Linha inferior - Buracos do Jogador 1 */}
          <View style={styles.playerRow}>
            <Text style={styles.playerLabel}>Jogador 1</Text>
            <View style={styles.pitsRow}>
              {PLAYER1_PITS.map(pitIndex => renderPit(pitIndex))}
            </View>
          </View>
        </View>

        <View style={styles.instructions}>
          <Text style={styles.instructionText}>
            • Clique em um buraco com sementes para distribuí-las
          </Text>
          <Text style={styles.instructionText}>
            • Capture sementes caindo em buraco vazio próprio
          </Text>
          <Text style={styles.instructionText}>
            • Jogue novamente se a última semente cair no seu kalah
          </Text>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 15,
  },
  playerTurn: {
    fontSize: 18,
    color: '#FFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  gameOverContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  winnerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 10,
  },
  resetButton: {
    backgroundColor: '#32CD32',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  resetButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 15,
  },
  scoreText: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: 'bold',
  },
  boardContainer: {
    backgroundColor: '#8B4513',
    padding: 15,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: '#5D2F0C',
  },
  playerRow: {
    alignItems: 'center',
    marginVertical: 5,
  },
  playerLabel: {
    fontSize: 12,
    color: '#FFD700',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  pitsRow: {
    flexDirection: 'row',
  },
  storesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginVertical: 10,
  },
  pit: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#D2B48C',
    margin: 3,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#A0522D',
    position: 'relative',
  },
  store: {
    width: 70,
    height: 100,
    borderRadius: 35,
    backgroundColor: '#DEB887',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#8B7355',
    position: 'relative',
  },
  player1Store: {
    borderColor: '#FF6B35',
  },
  player2Store: {
    borderColor: '#4ECDC4',
  },
  clickablePit: {
    borderColor: '#FFD700',
    backgroundColor: '#F0E68C',
  },
  lastMovePit: {
    borderColor: '#FF4500',
    borderWidth: 3,
  },
  pitText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    zIndex: 2,
  },
  storeText: {
    fontSize: 20,
    color: '#000',
  },
  storeLabel: {
    position: 'absolute',
    bottom: 5,
    fontSize: 10,
    fontWeight: 'bold',
    color: '#666',
  },
  seedsContainer: {
    position: 'absolute',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    width: '90%',
    height: '90%',
  },
  seed: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#8B4513',
    margin: 1,
  },
  moreSeedsText: {
    fontSize: 8,
    color: '#654321',
    fontWeight: 'bold',
  },
  instructions: {
    marginTop: 15,
    paddingHorizontal: 20,
  },
  instructionText: {
    fontSize: 11,
    color: '#CCC',
    textAlign: 'center',
    marginBottom: 3,
  },
});

export default MancalaGameScreen;

