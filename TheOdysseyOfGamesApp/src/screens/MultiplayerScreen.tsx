import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  Switch,
} from 'react-native';

interface GameRoom {
  id: string;
  name: string;
  game: string;
  players: number;
  max_players: number;
  spectators: number;
  status: 'waiting' | 'playing' | 'finished';
  created_at: string;
  is_private: boolean;
}

const MultiplayerScreen = ({ navigation }: any) => {
  const [activeTab, setActiveTab] = useState<'browse' | 'create'>('browse');
  const [gameRooms, setGameRooms] = useState<GameRoom[]>([]);
  const [selectedGame, setSelectedGame] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoom, setNewRoom] = useState({
    name: '',
    game: 'Senet',
    max_players: 2,
    password: '',
    is_private: false,
  });

  const games = [
    'Senet', 'Go', 'Mancala', 'Chaturanga', 'Patolli', 
    'Hanafuda', 'Nine Men\'s Morris', 'Hnefatafl', 'Pachisi'
  ];

  useEffect(() => {
    loadGameRooms();
  }, [selectedGame, statusFilter]);

  const loadGameRooms = async () => {
    try {
      // Simulação de dados - em produção faria chamada para API
      const mockRooms: GameRoom[] = [
        {
          id: 'room_1',
          name: 'Batalha Épica de Senet',
          game: 'Senet',
          players: 1,
          max_players: 2,
          spectators: 3,
          status: 'waiting',
          created_at: new Date().toISOString(),
          is_private: false,
        },
        {
          id: 'room_2',
          name: 'Mestres do Go',
          game: 'Go',
          players: 2,
          max_players: 2,
          spectators: 8,
          status: 'playing',
          created_at: new Date(Date.now() - 300000).toISOString(),
          is_private: false,
        },
        {
          id: 'room_3',
          name: 'Torneio de Mancala',
          game: 'Mancala',
          players: 1,
          max_players: 4,
          spectators: 2,
          status: 'waiting',
          created_at: new Date(Date.now() - 600000).toISOString(),
          is_private: false,
        },
        {
          id: 'room_4',
          name: 'Chaturanga Clássico',
          game: 'Chaturanga',
          players: 2,
          max_players: 2,
          spectators: 1,
          status: 'playing',
          created_at: new Date(Date.now() - 900000).toISOString(),
          is_private: false,
        },
        {
          id: 'room_5',
          name: 'Hanafuda para Iniciantes',
          game: 'Hanafuda',
          players: 0,
          max_players: 2,
          spectators: 0,
          status: 'waiting',
          created_at: new Date(Date.now() - 1200000).toISOString(),
          is_private: false,
        },
      ];

      // Aplicar filtros
      let filteredRooms = mockRooms;
      if (selectedGame) {
        filteredRooms = filteredRooms.filter(room => room.game === selectedGame);
      }
      if (statusFilter) {
        filteredRooms = filteredRooms.filter(room => room.status === statusFilter);
      }

      setGameRooms(filteredRooms);
    } catch (error) {
      console.error('Erro ao carregar salas:', error);
    }
  };

  const createRoom = async () => {
    if (!newRoom.name.trim()) {
      Alert.alert('Erro', 'Digite um nome para a sala');
      return;
    }

    try {
      // Em produção, faria chamada para API
      const room: GameRoom = {
        id: `room_${Date.now()}`,
        name: newRoom.name,
        game: newRoom.game,
        players: 1,
        max_players: newRoom.max_players,
        spectators: 0,
        status: 'waiting',
        created_at: new Date().toISOString(),
        is_private: newRoom.is_private,
      };

      setGameRooms(prev => [room, ...prev]);
      setShowCreateModal(false);
      setNewRoom({
        name: '',
        game: 'Senet',
        max_players: 2,
        password: '',
        is_private: false,
      });

      Alert.alert('Sucesso', 'Sala criada com sucesso!', [
        { text: 'OK', onPress: () => joinRoom(room) }
      ]);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível criar a sala');
    }
  };

  const joinRoom = async (room: GameRoom, asSpectator: boolean = false) => {
    if (room.status === 'playing' && !asSpectator) {
      Alert.alert(
        'Jogo em Andamento',
        'Este jogo já começou. Deseja entrar como espectador?',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Assistir', onPress: () => joinRoom(room, true) }
        ]
      );
      return;
    }

    if (room.players >= room.max_players && !asSpectator) {
      Alert.alert(
        'Sala Lotada',
        'Esta sala está cheia. Deseja entrar como espectador?',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Assistir', onPress: () => joinRoom(room, true) }
        ]
      );
      return;
    }

    try {
      // Em produção, faria chamada para API
      Alert.alert(
        'Entrando na Sala',
        `Entrando em "${room.name}" ${asSpectator ? 'como espectador' : 'como jogador'}...`
      );

      // Navegar para a tela do jogo específico
      const gameScreenMap: { [key: string]: string } = {
        'Senet': 'SenetGame',
        'Go': 'GoGame',
        'Mancala': 'MancalaGame',
        'Chaturanga': 'ChaturangaGame',
        'Patolli': 'PatolliGame',
        'Hanafuda': 'HanafudaGame',
        'Nine Men\'s Morris': 'NineMensMorrisGame',
        'Hnefatafl': 'HnefataflGame',
        'Pachisi': 'PachisiGame',
      };

      const screenName = gameScreenMap[room.game];
      if (screenName) {
        navigation.navigate(screenName, {
          roomId: room.id,
          roomName: room.name,
          isMultiplayer: true,
          isSpectator: asSpectator,
        });
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível entrar na sala');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting': return '#4CAF50';
      case 'playing': return '#FF9800';
      case 'finished': return '#9E9E9E';
      default: return '#9E9E9E';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'waiting': return 'Aguardando';
      case 'playing': return 'Jogando';
      case 'finished': return 'Finalizado';
      default: return 'Desconhecido';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const created = new Date(timestamp);
    const diffMs = now.getTime() - created.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Agora';
    if (diffMins < 60) return `${diffMins}min atrás`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h atrás`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d atrás`;
  };

  const renderBrowseRooms = () => (
    <View style={styles.content}>
      <View style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[styles.filterButton, !selectedGame && styles.activeFilter]}
            onPress={() => setSelectedGame('')}
          >
            <Text style={[styles.filterText, !selectedGame && styles.activeFilterText]}>
              Todos
            </Text>
          </TouchableOpacity>
          {games.map((game) => (
            <TouchableOpacity
              key={game}
              style={[styles.filterButton, selectedGame === game && styles.activeFilter]}
              onPress={() => setSelectedGame(game)}
            >
              <Text style={[styles.filterText, selectedGame === game && styles.activeFilterText]}>
                {game}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.statusFilters}>
        <TouchableOpacity
          style={[styles.statusButton, !statusFilter && styles.activeStatus]}
          onPress={() => setStatusFilter('')}
        >
          <Text style={[styles.statusText, !statusFilter && styles.activeStatusText]}>
            Todas
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.statusButton, statusFilter === 'waiting' && styles.activeStatus]}
          onPress={() => setStatusFilter('waiting')}
        >
          <Text style={[styles.statusText, statusFilter === 'waiting' && styles.activeStatusText]}>
            Aguardando
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.statusButton, statusFilter === 'playing' && styles.activeStatus]}
          onPress={() => setStatusFilter('playing')}
        >
          <Text style={[styles.statusText, statusFilter === 'playing' && styles.activeStatusText]}>
            Em Jogo
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.roomsList}>
        {gameRooms.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Nenhuma sala encontrada</Text>
            <Text style={styles.emptySubtext}>Crie uma nova sala para começar!</Text>
          </View>
        ) : (
          gameRooms.map((room) => (
            <TouchableOpacity
              key={room.id}
              style={styles.roomItem}
              onPress={() => joinRoom(room)}
            >
              <View style={styles.roomHeader}>
                <Text style={styles.roomName}>{room.name}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(room.status) }]}>
                  <Text style={styles.statusBadgeText}>{getStatusText(room.status)}</Text>
                </View>
              </View>
              
              <Text style={styles.roomGame}>{room.game}</Text>
              
              <View style={styles.roomStats}>
                <Text style={styles.roomStat}>
                  👥 {room.players}/{room.max_players} jogadores
                </Text>
                <Text style={styles.roomStat}>
                  👁️ {room.spectators} espectadores
                </Text>
                <Text style={styles.roomTime}>
                  {formatTimeAgo(room.created_at)}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );

  const renderCreateModal = () => (
    <Modal
      visible={showCreateModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowCreateModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Criar Nova Sala</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Nome da sala"
            placeholderTextColor="#666"
            value={newRoom.name}
            onChangeText={(text) => setNewRoom(prev => ({ ...prev, name: text }))}
          />

          <Text style={styles.label}>Jogo:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gameSelector}>
            {games.map((game) => (
              <TouchableOpacity
                key={game}
                style={[styles.gameOption, newRoom.game === game && styles.selectedGame]}
                onPress={() => setNewRoom(prev => ({ ...prev, game }))}
              >
                <Text style={[styles.gameOptionText, newRoom.game === game && styles.selectedGameText]}>
                  {game}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Máximo de jogadores:</Text>
          <View style={styles.playerSelector}>
            {[2, 3, 4, 6, 8].map((num) => (
              <TouchableOpacity
                key={num}
                style={[styles.playerOption, newRoom.max_players === num && styles.selectedPlayer]}
                onPress={() => setNewRoom(prev => ({ ...prev, max_players: num }))}
              >
                <Text style={[styles.playerOptionText, newRoom.max_players === num && styles.selectedPlayerText]}>
                  {num}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.privateOption}>
            <Text style={styles.label}>Sala privada:</Text>
            <Switch
              value={newRoom.is_private}
              onValueChange={(value) => setNewRoom(prev => ({ ...prev, is_private: value }))}
              trackColor={{ false: '#666', true: '#e94560' }}
              thumbColor={newRoom.is_private ? '#fff' : '#ccc'}
            />
          </View>

          {newRoom.is_private && (
            <TextInput
              style={styles.input}
              placeholder="Senha (opcional)"
              placeholderTextColor="#666"
              value={newRoom.password}
              onChangeText={(text) => setNewRoom(prev => ({ ...prev, password: text }))}
              secureTextEntry
            />
          )}

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setShowCreateModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.createButton]}
              onPress={createRoom}
            >
              <Text style={styles.createButtonText}>Criar Sala</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Multiplayer</Text>
        <TouchableOpacity onPress={() => setShowCreateModal(true)}>
          <Text style={styles.createButton}>+ Criar</Text>
        </TouchableOpacity>
      </View>

      {renderBrowseRooms()}
      {renderCreateModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#16213e',
  },
  backButton: {
    color: '#e94560',
    fontSize: 16,
  },
  title: {
    color: '#f5f5f5',
    fontSize: 24,
    fontWeight: 'bold',
  },
  createButton: {
    color: '#e94560',
    fontSize: 16,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  filters: {
    paddingVertical: 15,
    paddingLeft: 20,
  },
  filterButton: {
    backgroundColor: '#16213e',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  activeFilter: {
    backgroundColor: '#e94560',
  },
  filterText: {
    color: '#888',
    fontSize: 14,
  },
  activeFilterText: {
    color: '#fff',
  },
  statusFilters: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  statusButton: {
    backgroundColor: '#16213e',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    marginRight: 10,
  },
  activeStatus: {
    backgroundColor: '#e94560',
  },
  statusText: {
    color: '#888',
    fontSize: 12,
  },
  activeStatusText: {
    color: '#fff',
  },
  roomsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  roomItem: {
    backgroundColor: '#16213e',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  roomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  roomName: {
    color: '#f5f5f5',
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 10,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  roomGame: {
    color: '#e94560',
    fontSize: 14,
    marginBottom: 8,
  },
  roomStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roomStat: {
    color: '#888',
    fontSize: 12,
  },
  roomTime: {
    color: '#666',
    fontSize: 10,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    color: '#888',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 10,
  },
  emptySubtext: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#16213e',
    padding: 20,
    borderRadius: 15,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    color: '#f5f5f5',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#1a1a2e',
    color: '#f5f5f5',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
  },
  label: {
    color: '#f5f5f5',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  gameSelector: {
    marginBottom: 20,
  },
  gameOption: {
    backgroundColor: '#1a1a2e',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 15,
    marginRight: 8,
  },
  selectedGame: {
    backgroundColor: '#e94560',
  },
  gameOptionText: {
    color: '#888',
    fontSize: 12,
  },
  selectedGameText: {
    color: '#fff',
  },
  playerSelector: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  playerOption: {
    backgroundColor: '#1a1a2e',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  selectedPlayer: {
    backgroundColor: '#e94560',
  },
  playerOptionText: {
    color: '#888',
    fontSize: 16,
    fontWeight: 'bold',
  },
  selectedPlayerText: {
    color: '#fff',
  },
  privateOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#666',
    marginRight: 10,
  },
  createButton: {
    backgroundColor: '#e94560',
    marginLeft: 10,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default MultiplayerScreen;

