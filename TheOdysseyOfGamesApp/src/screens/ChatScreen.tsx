import React, { useState, useEffect, useRef } from 'react';
import { BACKEND_URL } from '../services/GameService';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';

interface Message {
  id: string;
  user_id: string;
  username: string;
  message: string;
  timestamp: string;
  type: 'text' | 'system';
  reply_to?: string;
}

interface ChatRoom {
  id: string;
  name: string;
  type: 'public' | 'private' | 'game';
  member_count: number;
  last_message?: Message;
}

const ChatScreen = ({ navigation, route }: any) => {
  const { roomId, roomName } = route.params || {};
  const [activeTab, setActiveTab] = useState<'rooms' | 'chat'>('rooms');
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [currentRoom, setCurrentRoom] = useState<string | null>(roomId || null);
  const [currentRoomName, setCurrentRoomName] = useState<string>(roomName || '');
  const scrollViewRef = useRef<ScrollView>(null);

  const currentUserId = '1'; // Em produção, viria do contexto de autenticação
  const currentUsername = 'Alexandre, o Grande';

  useEffect(() => {
    loadChatRooms();
    if (currentRoom) {
      loadMessages(currentRoom);
      setActiveTab('chat');
    }
  }, [currentRoom]);

  const loadChatRooms = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/social/chat_rooms`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data: ChatRoom[] = await response.json();
      setChatRooms(data);
    } catch (error) {
      console.error('Erro ao carregar salas:', error);
    }
  };

  const loadMessages = async (roomId: string) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/social/chat_rooms/${roomId}/messages`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data: Message[] = await response.json();
      setMessages(data);
      
      // Scroll para o final após carregar mensagens
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      console.error('Erro ao carregar mensagens:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !currentRoom) return;

    try {
      const message: Message = {
        id: Date.now().toString(),
        user_id: currentUserId,
        username: currentUsername,
        message: newMessage.trim(),
        timestamp: new Date().toISOString(),
        type: 'text'
      };

      // Adicionar mensagem localmente
      setMessages(prev => [...prev, message]);
      setNewMessage('');

      // Scroll para o final
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);

      // Em produção, enviaria para API
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível enviar a mensagem');
    }
  };

  const joinRoom = (room: ChatRoom) => {
    setCurrentRoom(room.id);
    setCurrentRoomName(room.name);
    setActiveTab('chat');
  };

  const leaveRoom = () => {
    setCurrentRoom(null);
    setCurrentRoomName('');
    setMessages([]);
    setActiveTab('rooms');
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Hoje';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Ontem';
    } else {
      return date.toLocaleDateString('pt-BR');
    }
  };

  const renderRooms = () => (
    <ScrollView style={styles.content}>
      <Text style={styles.sectionTitle}>Salas de Chat</Text>
      {chatRooms.map((room) => (
        <TouchableOpacity
          key={room.id}
          style={styles.roomItem}
          onPress={() => joinRoom(room)}
        >
          <View style={styles.roomInfo}>
            <View style={styles.roomHeader}>
              <Text style={styles.roomName}>{room.name}</Text>
              <Text style={styles.roomType}>
                {room.type === 'public' ? '🌍' : room.type === 'game' ? '🎮' : '🔒'}
              </Text>
            </View>
            <Text style={styles.memberCount}>{room.member_count} membros</Text>
            {room.last_message && (
              <View style={styles.lastMessage}>
                <Text style={styles.lastMessageUser}>{room.last_message.username}:</Text>
                <Text style={styles.lastMessageText} numberOfLines={1}>
                  {room.last_message.message}
                </Text>
                <Text style={styles.lastMessageTime}>
                  {formatTime(room.last_message.timestamp)}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderChat = () => (
    <KeyboardAvoidingView 
      style={styles.chatContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.chatHeader}>
        <TouchableOpacity onPress={leaveRoom}>
          <Text style={styles.backButton}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.chatTitle}>{currentRoomName}</Text>
        <TouchableOpacity>
          <Text style={styles.menuButton}>⋮</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        ref={scrollViewRef}
        style={styles.messagesContainer}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((message, index) => {
          const showDate = index === 0 || 
            formatDate(messages[index - 1].timestamp) !== formatDate(message.timestamp);
          
          return (
            <View key={message.id}>
              {showDate && (
                <View style={styles.dateHeader}>
                  <Text style={styles.dateText}>{formatDate(message.timestamp)}</Text>
                </View>
              )}
              
              <View style={[
                styles.messageItem,
                message.user_id === currentUserId && styles.ownMessage,
                message.type === 'system' && styles.systemMessage
              ]}>
                {message.type !== 'system' && message.user_id !== currentUserId && (
                  <Text style={styles.messageUsername}>{message.username}</Text>
                )}
                <Text style={[
                  styles.messageText,
                  message.type === 'system' && styles.systemMessageText
                ]}>
                  {message.message}
                </Text>
                <Text style={styles.messageTime}>{formatTime(message.timestamp)}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.messageInput}
          placeholder="Digite sua mensagem..."
          placeholderTextColor="#666"
          value={newMessage}
          onChangeText={setNewMessage}
          multiline
          maxLength={500}
        />
        <TouchableOpacity 
          style={[styles.sendButton, !newMessage.trim() && styles.sendButtonDisabled]}
          onPress={sendMessage}
          disabled={!newMessage.trim()}
        >
          <Text style={styles.sendButtonText}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );

  return (
    <View style={styles.container}>
      {!currentRoom ? (
        <>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.backButton}>← Voltar</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Chat</Text>
          </View>
          {renderRooms()}
        </>
      ) : (
        renderChat()
      )}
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
  roomItem: {
    backgroundColor: '#16213e',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  roomInfo: {
    flex: 1,
  },
  roomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  roomName: {
    color: '#f5f5f5',
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  roomType: {
    fontSize: 16,
  },
  memberCount: {
    color: '#888',
    fontSize: 12,
    marginBottom: 8,
  },
  lastMessage: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastMessageUser: {
    color: '#e94560',
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 5,
  },
  lastMessageText: {
    color: '#ccc',
    fontSize: 12,
    flex: 1,
    marginRight: 10,
  },
  lastMessageTime: {
    color: '#666',
    fontSize: 10,
  },
  chatContainer: {
    flex: 1,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#16213e',
  },
  chatTitle: {
    color: '#f5f5f5',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  menuButton: {
    color: '#e94560',
    fontSize: 20,
  },
  messagesContainer: {
    flex: 1,
    padding: 15,
  },
  dateHeader: {
    alignItems: 'center',
    marginVertical: 10,
  },
  dateText: {
    color: '#666',
    fontSize: 12,
    backgroundColor: '#16213e',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  messageItem: {
    backgroundColor: '#16213e',
    padding: 10,
    borderRadius: 10,
    marginBottom: 8,
    maxWidth: '80%',
    alignSelf: 'flex-start',
  },
  ownMessage: {
    backgroundColor: '#e94560',
    alignSelf: 'flex-end',
  },
  systemMessage: {
    backgroundColor: 'transparent',
    alignSelf: 'center',
    maxWidth: '90%',
  },
  messageUsername: {
    color: '#e94560',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  messageText: {
    color: '#f5f5f5',
    fontSize: 14,
    lineHeight: 18,
  },
  systemMessageText: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  messageTime: {
    color: '#ccc',
    fontSize: 10,
    marginTop: 5,
    alignSelf: 'flex-end',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#16213e',
    alignItems: 'flex-end',
  },
  messageInput: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    color: '#f5f5f5',
    padding: 12,
    borderRadius: 20,
    marginRight: 10,
    maxHeight: 100,
    fontSize: 14,
  },
  sendButton: {
    backgroundColor: '#e94560',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#666',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default ChatScreen;

