import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground, Alert } from 'react-native';

// Tabuleiro Patolli em formato de cruz
const BOARD_LAYOUT = [
  // Braço superior (0-12)
  [6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6], [6, 7], [6, 8], [6, 9], [6, 10], [6, 11], [6, 12],
  // Braço direito (13-25)
  [7, 12], [8, 12], [9, 12], [10, 12], [11, 12], [12, 12], [13, 12], [14, 12], [15, 12], [16, 12], [17, 12], [18, 12], [18, 11],
  // Braço inferior (26-38)
  [18, 10], [18, 9], [18, 8], [18, 7], [18, 6], [18, 5], [18, 4], [18, 3], [18, 2], [18, 1], [18, 0], [17, 0], [16, 0],
  // Braço esquerdo (39-51)
  [15, 0], [14, 0], [13, 0], [12, 0], [11, 0], [10, 0], [9, 0], [8, 0], [7, 0], [6, 0], [5, 0], [4, 0], [3, 0]
];

// Casas especiais no Patolli
const SPECIAL_SQUARES = {
  6: 'temple', // Centro da cruz - templo
  19: 'temple', // Centro da cruz - templo
  32: 'temple', // Centro da cruz - templo
  45: 'temple', // Centro da cruz - templo
  12: 'safe', // Casas seguras
  25: 'safe',
  38: 'safe',
  51: 'safe'
};

const PIECES_PER_PLAYER = 6;
const TOTAL_SQUARES = 52;

