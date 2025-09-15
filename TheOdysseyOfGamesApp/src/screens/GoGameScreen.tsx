import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground, Alert } from 'react-native';

const BOARD_SIZE = 9; // Tabuleiro 9x9 para iniciantes
const EMPTY = 0;
const BLACK = 1;
const WHITE = 2;

function GoGameScreen() {
  const [board, setBoard] = useState(() => Array(BOARD_SIZE * BOARD_SIZE).fill(EMPTY));
  const [currentPlayer, setCurrentPlayer] = useState(BLACK);
  const [capturedStones, setCapturedStones] = useState({ [BLACK]: 0, [WHITE]: 0 });
  const [gameEnded, setGameEnded] = useState(false);
  const [passCount, setPassCount] = useState(0);
  const [territory, setTerritory] = useState({ [BLACK]: 0, [WHITE]: 0 });
  const [koPosition, setKoPosition] = useState(null); // Regra do Ko

  // Converte índice linear para coordenadas x,y
  const indexToCoords = (index) => ({
    x: index % BOARD_SIZE,
    y: Math.floor(index / BOARD_SIZE)
  });

  // Converte coordenadas x,y para índice linear
  const coordsToIndex = (x, y) => y * BOARD_SIZE + x;

  // Verifica se as coordenadas estão dentro do tabuleiro
  const isValidCoord = (x, y) => x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE;

  // Obtém vizinhos adjacentes (não diagonais)
  const getNeighbors = (index) => {
    const { x, y } = indexToCoords(index);
    const neighbors = [];
    
    const directions = [
      { dx: 0, dy: -1 }, // cima
      { dx: 1, dy: 0 },  // direita
      { dx: 0, dy: 1 },  // baixo
      { dx: -1, dy: 0 }  // esquerda
    ];

    directions.forEach(({ dx, dy }) => {
      const newX = x + dx;
      const newY = y + dy;
      if (isValidCoord(newX, newY)) {
        neighbors.push(coordsToIndex(newX, newY));
      }
    });

    return neighbors;
  };

  // Encontra grupo conectado de pedras da mesma cor
  const getGroup = (index, board) => {
    const color = board[index];
    if (color === EMPTY) return [];

    const group = new Set();
    const stack = [index];

    while (stack.length > 0) {
      const current = stack.pop();
      if (group.has(current)) continue;
      
      group.add(current);
      
      getNeighbors(current).forEach(neighbor => {
        if (board[neighbor] === color && !group.has(neighbor)) {
          stack.push(neighbor);
        }
      });
    }

    return Array.from(group);
  };

  // Conta liberdades (espaços vazios adjacentes) de um grupo
  const countLiberties = (group, board) => {
    const liberties = new Set();
    
    group.forEach(position => {
      getNeighbors(position).forEach(neighbor => {
        if (board[neighbor] === EMPTY) {
          liberties.add(neighbor);
        }
      });
    });

    return liberties.size;
  };

  // Remove grupos capturados (sem liberdades)
  const removeCapturedGroups = (board, opponentColor) => {
    const newBoard = [...board];
    let capturedCount = 0;
    const capturedPositions = [];

    for (let i = 0; i < board.length; i++) {
      if (board[i] === opponentColor) {
        const group = getGroup(i, board);
        if (countLiberties(group, board) === 0) {
          group.forEach(pos => {
            newBoard[pos] = EMPTY;
            capturedPositions.push(pos);
          });
          capturedCount += group.length;
        }
      }
    }

    return { newBoard, capturedCount, capturedPositions };
  };

  // Verifica se o movimento é suicida (grupo ficaria sem liberdades)
  const isSuicideMove = (index, color, board) => {
    const testBoard = [...board];
    testBoard[index] = color;
    
    const group = getGroup(index, testBoard);
    const liberties = countLiberties(group, testBoard);
    
    // Movimento é suicida se o grupo não tem liberdades E não captura nenhum oponente
    if (liberties === 0) {
      const opponentColor = color === BLACK ? WHITE : BLACK;
      const { capturedCount } = removeCapturedGroups(testBoard, opponentColor);
      return capturedCount === 0;
    }
    
    return false;
  };

  // Verifica regra do Ko (não pode repetir posição imediatamente anterior)
  const violatesKoRule = (index, color, board) => {
    if (!koPosition) return false;
    
    const testBoard = [...board];
    testBoard[index] = color;
    
    const opponentColor = color === BLACK ? WHITE : BLACK;
    const { newBoard, capturedPositions } = removeCapturedGroups(testBoard, opponentColor);
    
    // Viola Ko se capturou exatamente uma pedra na posição Ko
    return capturedPositions.length === 1 && capturedPositions[0] === koPosition;
  };

  // Calcula território no final do jogo
  const calculateTerritory = (board) => {
    const visited = new Set();
    const territories = { [BLACK]: 0, [WHITE]: 0, neutral: 0 };

    for (let i = 0; i < board.length; i++) {
      if (board[i] === EMPTY && !visited.has(i)) {
        const territory = [];
        const stack = [i];
        const surroundingColors = new Set();

        // Encontra território vazio conectado
        while (stack.length > 0) {
          const current = stack.pop();
          if (visited.has(current)) continue;
          
          visited.add(current);
          territory.push(current);

          getNeighbors(current).forEach(neighbor => {
            if (board[neighbor] === EMPTY && !visited.has(neighbor)) {
              stack.push(neighbor);
            } else if (board[neighbor] !== EMPTY) {
              surroundingColors.add(board[neighbor]);
            }
          });
        }

        // Determina de quem é o território
        if (surroundingColors.size === 1) {
          const owner = Array.from(surroundingColors)[0];
          territories[owner] += territory.length;
        } else {
          territories.neutral += territory.length;
        }
      }
    }

    return territories;
  };

  const handlePlaceStone = (index) => {
    if (gameEnded) return;
    if (board[index] !== EMPTY) {
      Alert.alert('Movimento Inválido', 'Esta posição já está ocupada!');
      return;
    }

    // Verifica movimento suicida
    if (isSuicideMove(index, currentPlayer, board)) {
      Alert.alert('Movimento Inválido', 'Movimento suicida não é permitido!');
      return;
    }

    // Verifica regra do Ko
    if (violatesKoRule(index, currentPlayer, board)) {
      Alert.alert('Movimento Inválido', 'Viola a regra do Ko!');
      return;
    }

    // Executa o movimento
    const newBoard = [...board];
    newBoard[index] = currentPlayer;

    // Remove grupos capturados do oponente
    const opponentColor = currentPlayer === BLACK ? WHITE : BLACK;
    const { newBoard: finalBoard, capturedCount, capturedPositions } = removeCapturedGroups(newBoard, opponentColor);

    // Atualiza Ko position se capturou exatamente uma pedra
    setKoPosition(capturedPositions.length === 1 ? capturedPositions[0] : null);

    // Atualiza estado
    setBoard(finalBoard);
    setCapturedStones(prev => ({
      ...prev,
      [currentPlayer]: prev[currentPlayer] + capturedCount
    }));

    setCurrentPlayer(opponentColor);
    setPassCount(0); // Reset pass count
  };

  const handlePass = () => {
    if (gameEnded) return;
    
    const newPassCount = passCount + 1;
    setPassCount(newPassCount);

    if (newPassCount >= 2) {
      // Ambos jogadores passaram, fim de jogo
      endGame();
    } else {
      setCurrentPlayer(currentPlayer === BLACK ? WHITE : BLACK);
      Alert.alert('Pass', `Jogador ${currentPlayer === BLACK ? 'Preto' : 'Branco'} passou a vez.`);
    }
  };

  const endGame = () => {
    setGameEnded(true);
    const territories = calculateTerritory(board);
    
    // Pontuação: território + capturas
    const blackScore = territories[BLACK] + capturedStones[BLACK];
    const whiteScore = territories[WHITE] + capturedStones[WHITE] + 6.5; // Komi para branco
    
    setTerritory(territories);
    
    const winner = blackScore > whiteScore ? 'Preto' : 'Branco';
    const margin = Math.abs(blackScore - whiteScore).toFixed(1);
    
    Alert.alert(
      'Fim de Jogo!',
      `Preto: ${blackScore.toFixed(1)} pontos\nBranco: ${whiteScore.toFixed(1)} pontos\n\nVencedor: ${winner} por ${margin} pontos`
    );
  };

  const resetGame = () => {
    setBoard(Array(BOARD_SIZE * BOARD_SIZE).fill(EMPTY));
    setCurrentPlayer(BLACK);
    setCapturedStones({ [BLACK]: 0, [WHITE]: 0 });
    setGameEnded(false);
    setPassCount(0);
    setTerritory({ [BLACK]: 0, [WHITE]: 0 });
    setKoPosition(null);
  };

  const renderIntersection = (index) => {
    const stone = board[index];
    const { x, y } = indexToCoords(index);
    
    // Pontos especiais (hoshi) em tabuleiro 9x9
    const isHoshi = (x === 2 && y === 2) || (x === 6 && y === 2) || 
                   (x === 2 && y === 6) || (x === 6 && y === 6) || 
                   (x === 4 && y === 4);

    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.intersection,
          x === 0 && styles.leftBorder,
          x === BOARD_SIZE - 1 && styles.rightBorder,
          y === 0 && styles.topBorder,
          y === BOARD_SIZE - 1 && styles.bottomBorder
        ]}
        onPress={() => handlePlaceStone(index)}
        disabled={gameEnded}
      >
        {isHoshi && <View style={styles.hoshi} />}
        {stone === BLACK && <View style={styles.blackStone} />}
        {stone === WHITE && <View style={styles.whiteStone} />}
        {index === koPosition && <View style={styles.koMarker} />}
      </TouchableOpacity>
    );
  };

  return (
    <ImageBackground source={require("../assets/background.jpg")} style={styles.background}>
      <View style={styles.container}>
        <Text style={styles.title}>⚫ Go - Weiqi</Text>
        
        {!gameEnded ? (
          <Text style={styles.playerTurn}>
            Turno: {currentPlayer === BLACK ? 'Preto ●' : 'Branco ○'}
          </Text>
        ) : (
          <Text style={styles.gameEndText}>Jogo Finalizado</Text>
        )}

        <View style={styles.scoreContainer}>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Preto ●</Text>
            <Text style={styles.scoreValue}>Capturas: {capturedStones[BLACK]}</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Branco ○</Text>
            <Text style={styles.scoreValue}>Capturas: {capturedStones[WHITE]}</Text>
          </View>
        </View>

        <View style={styles.board}>
          {board.map((_, index) => renderIntersection(index))}
        </View>

        <View style={styles.controls}>
          {!gameEnded ? (
            <TouchableOpacity style={styles.passButton} onPress={handlePass}>
              <Text style={styles.passButtonText}>Passar</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
              <Text style={styles.resetButtonText}>Nova Partida</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.info}>
          <Text style={styles.infoText}>Passes consecutivos: {passCount}/2</Text>
          {koPosition !== null && (
            <Text style={styles.infoText}>Ko ativo na posição {koPosition + 1}</Text>
          )}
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 10,
  },
  playerTurn: {
    fontSize: 18,
    color: '#FFF',
    marginBottom: 10,
  },
  gameEndText: {
    fontSize: 18,
    color: '#FFD700',
    marginBottom: 10,
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 15,
  },
  scoreItem: {
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: 'bold',
  },
  scoreValue: {
    fontSize: 12,
    color: '#CCC',
  },
  board: {
    width: 360,
    height: 360,
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#D2B48C',
    borderWidth: 2,
    borderColor: '#8B4513',
  },
  intersection: {
    width: 40,
    height: 40,
    borderWidth: 0.5,
    borderColor: '#8B4513',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  leftBorder: {
    borderLeftWidth: 2,
  },
  rightBorder: {
    borderRightWidth: 2,
  },
  topBorder: {
    borderTopWidth: 2,
  },
  bottomBorder: {
    borderBottomWidth: 2,
  },
  hoshi: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#8B4513',
    position: 'absolute',
  },
  blackStone: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#000',
    borderWidth: 1,
    borderColor: '#333',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  whiteStone: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#DDD',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  koMarker: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF0000',
  },
  controls: {
    marginTop: 15,
    flexDirection: 'row',
  },
  passButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  passButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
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
  info: {
    marginTop: 10,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 12,
    color: '#CCC',
    marginBottom: 2,
  },
});

export default GoGameScreen;

