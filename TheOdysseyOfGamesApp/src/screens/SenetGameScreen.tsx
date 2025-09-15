import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground, Alert } from 'react-native';

const BOARD_SIZE = 30; // 3 linhas x 10 colunas
const PIECES_PER_PLAYER = 5;

// Casas especiais do Senet
const SPECIAL_SQUARES = {
  15: 'house_of_rebirth', // Casa do Renascimento
  26: 'house_of_water', // Casa da Água (perigosa)
  27: 'house_of_three_truths', // Casa das Três Verdades
  28: 'house_of_re_atoum', // Casa de Rá-Atum
  29: 'house_of_horus' // Casa de Hórus (vitória)
};

// Dados do Senet (bastões com lados planos e curvos)
const throwSticks = () => {
  const sticks = Array(4).fill(0).map(() => Math.random() > 0.5 ? 1 : 0);
  const flatSides = sticks.reduce((sum, stick) => sum + stick, 0);
  
  // Regras tradicionais do Senet para movimento
  switch (flatSides) {
    case 0: return 5; // Todos curvos = 5 + joga novamente
    case 1: return 1;
    case 2: return 2;
    case 3: return 3;
    case 4: return 4; // Todos planos = 4 + joga novamente
    default: return 1;
  }
};

function SenetGameScreen() {
  const [board, setBoard] = useState(() => {
    const initialBoard = Array(BOARD_SIZE).fill(null);
    // Posições iniciais alternadas
    for (let i = 0; i < 10; i++) {
      if (i % 2 === 0 && i / 2 < PIECES_PER_PLAYER) {
        initialBoard[i] = 1; // Jogador 1
      } else if (i % 2 === 1 && Math.floor(i / 2) < PIECES_PER_PLAYER) {
        initialBoard[i] = 2; // Jogador 2
      }
    }
    return initialBoard;
  });
  
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [selectedPiece, setSelectedPiece] = useState(null);
  const [diceValue, setDiceValue] = useState(0);
  const [canMove, setCanMove] = useState(false);
  const [gameStatus, setGameStatus] = useState('playing'); // 'playing', 'won'
  const [winner, setWinner] = useState(null);
  const [playAgain, setPlayAgain] = useState(false);

  // Função para calcular o caminho do Senet (serpentina)
  const getLinearPosition = (index) => {
    const row = Math.floor(index / 10);
    const col = index % 10;
    
    if (row % 2 === 0) {
      // Linhas pares: esquerda para direita
      return row * 10 + col;
    } else {
      // Linhas ímpares: direita para esquerda
      return row * 10 + (9 - col);
    }
  };

  const getBoardPosition = (linearPos) => {
    const row = Math.floor(linearPos / 10);
    let col;
    
    if (row % 2 === 0) {
      col = linearPos % 10;
    } else {
      col = 9 - (linearPos % 10);
    }
    
    return row * 10 + col;
  };

  const rollDice = () => {
    const value = throwSticks();
    setDiceValue(value);
    setCanMove(true);
    
    // Verifica se o jogador pode jogar novamente
    if (value === 4 || value === 5) {
      setPlayAgain(true);
    } else {
      setPlayAgain(false);
    }
  };

  const isValidMove = (fromIndex, toIndex, steps) => {
    const fromLinear = getLinearPosition(fromIndex);
    const toLinear = fromLinear + steps;
    
    // Não pode mover para trás (exceto em casas especiais)
    if (toLinear < fromLinear) return false;
    
    // Não pode sair do tabuleiro (exceto na última casa)
    if (toLinear >= BOARD_SIZE) {
      // Só pode sair se estiver nas últimas casas
      return fromLinear >= 25;
    }
    
    const calculatedToIndex = getBoardPosition(toLinear);
    return calculatedToIndex === toIndex;
  };

  const canCapture = (fromIndex, toIndex) => {
    const piece = board[toIndex];
    if (!piece || piece === currentPlayer) return false;
    
    // Não pode capturar peças protegidas (duas peças adjacentes do mesmo jogador)
    const toLinear = getLinearPosition(toIndex);
    const nextPos = getBoardPosition(toLinear + 1);
    const prevPos = getBoardPosition(toLinear - 1);
    
    if (nextPos < BOARD_SIZE && board[nextPos] === piece) return false;
    if (prevPos >= 0 && board[prevPos] === piece) return false;
    
    return true;
  };

  const handleSpecialSquare = (index, player) => {
    const special = SPECIAL_SQUARES[index];
    
    switch (special) {
      case 'house_of_water':
        // Peça volta para a casa 15 (renascimento)
        Alert.alert('Casa da Água!', 'Sua peça foi enviada de volta para a Casa do Renascimento!');
        return 15;
      case 'house_of_three_truths':
        // Precisa tirar exatamente 3 para sair
        Alert.alert('Casa das Três Verdades', 'Você precisa tirar exatamente 3 para continuar!');
        break;
      case 'house_of_re_atoum':
        // Precisa tirar exatamente 2 para sair
        Alert.alert('Casa de Rá-Atum', 'Você precisa tirar exatamente 2 para continuar!');
        break;
      case 'house_of_horus':
        // Vitória!
        Alert.alert('Casa de Hórus!', 'Peça removida do tabuleiro!');
        return -1; // Remove do tabuleiro
    }
    
    return index;
  };

  const handlePressSquare = (index) => {
    if (!canMove) {
      Alert.alert('Role os dados primeiro!');
      return;
    }

    if (selectedPiece === null) {
      // Selecionar peça
      if (board[index] === currentPlayer) {
        setSelectedPiece(index);
      } else {
        Alert.alert('Selecione uma de suas peças!');
      }
    } else {
      // Mover peça
      if (index === selectedPiece) {
        setSelectedPiece(null); // Desseleciona
        return;
      }

      const fromLinear = getLinearPosition(selectedPiece);
      const toLinear = fromLinear + diceValue;
      
      // Verifica se está tentando sair do tabuleiro
      if (toLinear >= BOARD_SIZE) {
        if (fromLinear >= 25) {
          // Pode sair do tabuleiro
          const newBoard = [...board];
          newBoard[selectedPiece] = null;
          setBoard(newBoard);
          
          // Verifica vitória
          const remainingPieces = newBoard.filter(piece => piece === currentPlayer).length;
          if (remainingPieces === 0) {
            setGameStatus('won');
            setWinner(currentPlayer);
            Alert.alert('Vitória!', `Jogador ${currentPlayer} venceu!`);
            return;
          }
          
          setSelectedPiece(null);
          setCanMove(false);
          
          if (!playAgain) {
            setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
          }
          return;
        } else {
          Alert.alert('Movimento inválido!', 'Você só pode sair do tabuleiro a partir da casa 26!');
          return;
        }
      }

      const targetIndex = getBoardPosition(toLinear);
      
      if (!isValidMove(selectedPiece, targetIndex, diceValue)) {
        Alert.alert('Movimento inválido!');
        return;
      }

      // Verifica se a casa está ocupada
      if (board[targetIndex] !== null) {
        if (board[targetIndex] === currentPlayer) {
          Alert.alert('Casa ocupada por sua própria peça!');
          return;
        } else if (!canCapture(selectedPiece, targetIndex)) {
          Alert.alert('Não é possível capturar esta peça (está protegida)!');
          return;
        }
      }

      // Executa o movimento
      const newBoard = [...board];
      
      // Captura se necessário
      if (board[targetIndex] !== null && board[targetIndex] !== currentPlayer) {
        // Troca as peças de lugar (regra do Senet)
        newBoard[selectedPiece] = board[targetIndex];
        newBoard[targetIndex] = currentPlayer;
      } else {
        newBoard[targetIndex] = newBoard[selectedPiece];
        newBoard[selectedPiece] = null;
      }

      // Verifica casas especiais
      const finalPosition = handleSpecialSquare(targetIndex, currentPlayer);
      if (finalPosition === -1) {
        // Remove do tabuleiro
        newBoard[targetIndex] = null;
      } else if (finalPosition !== targetIndex) {
        // Move para nova posição
        newBoard[targetIndex] = null;
        newBoard[finalPosition] = currentPlayer;
      }

      setBoard(newBoard);
      setSelectedPiece(null);
      setCanMove(false);

      // Troca de jogador (se não jogar novamente)
      if (!playAgain) {
        setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
      }
    }
  };

  const renderSquare = (index) => {
    const piece = board[index];
    const isSelected = selectedPiece === index;
    const isSpecial = SPECIAL_SQUARES[index];
    const linearPos = getLinearPosition(index);
    
    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.square,
          isSelected && styles.selectedSquare,
          isSpecial && styles.specialSquare
        ]}
        onPress={() => handlePressSquare(index)}
      >
        <Text style={styles.positionText}>{linearPos + 1}</Text>
        {piece && (
          <View style={[styles.piece, piece === 1 ? styles.player1Piece : styles.player2Piece]}>
            <Text style={styles.pieceText}>{piece === 1 ? '●' : '○'}</Text>
          </View>
        )}
        {isSpecial && <Text style={styles.specialText}>✦</Text>}
      </TouchableOpacity>
    );
  };

  const resetGame = () => {
    const initialBoard = Array(BOARD_SIZE).fill(null);
    for (let i = 0; i < 10; i++) {
      if (i % 2 === 0 && i / 2 < PIECES_PER_PLAYER) {
        initialBoard[i] = 1;
      } else if (i % 2 === 1 && Math.floor(i / 2) < PIECES_PER_PLAYER) {
        initialBoard[i] = 2;
      }
    }
    setBoard(initialBoard);
    setCurrentPlayer(1);
    setSelectedPiece(null);
    setDiceValue(0);
    setCanMove(false);
    setGameStatus('playing');
    setWinner(null);
    setPlayAgain(false);
  };

  return (
    <ImageBackground source={require("../assets/background.jpg")} style={styles.background}>
      <View style={styles.container}>
        <Text style={styles.title}>🏺 Senet - Jogo dos Faraós</Text>
        
        {gameStatus === 'playing' ? (
          <>
            <Text style={styles.playerTurn}>
              Jogador {currentPlayer} {playAgain && '(Joga Novamente!)'}
            </Text>
            
            <View style={styles.diceContainer}>
              <TouchableOpacity style={styles.diceButton} onPress={rollDice} disabled={canMove}>
                <Text style={styles.diceButtonText}>
                  {diceValue > 0 ? `Dados: ${diceValue}` : 'Jogar Dados'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.gameOverContainer}>
            <Text style={styles.winnerText}>🏆 Jogador {winner} Venceu!</Text>
            <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
              <Text style={styles.resetButtonText}>Jogar Novamente</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.board}>
          {board.map((_, index) => renderSquare(index))}
        </View>

        <View style={styles.legend}>
          <Text style={styles.legendText}>✦ Casas Especiais</Text>
          <Text style={styles.legendText}>● Jogador 1  ○ Jogador 2</Text>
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
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 20,
    textAlign: 'center',
  },
  playerTurn: {
    fontSize: 18,
    color: '#FFF',
    marginBottom: 15,
    textAlign: 'center',
  },
  diceContainer: {
    marginBottom: 20,
  },
  diceButton: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  diceButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  board: {
    width: 320,
    height: 96,
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 3,
    borderColor: '#FFD700',
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
  },
  square: {
    width: 32,
    height: 32,
    borderWidth: 1,
    borderColor: '#8B4513',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#DEB887',
    position: 'relative',
  },
  selectedSquare: {
    backgroundColor: '#87CEEB',
    borderColor: '#4169E1',
    borderWidth: 2,
  },
  specialSquare: {
    backgroundColor: '#FFE4B5',
  },
  positionText: {
    position: 'absolute',
    top: 1,
    left: 2,
    fontSize: 8,
    color: '#654321',
    fontWeight: 'bold',
  },
  piece: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  player1Piece: {
    backgroundColor: '#8B0000',
    borderColor: '#FFF',
  },
  player2Piece: {
    backgroundColor: '#000080',
    borderColor: '#FFF',
  },
  pieceText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFF',
  },
  specialText: {
    position: 'absolute',
    bottom: 1,
    right: 2,
    fontSize: 8,
    color: '#FFD700',
  },
  gameOverContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  winnerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 15,
  },
  resetButton: {
    backgroundColor: '#32CD32',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
  legend: {
    marginTop: 15,
    alignItems: 'center',
  },
  legendText: {
    fontSize: 12,
    color: '#CCC',
    marginBottom: 2,
  },
});

export default SenetGameScreen;