function PatolliGameScreen() {
  const [board, setBoard] = useState(() => Array(TOTAL_SQUARES).fill(null));
  const [playerPieces, setPlayerPieces] = useState({
    1: Array(PIECES_PER_PLAYER).fill(-1), // -1 = fora do tabuleiro
    2: Array(PIECES_PER_PLAYER).fill(-1)
  });
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [diceRoll, setDiceRoll] = useState(0);
  const [canMove, setCanMove] = useState(false);
  const [selectedPiece, setSelectedPiece] = useState(null);
  const [gameEnded, setGameEnded] = useState(false);
  const [winner, setWinner] = useState(null);
  const [bets, setBets] = useState({ 1: 100, 2: 100 }); // Sistema de apostas
  const [roundBet, setRoundBet] = useState(10);

  // Rola os 5 feijões astecas
  const rollBeans = () => {
    if (canMove) {
      Alert.alert('Você já rolou!', 'Mova uma peça primeiro.');
      return;
    }

    // Simula 5 feijões com um lado marcado
    let markedSides = 0;
    for (let i = 0; i < 5; i++) {
      if (Math.random() > 0.5) {
        markedSides++;
      }
    }
    
    // Regras tradicionais do Patolli para movimento
    let movement = 0;
    switch (markedSides) {
      case 0: movement = 5; break; // Todos lisos = 5
      case 1: movement = 1; break;
      case 2: movement = 2; break;
      case 3: movement = 3; break;
      case 4: movement = 4; break;
      case 5: movement = 10; break; // Todos marcados = 10 + joga novamente
    }
    
    setDiceRoll(movement);
    setCanMove(true);
    
    if (markedSides === 5) {
      Alert.alert('Feijões Sagrados!', 'Todos os feijões caíram marcados! Você ganha 10 movimentos e joga novamente!');
    }
  };

  // Verifica se uma peça pode se mover
  const canPieceMove = (pieceIndex, player, steps) => {
    const currentPos = playerPieces[player][pieceIndex];
    
    // Peça fora do tabuleiro - pode entrar se rolar exatamente 1
    if (currentPos === -1) {
      return steps === 1;
    }
    
    // Verifica se pode mover sem sair do tabuleiro
    const newPos = currentPos + steps;
    if (newPos >= TOTAL_SQUARES) {
      // Só pode sair se for exatamente na última casa
      return newPos === TOTAL_SQUARES;
    }
    
    return true;
  };

  // Move uma peça
  const movePiece = (pieceIndex) => {
    if (!canMove) {
      Alert.alert('Role os feijões primeiro!');
      return;
    }

    if (!canPieceMove(pieceIndex, currentPlayer, diceRoll)) {
      Alert.alert('Movimento Inválido', 'Esta peça não pode se mover com este resultado.');
      return;
    }

    const currentPos = playerPieces[currentPlayer][pieceIndex];
    let newPos = currentPos === -1 ? 0 : currentPos + diceRoll;
    
    // Verifica se saiu do tabuleiro (vitória da peça)
    if (newPos >= TOTAL_SQUARES) {
      newPos = TOTAL_SQUARES; // Marca como finalizada
      Alert.alert('Peça Finalizada!', 'Uma de suas peças completou o circuito!');
    }

    // Atualiza posição da peça
    const newPlayerPieces = { ...playerPieces };
    
    // Remove peça da posição anterior
    if (currentPos !== -1 && currentPos < TOTAL_SQUARES) {
      const newBoard = [...board];
      newBoard[currentPos] = null;
      setBoard(newBoard);
    }
    
    newPlayerPieces[currentPlayer][pieceIndex] = newPos;
    
    // Coloca peça na nova posição (se não saiu do tabuleiro)
    if (newPos < TOTAL_SQUARES) {
      const newBoard = [...board];
      
      // Verifica captura
      if (newBoard[newPos] !== null && newBoard[newPos] !== currentPlayer) {
        const capturedPlayer = newBoard[newPos];
        
        // Encontra a peça capturada e a remove do tabuleiro
        for (let i = 0; i < PIECES_PER_PLAYER; i++) {
          if (newPlayerPieces[capturedPlayer][i] === newPos) {
            newPlayerPieces[capturedPlayer][i] = -1;
            
            // Sistema de apostas - ganha aposta do oponente
            const captureReward = roundBet;
            setBets(prev => ({
              ...prev,
              [currentPlayer]: prev[currentPlayer] + captureReward,
              [capturedPlayer]: prev[capturedPlayer] - captureReward
            }));
            
            Alert.alert('Captura!', `Você capturou uma peça e ganhou ${captureReward} pontos de aposta!`);
            break;
          }
        }
      }
      
      newBoard[newPos] = currentPlayer;
      setBoard(newBoard);
      
      // Verifica casa especial
      if (SPECIAL_SQUARES[newPos]) {
        handleSpecialSquare(newPos);
      }
    }
    
    setPlayerPieces(newPlayerPieces);
    
    // Verifica vitória
    const finishedPieces = newPlayerPieces[currentPlayer].filter(pos => pos === TOTAL_SQUARES).length;
    if (finishedPieces === PIECES_PER_PLAYER) {
      setGameEnded(true);
      setWinner(currentPlayer);
      
      const finalReward = bets[currentPlayer === 1 ? 2 : 1];
      setBets(prev => ({
        ...prev,
        [currentPlayer]: prev[currentPlayer] + finalReward,
        [currentPlayer === 1 ? 2 : 1]: 0
      }));
      
      Alert.alert('Vitória!', `Jogador ${currentPlayer} venceu e ganhou todas as apostas!`);
      return;
    }
    
    setCanMove(false);
    setSelectedPiece(null);
    
    // Troca de jogador (exceto se rolou 5 feijões marcados)
    if (diceRoll !== 10) {
      setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
    }
  };

  const handleSpecialSquare = (position) => {
    const special = SPECIAL_SQUARES[position];
    
    switch (special) {
      case 'temple':
        Alert.alert('Casa do Templo!', 'Você está protegido nesta casa sagrada!');
        // Ganha pontos extras
        setBets(prev => ({
          ...prev,
          [currentPlayer]: prev[currentPlayer] + 5
        }));
        break;
      case 'safe':
        Alert.alert('Casa Segura!', 'Você está protegido de capturas nesta casa!');
        break;
    }
  };

  const resetGame = () => {
    setBoard(Array(TOTAL_SQUARES).fill(null));
    setPlayerPieces({
      1: Array(PIECES_PER_PLAYER).fill(-1),
      2: Array(PIECES_PER_PLAYER).fill(-1)
    });
    setCurrentPlayer(1);
    setDiceRoll(0);
    setCanMove(false);
    setSelectedPiece(null);
    setGameEnded(false);
    setWinner(null);
    setBets({ 1: 100, 2: 100 });
  };

  const renderSquare = (index) => {
    const piece = board[index];
    const isSpecial = SPECIAL_SQUARES[index];
    const [row, col] = BOARD_LAYOUT[index];
    
    return (
      <View
        key={index}
        style={[
          styles.square,
          { position: 'absolute', left: col * 15, top: row * 15 },
          isSpecial === 'temple' && styles.templeSquare,
          isSpecial === 'safe' && styles.safeSquare
        ]}
      >
        {piece && (
          <View style={[
            styles.piece,
            piece === 1 ? styles.player1Piece : styles.player2Piece
          ]}>
            <Text style={styles.pieceText}>{piece}</Text>
          </View>
        )}
        {isSpecial === 'temple' && <Text style={styles.specialText}>🏛️</Text>}
        {isSpecial === 'safe' && <Text style={styles.specialText}>🛡️</Text>}
      </View>
    );
  };

  const renderPieceSelector = () => {
    const pieces = playerPieces[currentPlayer];
    
    return (
      <View style={styles.pieceSelector}>
        <Text style={styles.pieceSelectorTitle}>Escolha uma peça para mover:</Text>
        <View style={styles.pieceButtons}>
          {pieces.map((position, index) => {
            const canMove = canPieceMove(index, currentPlayer, diceRoll);
            const isFinished = position === TOTAL_SQUARES;
            
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.pieceButton,
                  !canMove && styles.disabledPieceButton,
                  isFinished && styles.finishedPieceButton
                ]}
                onPress={() => movePiece(index)}
                disabled={!canMove || isFinished}
              >
                <Text style={styles.pieceButtonText}>
                  {isFinished ? '✓' : position === -1 ? 'Fora' : position + 1}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <ImageBackground source={require("../assets/background.jpg")} style={styles.background}>
      <View style={styles.container}>
        <Text style={styles.title}>🎲 Patolli - Jogo Asteca</Text>
        
        {!gameEnded ? (
          <>
            <Text style={styles.playerTurn}>
              Jogador {currentPlayer} {diceRoll === 10 && '(Joga Novamente!)'}
            </Text>
            
            <View style={styles.betsContainer}>
              <Text style={styles.betText}>Apostas - P1: {bets[1]} | P2: {bets[2]}</Text>
              <Text style={styles.betText}>Aposta da rodada: {roundBet}</Text>
            </View>
          </>
        ) : (
          <View style={styles.gameOverContainer}>
            <Text style={styles.winnerText}>🏆 Jogador {winner} Venceu!</Text>
            <Text style={styles.finalBetText}>Ganhou {bets[winner]} pontos!</Text>
            <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
              <Text style={styles.resetButtonText}>Nova Partida</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.boardContainer}>
          <View style={styles.board}>
            {board.map((_, index) => renderSquare(index))}
          </View>
        </View>

        {!gameEnded && (
          <>
            <View style={styles.diceContainer}>
              <TouchableOpacity 
                style={[styles.rollButton, canMove && styles.disabledButton]} 
                onPress={rollBeans}
                disabled={canMove}
              >
                <Text style={styles.rollButtonText}>
                  {diceRoll > 0 ? `Feijões: ${diceRoll}` : 'Rolar Feijões'}
                </Text>
              </TouchableOpacity>
            </View>

            {canMove && renderPieceSelector()}
          </>
        )}

        <View style={styles.instructions}>
          <Text style={styles.instructionText}>• Role 5 feijões astecas para mover</Text>
          <Text style={styles.instructionText}>• Capture peças inimigas para ganhar apostas</Text>
          <Text style={styles.instructionText}>• Casas especiais: 🏛️ Templo (proteção) 🛡️ Segura</Text>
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
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 10,
  },
  playerTurn: {
    fontSize: 16,
    color: '#FFF',
    marginBottom: 10,
  },
  betsContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  betText: {
    fontSize: 12,
    color: '#90EE90',
    fontWeight: 'bold',
  },
  gameOverContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  winnerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 5,
  },
  finalBetText: {
    fontSize: 14,
    color: '#90EE90',
    marginBottom: 10,
  },
  resetButton: {
    backgroundColor: '#32CD32',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  resetButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  boardContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  board: {
    width: 300,
    height: 300,
    backgroundColor: '#8B4513',
    borderRadius: 10,
    borderWidth: 3,
    borderColor: '#D2691E',
    position: 'relative',
  },
  square: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#DEB887',
    borderWidth: 1,
    borderColor: '#8B7355',
    justifyContent: 'center',
    alignItems: 'center',
  },
  templeSquare: {
    backgroundColor: '#FFD700',
    borderColor: '#FFA500',
  },
  safeSquare: {
    backgroundColor: '#90EE90',
    borderColor: '#32CD32',
  },
  piece: {
    width: 12,
    height: 12,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  player1Piece: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF4500',
  },
  player2Piece: {
    backgroundColor: '#4ECDC4',
    borderColor: '#20B2AA',
  },
  pieceText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFF',
  },
  specialText: {
    position: 'absolute',
    fontSize: 8,
  },
  diceContainer: {
    marginBottom: 15,
  },
  rollButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  disabledButton: {
    backgroundColor: '#666',
  },
  rollButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  pieceSelector: {
    alignItems: 'center',
    marginBottom: 15,
  },
  pieceSelectorTitle: {
    fontSize: 12,
    color: '#FFF',
    marginBottom: 8,
  },
  pieceButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  pieceButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 4,
    margin: 2,
    minWidth: 40,
  },
  disabledPieceButton: {
    backgroundColor: '#666',
  },
  finishedPieceButton: {
    backgroundColor: '#FFD700',
  },
  pieceButtonText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  instructions: {
    alignItems: 'center',
    marginTop: 10,
  },
  instructionText: {
    fontSize: 10,
    color: '#CCC',
    textAlign: 'center',
    marginBottom: 2,
  },
});

export default PatolliGameScreen;

