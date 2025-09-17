import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground, Alert } from 'react-native';

const BOARD_SIZE = 8;

// Peças do Chaturanga (ancestral do xadrez)
const PIECES = {
  // Jogador 1 (Branco)
  RAJA_1: '♔', // Rei (Raja)
  MANTRI_1: '♕', // Conselheiro (Mantri) - ancestral da Rainha
  RATHA_1: '♖', // Carruagem (Ratha) - Torre
  GAJA_1: '♗', // Elefante (Gaja) - Bispo
  ASHVA_1: '♘', // Cavalo (Ashva) - Cavalo
  PADATI_1: '♙', // Soldado (Padati) - Peão
  
  // Jogador 2 (Preto)
  RAJA_2: '♚', // Rei (Raja)
  MANTRI_2: '♛', // Conselheiro (Mantri)
  RATHA_2: '♜', // Carruagem (Ratha)
  GAJA_2: '♝', // Elefante (Gaja)
  ASHVA_2: '♞', // Cavalo (Ashva)
  PADATI_2: '♟', // Soldado (Padati)
};

// Configuração inicial do tabuleiro Chaturanga
const createInitialBoard = () => {
  const board = Array(64).fill(null);
  
  // Jogador 1 (branco) - linha inferior
  board[0] = 'RATHA_1';   // Torre
  board[1] = 'ASHVA_1';   // Cavalo
  board[2] = 'GAJA_1';    // Elefante
  board[3] = 'MANTRI_1';  // Conselheiro
  board[4] = 'RAJA_1';    // Rei
  board[5] = 'GAJA_1';    // Elefante
  board[6] = 'ASHVA_1';   // Cavalo
  board[7] = 'RATHA_1';   // Torre
  
  // Peões do jogador 1
  for (let i = 8; i < 16; i++) {
    board[i] = 'PADATI_1';
  }
  
  // Peões do jogador 2
  for (let i = 48; i < 56; i++) {
    board[i] = 'PADATI_2';
  }
  
  // Jogador 2 (preto) - linha superior
  board[56] = 'RATHA_2';   // Torre
  board[57] = 'ASHVA_2';   // Cavalo
  board[58] = 'GAJA_2';    // Elefante
  board[59] = 'MANTRI_2';  // Conselheiro
  board[60] = 'RAJA_2';    // Rei
  board[61] = 'GAJA_2';    // Elefante
  board[62] = 'ASHVA_2';   // Cavalo
  board[63] = 'RATHA_2';   // Torre
  
  return board;
};

