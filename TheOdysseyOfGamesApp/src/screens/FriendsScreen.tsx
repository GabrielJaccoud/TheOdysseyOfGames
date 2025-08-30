import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';

interface Friend {
  user_id: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  last_seen: string;
  current_game?: string;
  current_room?: string;
}

interface FriendRequest {
  from_user: string;
  timestamp: string;
  status: string;
}

const FriendsScreen = ({ navigation }: any) => {
  const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'add'>('friends');
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendRequests, setFriendRequests] = useState<{received: FriendRequest[], sent: FriendRequest[]}>({received: [], sent: []});
  const [newFriendId, setNewFriendId] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const currentUserId = '1'; // Em produção, viria do contexto de autenticação

  useEffect(() => {
    loadFriends();
    loadFriendRequests();
  }, []);

  const loadFriends = async () => {
    try {
      // Simulação de dados - em produção faria chamada para API
      const mockFriends: Friend[] = [
        {
          user_id: '2',
          status: 'online',
          last_seen: new Date().toISOString(),
          current_game: 'Senet'
        },
        {
          user_id: '3',
          status: 'away',
          last_seen: new Date(Date.now() - 300000).toISOString(),
          current_game: undefined
        },
        {
          user_id: '4',
          status: 'offline',
          last_seen: new Date(Date.now() - 3600000).toISOString(),
          current_game: undefined
        }
      ];
      setFriends(mockFriends);
    } catch (error) {
      console.error('Erro ao carregar amigos:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFriendRequests = async () => {
    try {
      // Simulação de dados - em produção faria chamada para API
      const mockRequests = {
        received: [
          {
            from_user: '5',
            timestamp: new Date().toISOString(),
            status: 'pending'
          }
        ],
        sent: []
      };
      setFriendRequests(mockRequests);
    } catch (error) {
      console.error('Erro ao carregar solicitações:', error);
    }
  };

  const sendFriendRequest = async () => {
    if (!newFriendId.trim()) {
      Alert.alert('Erro', 'Digite o ID do usuário');
      return;
    }

    try {
      // Em produção, faria chamada para API
      Alert.alert('Sucesso', 'Solicitação de amizade enviada!');
      setNewFriendId('');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível enviar a solicitação');
    }
  };

  const acceptFriendRequest = async (fromUser: string) => {
    try {
      // Em produção, faria chamada para API
      Alert.alert('Sucesso', 'Solicitação aceita!');
      loadFriends();
      loadFriendRequests();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível aceitar a solicitação');
    }
  };

  const rejectFriendRequest = async (fromUser: string) => {
    try {
      // Em produção, faria chamada para API
      Alert.alert('Sucesso', 'Solicitação rejeitada');
      loadFriendRequests();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível rejeitar a solicitação');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadFriends(), loadFriendRequests()]);
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return '#4CAF50';
      case 'away': return '#FF9800';
      case 'busy': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online': return 'Online';
      case 'away': return 'Ausente';
      case 'busy': return 'Ocupado';
      default: return 'Offline';
    }
  };

  const renderFriends = () => (
    <ScrollView
      style={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {friends.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Nenhum amigo encontrado</Text>
          <Text style={styles.emptySubtext}>Adicione amigos para começar a jogar juntos!</Text>
        </View>
      ) : (
        friends.map((friend) => (
          <TouchableOpacity
            key={friend.user_id}
            style={styles.friendItem}
            onPress={() => {
              // Navegar para perfil do amigo ou iniciar chat
            }}
          >
            <View style={styles.friendInfo}>
              <View style={styles.friendHeader}>
                <Text style={styles.friendName}>Usuário {friend.user_id}</Text>
                <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(friend.status) }]} />
              </View>
              <Text style={styles.friendStatus}>{getStatusText(friend.status)}</Text>
              {friend.current_game && (
                <Text style={styles.currentGame}>Jogando: {friend.current_game}</Text>
              )}
            </View>
            <View style={styles.friendActions}>
              <TouchableOpacity style={styles.actionButton}>
                <Text style={styles.actionButtonText}>💬</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton}>
                <Text style={styles.actionButtonText}>🎮</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );

  const renderRequests = () => (
    <ScrollView style={styles.content}>
      <Text style={styles.sectionTitle}>Solicitações Recebidas</Text>
      {friendRequests.received.length === 0 ? (
        <Text style={styles.emptyText}>Nenhuma solicitação recebida</Text>
      ) : (
        friendRequests.received.map((request, index) => (
          <View key={index} style={styles.requestItem}>
            <View style={styles.requestInfo}>
              <Text style={styles.requestName}>Usuário {request.from_user}</Text>
              <Text style={styles.requestTime}>
                {new Date(request.timestamp).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.requestActions}>
              <TouchableOpacity
                style={[styles.requestButton, styles.acceptButton]}
                onPress={() => acceptFriendRequest(request.from_user)}
              >
                <Text style={styles.requestButtonText}>Aceitar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.requestButton, styles.rejectButton]}
                onPress={() => rejectFriendRequest(request.from_user)}
              >
                <Text style={styles.requestButtonText}>Rejeitar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Solicitações Enviadas</Text>
      {friendRequests.sent.length === 0 ? (
        <Text style={styles.emptyText}>Nenhuma solicitação enviada</Text>
      ) : (
        friendRequests.sent.map((request, index) => (
          <View key={index} style={styles.requestItem}>
            <View style={styles.requestInfo}>
              <Text style={styles.requestName}>Usuário {request.from_user}</Text>
              <Text style={styles.requestStatus}>Pendente</Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );

  const renderAddFriend = () => (
    <View style={styles.content}>
      <Text style={styles.sectionTitle}>Adicionar Amigo</Text>
      <TextInput
        style={styles.input}
        placeholder="Digite o ID do usuário"
        value={newFriendId}
        onChangeText={setNewFriendId}
        placeholderTextColor="#666"
      />
      <TouchableOpacity style={styles.addButton} onPress={sendFriendRequest}>
        <Text style={styles.addButtonText}>Enviar Solicitação</Text>
      </TouchableOpacity>

      <View style={styles.suggestions}>
        <Text style={styles.sectionTitle}>Sugestões</Text>
        <Text style={styles.emptyText}>Nenhuma sugestão disponível</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Amigos</Text>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'friends' && styles.activeTab]}
          onPress={() => setActiveTab('friends')}
        >
          <Text style={[styles.tabText, activeTab === 'friends' && styles.activeTabText]}>
            Amigos ({friends.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'requests' && styles.activeTab]}
          onPress={() => setActiveTab('requests')}
        >
          <Text style={[styles.tabText, activeTab === 'requests' && styles.activeTabText]}>
            Solicitações ({friendRequests.received.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'add' && styles.activeTab]}
          onPress={() => setActiveTab('add')}
        >
          <Text style={[styles.tabText, activeTab === 'add' && styles.activeTabText]}>
            Adicionar
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'friends' && renderFriends()}
      {activeTab === 'requests' && renderRequests()}
      {activeTab === 'add' && renderAddFriend()}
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
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#16213e',
  },
  backButton: {
    color: '#e94560',
    fontSize: 16,
    marginRight: 20,
  },
  title: {
    color: '#f5f5f5',
    fontSize: 24,
    fontWeight: 'bold',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#16213e',
    paddingHorizontal: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#e94560',
  },
  tabText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '500',
  },
  activeTabText: {
    color: '#e94560',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    color: '#f5f5f5',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  friendItem: {
    flexDirection: 'row',
    backgroundColor: '#16213e',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  friendInfo: {
    flex: 1,
  },
  friendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  friendName: {
    color: '#f5f5f5',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 10,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  friendStatus: {
    color: '#888',
    fontSize: 14,
    marginBottom: 2,
  },
  currentGame: {
    color: '#e94560',
    fontSize: 12,
    fontStyle: 'italic',
  },
  friendActions: {
    flexDirection: 'row',
  },
  actionButton: {
    backgroundColor: '#e94560',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  actionButtonText: {
    fontSize: 18,
  },
  requestItem: {
    flexDirection: 'row',
    backgroundColor: '#16213e',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  requestInfo: {
    flex: 1,
  },
  requestName: {
    color: '#f5f5f5',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  requestTime: {
    color: '#888',
    fontSize: 12,
  },
  requestStatus: {
    color: '#FF9800',
    fontSize: 12,
  },
  requestActions: {
    flexDirection: 'row',
  },
  requestButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
    marginLeft: 10,
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
  },
  rejectButton: {
    backgroundColor: '#F44336',
  },
  requestButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#16213e',
    color: '#f5f5f5',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#e94560',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 30,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  suggestions: {
    marginTop: 20,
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
});

export default FriendsScreen;