function ChaturangaGameScreen() {
  const [board, setBoard] = useState(createInitialBoard());
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [possibleMoves, setPossibleMoves] = useState([]);
  const [gameEnded, setGameEnded] = useState(false);
  const [winner, setWinner] = useState(null);
  const [capturedPieces, setCapturedPieces] = useState({ 1: [], 2: [] });

  // Converte índice para coordenadas
  const indexToCoords = (index) => ({
    row: Math.floor(index / BOARD_SIZE),
    col: index % BOARD_SIZE
  });

  // Converte coordenadas para índice
  const coordsToIndex = (row, col) => row * BOARD_SIZE + col;

  // Verifica se as coordenadas estão dentro do tabuleiro
  const isValidCoord = (row, col) => row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;

  // Obtém o jogador dono da peça
  const getPieceOwner = (piece) => {
    if (!piece) return null;
    return piece.endsWith('_1') ? 1 : 2;
  };

  // Verifica se é peça do jogador atual
  const isCurrentPlayerPiece = (piece) => {
    return getPieceOwner(piece) === currentPlayer;
  };

  // Calcula movimentos possíveis para uma peça
  const calculatePossibleMoves = (fromIndex, piece) => {
    const moves = [];
    const { row, col } = indexToCoords(fromIndex);
    const pieceType = piece.split('_')[0];

    switch (pieceType) {
      case 'PADATI': // Soldado (Peão)
        const direction = currentPlayer === 1 ? 1 : -1; // Jogador 1 move para cima
        const newRow = row + direction;
        
        // Movimento para frente
        if (isValidCoord(newRow, col) && !board[coordsToIndex(newRow, col)]) {
          moves.push(coordsToIndex(newRow, col));
        }
        
        // Captura diagonal
        [-1, 1].forEach(dc => {
          const captureIndex = coordsToIndex(newRow, col + dc);
          if (isValidCoord(newRow, col + dc) && board[captureIndex] && 
              !isCurrentPlayerPiece(board[captureIndex])) {
            moves.push(captureIndex);
          }
        });
        break;

      case 'RATHA': // Carruagem (Torre)
        // Movimentos horizontais e verticais
        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
        directions.forEach(([dr, dc]) => {
          for (let i = 1; i < BOARD_SIZE; i++) {
            const newR = row + dr * i;
            const newC = col + dc * i;
            if (!isValidCoord(newR, newC)) break;
            
            const targetIndex = coordsToIndex(newR, newC);
            const targetPiece = board[targetIndex];
            
            if (!targetPiece) {
              moves.push(targetIndex);
            } else {
              if (!isCurrentPlayerPiece(targetPiece)) {
                moves.push(targetIndex); // Pode capturar
              }
              break; // Para aqui independente da peça
            }
          }
        });
        break;

      case 'GAJA': // Elefante (Bispo) - movimento diagonal
        const diagonals = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
        diagonals.forEach(([dr, dc]) => {
          for (let i = 1; i < BOARD_SIZE; i++) {
            const newR = row + dr * i;
            const newC = col + dc * i;
            if (!isValidCoord(newR, newC)) break;
            
            const targetIndex = coordsToIndex(newR, newC);
            const targetPiece = board[targetIndex];
            
            if (!targetPiece) {
              moves.push(targetIndex);
            } else {
              if (!isCurrentPlayerPiece(targetPiece)) {
                moves.push(targetIndex);
              }
              break;
            }
          }
        });
        break;

      case 'ASHVA': // Cavalo
        const knightMoves = [
          [-2, -1], [-2, 1], [-1, -2], [-1, 2],
          [1, -2], [1, 2], [2, -1], [2, 1]
        ];
        knightMoves.forEach(([dr, dc]) => {
          const newR = row + dr;
          const newC = col + dc;
          if (isValidCoord(newR, newC)) {
            const targetIndex = coordsToIndex(newR, newC);
            const targetPiece = board[targetIndex];
            if (!targetPiece || !isCurrentPlayerPiece(targetPiece)) {
              moves.push(targetIndex);
            }
          }
        });
        break;

      case 'MANTRI': // Conselheiro (movimento limitado da rainha)
        // Move apenas uma casa em qualquer direção
        const queenMoves = [
          [-1, -1], [-1, 0], [-1, 1],
          [0, -1],           [0, 1],
          [1, -1],  [1, 0],  [1, 1]
        ];
        queenMoves.forEach(([dr, dc]) => {
          const newR = row + dr;
          const newC = col + dc;
          if (isValidCoord(newR, newC)) {
            const targetIndex = coordsToIndex(newR, newC);
            const targetPiece = board[targetIndex];
            if (!targetPiece || !isCurrentPlayerPiece(targetPiece)) {
              moves.push(targetIndex);
            }
          }
        });
        break;

      case 'RAJA': // Rei
        // Move uma casa em qualquer direção
        const kingMoves = [
          [-1, -1], [-1, 0], [-1, 1],
          [0, -1],           [0, 1],
          [1, -1],  [1, 0],  [1, 1]
        ];
        kingMoves.forEach(([dr, dc]) => {
          const newR = row + dr;
          const newC = col + dc;
          if (isValidCoord(newR, newC)) {
            const targetIndex = coordsToIndex(newR, newC);
            const targetPiece = board[targetIndex];
            if (!targetPiece || !isCurrentPlayerPiece(targetPiece)) {
              moves.push(targetIndex);
            }
          }
        });
        break;
    }

    return moves;
  };

  // Verifica se o rei está em xeque
  const isKingInCheck = (board, player) => {
    const kingPiece = `RAJA_${player}`;
    const kingIndex = board.findIndex(piece => piece === kingPiece);
    if (kingIndex === -1) return false;

    // Verifica se alguma peça inimiga pode atacar o rei
    for (let i = 0; i < board.length; i++) {
      const piece = board[i];
      if (piece && getPieceOwner(piece) !== player) {
        const moves = calculatePossibleMoves(i, piece);
        if (moves.includes(kingIndex)) {
          return true;
        }
      }
    }
    return false;
  };

  // Verifica se o movimento é válido (não deixa o próprio rei em xeque)
  const isValidMove = (fromIndex, toIndex) => {
    const newBoard = [...board];
    const piece = newBoard[fromIndex];
    const capturedPiece = newBoard[toIndex];
    
    // Simula o movimento
    newBoard[toIndex] = piece;
    newBoard[fromIndex] = null;
    
    // Verifica se o próprio rei fica em xeque
    return !isKingInCheck(newBoard, currentPlayer);
  };

  const handleSquarePress = (index) => {
    if (gameEnded) return;

    if (selectedSquare === null) {
      // Selecionar peça
      const piece = board[index];
      if (piece && isCurrentPlayerPiece(piece)) {
        setSelectedSquare(index);
        const moves = calculatePossibleMoves(index, piece);
        setPossibleMoves(moves);
      }
    } else {
      // Tentar mover
      if (index === selectedSquare) {
        // Desseleciona
        setSelectedSquare(null);
        setPossibleMoves([]);
      } else if (possibleMoves.includes(index)) {
        // Movimento válido
        if (isValidMove(selectedSquare, index)) {
          makeMove(selectedSquare, index);
        } else {
          Alert.alert('Movimento Inválido', 'Este movimento deixaria seu rei em xeque!');
        }
      } else {
        // Seleciona nova peça se for do jogador atual
        const piece = board[index];
        if (piece && isCurrentPlayerPiece(piece)) {
          setSelectedSquare(index);
          const moves = calculatePossibleMoves(index, piece);
          setPossibleMoves(moves);
        } else {
          setSelectedSquare(null);
          setPossibleMoves([]);
        }
      }
    }
  };

  const makeMove = (fromIndex, toIndex) => {
    const newBoard = [...board];
    const piece = newBoard[fromIndex];
    const capturedPiece = newBoard[toIndex];
    
    // Captura peça se houver
    if (capturedPiece) {
      setCapturedPieces(prev => ({
        ...prev,
        [currentPlayer]: [...prev[currentPlayer], capturedPiece]
      }));
      
      // Verifica se capturou o rei (fim de jogo)
      if (capturedPiece.includes('RAJA')) {
        setGameEnded(true);
        setWinner(currentPlayer);
        Alert.alert('Vitória!', `Jogador ${currentPlayer} capturou o rei e venceu!`);
      }
    }
    
    // Move a peça
    newBoard[toIndex] = piece;
    newBoard[fromIndex] = null;
    
    setBoard(newBoard);
    setSelectedSquare(null);
    setPossibleMoves([]);
    
    // Verifica xeque-mate
    if (!gameEnded) {
      const nextPlayer = currentPlayer === 1 ? 2 : 1;
      if (isKingInCheck(newBoard, nextPlayer)) {
        Alert.alert('Xeque!', `Rei do Jogador ${nextPlayer} está em xeque!`);
      }
      setCurrentPlayer(nextPlayer);
    }
  };

  const resetGame = () => {
    setBoard(createInitialBoard());
    setCurrentPlayer(1);
    setSelectedSquare(null);
    setPossibleMoves([]);
    setGameEnded(false);
    setWinner(null);
    setCapturedPieces({ 1: [], 2: [] });
  };

  const renderSquare = (index) => {
    const piece = board[index];
    const { row, col } = indexToCoords(index);
    const isLight = (row + col) % 2 === 0;
    const isSelected = selectedSquare === index;
    const isPossibleMove = possibleMoves.includes(index);
    
    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.square,
          isLight ? styles.lightSquare : styles.darkSquare,
          isSelected && styles.selectedSquare,
          isPossibleMove && styles.possibleMoveSquare
        ]}
        onPress={() => handleSquarePress(index)}
      >
        {piece && (
          <Text style={styles.pieceText}>
            {PIECES[piece]}
          </Text>
        )}
        {isPossibleMove && !piece && <View style={styles.moveIndicator} />}
      </TouchableOpacity>
    );
  };

  return (
    <ImageBackground source={require("../assets/background.jpg")} style={styles.background}>
      <View style={styles.container}>
        <Text style={styles.title}>♛ Chaturanga - Ancestral do Xadrez</Text>
        
        {!gameEnded ? (
          <Text style={styles.playerTurn}>
            Turno do Jogador {currentPlayer} {currentPlayer === 1 ? '(Branco)' : '(Preto)'}
          </Text>
        ) : (
          <View style={styles.gameOverContainer}>
            <Text style={styles.winnerText}>🏆 Jogador {winner} Venceu!</Text>
            <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
              <Text style={styles.resetButtonText}>Nova Partida</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.capturedContainer}>
          <View style={styles.capturedSection}>
            <Text style={styles.capturedLabel}>Capturadas por P1:</Text>
            <Text style={styles.capturedPieces}>
              {capturedPieces[1].map(piece => PIECES[piece]).join(' ')}
            </Text>
          </View>
          <View style={styles.capturedSection}>
            <Text style={styles.capturedLabel}>Capturadas por P2:</Text>
            <Text style={styles.capturedPieces}>
              {capturedPieces[2].map(piece => PIECES[piece]).join(' ')}
            </Text>
          </View>
        </View>

        <View style={styles.board}>
          {board.map((_, index) => renderSquare(index))}
        </View>

        <View style={styles.legend}>
          <Text style={styles.legendTitle}>Peças do Chaturanga:</Text>
          <Text style={styles.legendText}>♔♚ Raja (Rei) • ♕♛ Mantri (Conselheiro)</Text>
          <Text style={styles.legendText}>♖♜ Ratha (Carruagem) • ♗♝ Gaja (Elefante)</Text>
          <Text style={styles.legendText}>♘♞ Ashva (Cavalo) • ♙♟ Padati (Soldado)</Text>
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
    padding: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 10,
    textAlign: 'center',
  },
  playerTurn: {
    fontSize: 16,
    color: '#FFF',
    marginBottom: 10,
  },
  gameOverContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  winnerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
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
  capturedContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 10,
  },
  capturedSection: {
    alignItems: 'center',
    flex: 1,
  },
  capturedLabel: {
    fontSize: 10,
    color: '#CCC',
    marginBottom: 2,
  },
  capturedPieces: {
    fontSize: 14,
    color: '#FFF',
    minHeight: 16,
  },
  board: {
    width: 320,
    height: 320,
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 2,
    borderColor: '#8B4513',
  },
  square: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  lightSquare: {
    backgroundColor: '#F0D9B5',
  },
  darkSquare: {
    backgroundColor: '#B58863',
  },
  selectedSquare: {
    backgroundColor: '#FFD700',
  },
  possibleMoveSquare: {
    backgroundColor: '#90EE90',
  },
  pieceText: {
    fontSize: 28,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  moveIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#32CD32',
    opacity: 0.7,
  },
  legend: {
    marginTop: 10,
    alignItems: 'center',
  },
  legendTitle: {
    fontSize: 12,
    color: '#FFD700',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  legendText: {
    fontSize: 10,
    color: '#CCC',
    textAlign: 'center',
    marginBottom: 2,
  },
});

export default ChaturangaGameScreen;

