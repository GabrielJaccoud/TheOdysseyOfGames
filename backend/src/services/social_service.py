import time
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
import random

class SocialService:
    def __init__(self):
        # Simulação de banco de dados em memória
        self.friendships: Dict[str, List[str]] = {}
        self.friend_requests: Dict[str, List[Dict]] = {}
        self.chat_rooms: Dict[str, Dict] = {}
        self.private_messages: Dict[str, List[Dict]] = {}
        self.game_rooms: Dict[str, Dict] = {}
        self.user_presence: Dict[str, Dict] = {}
        
        # Inicializar dados de exemplo
        self.initialize_example_data()

    def initialize_example_data(self):
        # Usuários de exemplo
        example_users = ['1', '2', '3', '4', '5']
        
        # Criar algumas amizades
        self.friendships['1'] = ['2', '3']
        self.friendships['2'] = ['1', '4']
        self.friendships['3'] = ['1', '5']
        self.friendships['4'] = ['2']
        self.friendships['5'] = ['3']
        
        # Solicitações de amizade pendentes
        self.friend_requests['1'] = [
            {
                'from_user': '4',
                'timestamp': datetime.now().isoformat(),
                'status': 'pending'
            }
        ]
        
        # Presença dos usuários
        for user_id in example_users:
            self.user_presence[user_id] = {
                'status': random.choice(['online', 'away', 'busy', 'offline']),
                'last_seen': datetime.now() - timedelta(minutes=random.randint(0, 120)),
                'current_game': random.choice([None, 'Senet', 'Go', 'Mancala']) if random.random() > 0.5 else None,
                'current_room': None
            }
        
        # Sala de chat global
        self.chat_rooms['global'] = {
            'id': 'global',
            'name': 'Chat Global',
            'type': 'public',
            'members': example_users,
            'messages': [
                {
                    'id': '1',
                    'user_id': '1',
                    'username': 'Alexandre, o Grande',
                    'message': 'Alguém quer jogar uma partida de Senet?',
                    'timestamp': (datetime.now() - timedelta(minutes=5)).isoformat(),
                    'type': 'text'
                },
                {
                    'id': '2',
                    'user_id': '2',
                    'username': 'Cleópatra VII',
                    'message': 'Eu aceito o desafio! 👑',
                    'timestamp': (datetime.now() - timedelta(minutes=3)).isoformat(),
                    'type': 'text'
                }
            ],
            'created_at': (datetime.now() - timedelta(days=1)).isoformat(),
            'created_by': 'system'
        }

    # ===== SISTEMA DE AMIZADES =====
    
    def send_friend_request(self, from_user: str, to_user: str) -> Dict:
        """Enviar solicitação de amizade"""
        if to_user not in self.friend_requests:
            self.friend_requests[to_user] = []
        
        # Verificar se já existe uma solicitação pendente
        existing_request = next((req for req in self.friend_requests[to_user] 
                               if req['from_user'] == from_user and req['status'] == 'pending'), None)
        
        if existing_request:
            raise ValueError("Solicitação de amizade já enviada")
        
        # Verificar se já são amigos
        if to_user in self.friendships.get(from_user, []):
            raise ValueError("Usuários já são amigos")
        
        request = {
            'from_user': from_user,
            'timestamp': datetime.now().isoformat(),
            'status': 'pending'
        }
        
        self.friend_requests[to_user].append(request)
        
        return {
            'message': 'Solicitação de amizade enviada',
            'request': request
        }
    
    def accept_friend_request(self, user_id: str, from_user: str) -> Dict:
        """Aceitar solicitação de amizade"""
        if user_id not in self.friend_requests:
            raise ValueError("Nenhuma solicitação encontrada")
        
        request = next((req for req in self.friend_requests[user_id] 
                       if req['from_user'] == from_user and req['status'] == 'pending'), None)
        
        if not request:
            raise ValueError("Solicitação não encontrada")
        
        # Atualizar status da solicitação
        request['status'] = 'accepted'
        request['accepted_at'] = datetime.now().isoformat()
        
        # Adicionar amizade mútua
        if user_id not in self.friendships:
            self.friendships[user_id] = []
        if from_user not in self.friendships:
            self.friendships[from_user] = []
        
        self.friendships[user_id].append(from_user)
        self.friendships[from_user].append(user_id)
        
        return {
            'message': 'Solicitação aceita',
            'friendship': {
                'user1': user_id,
                'user2': from_user,
                'created_at': datetime.now().isoformat()
            }
        }
    
    def reject_friend_request(self, user_id: str, from_user: str) -> Dict:
        """Rejeitar solicitação de amizade"""
        if user_id not in self.friend_requests:
            raise ValueError("Nenhuma solicitação encontrada")
        
        request = next((req for req in self.friend_requests[user_id] 
                       if req['from_user'] == from_user and req['status'] == 'pending'), None)
        
        if not request:
            raise ValueError("Solicitação não encontrada")
        
        request['status'] = 'rejected'
        request['rejected_at'] = datetime.now().isoformat()
        
        return {'message': 'Solicitação rejeitada'}
    
    def get_friends(self, user_id: str) -> List[Dict]:
        """Obter lista de amigos"""
        friend_ids = self.friendships.get(user_id, [])
        friends = []
        
        for friend_id in friend_ids:
            presence = self.user_presence.get(friend_id, {})
            friends.append({
                'user_id': friend_id,
                'status': presence.get('status', 'offline'),
                'last_seen': presence.get('last_seen', datetime.now()).isoformat() if isinstance(presence.get('last_seen'), datetime) else presence.get('last_seen'),
                'current_game': presence.get('current_game'),
                'current_room': presence.get('current_room')
            })
        
        return friends
    
    def get_friend_requests(self, user_id: str) -> Dict:
        """Obter solicitações de amizade"""
        received = self.friend_requests.get(user_id, [])
        
        # Solicitações enviadas
        sent = []
        for target_user, requests in self.friend_requests.items():
            for request in requests:
                if request['from_user'] == user_id:
                    sent.append({
                        **request,
                        'to_user': target_user
                    })
        
        return {
            'received': [req for req in received if req['status'] == 'pending'],
            'sent': [req for req in sent if req['status'] == 'pending']
        }
    
    def remove_friend(self, user_id: str, friend_id: str) -> Dict:
        """Remover amigo"""
        if friend_id not in self.friendships.get(user_id, []):
            raise ValueError("Usuários não são amigos")
        
        self.friendships[user_id].remove(friend_id)
        self.friendships[friend_id].remove(user_id)
        
        return {'message': 'Amigo removido'}

    # ===== SISTEMA DE CHAT =====
    
    def create_chat_room(self, creator_id: str, room_data: Dict) -> Dict:
        """Criar sala de chat"""
        room_id = f"room_{int(time.time())}"
        
        room = {
            'id': room_id,
            'name': room_data['name'],
            'type': room_data.get('type', 'private'),  # public, private, game
            'members': [creator_id],
            'messages': [],
            'created_at': datetime.now().isoformat(),
            'created_by': creator_id,
            'max_members': room_data.get('max_members', 50),
            'game_id': room_data.get('game_id'),  # Para salas de jogo
        }
        
        self.chat_rooms[room_id] = room
        return room
    
    def join_chat_room(self, user_id: str, room_id: str) -> Dict:
        """Entrar em sala de chat"""
        if room_id not in self.chat_rooms:
            raise ValueError("Sala não encontrada")
        
        room = self.chat_rooms[room_id]
        
        if user_id in room['members']:
            raise ValueError("Usuário já está na sala")
        
        if len(room['members']) >= room['max_members']:
            raise ValueError("Sala lotada")
        
        room['members'].append(user_id)
        
        # Adicionar mensagem de sistema
        system_message = {
            'id': f"msg_{int(time.time())}",
            'user_id': 'system',
            'username': 'Sistema',
            'message': f"Usuário {user_id} entrou na sala",
            'timestamp': datetime.now().isoformat(),
            'type': 'system'
        }
        room['messages'].append(system_message)
        
        return {'message': 'Entrou na sala', 'room': room}
    
    def leave_chat_room(self, user_id: str, room_id: str) -> Dict:
        """Sair da sala de chat"""
        if room_id not in self.chat_rooms:
            raise ValueError("Sala não encontrada")
        
        room = self.chat_rooms[room_id]
        
        if user_id not in room['members']:
            raise ValueError("Usuário não está na sala")
        
        room['members'].remove(user_id)
        
        # Adicionar mensagem de sistema
        system_message = {
            'id': f"msg_{int(time.time())}",
            'user_id': 'system',
            'username': 'Sistema',
            'message': f"Usuário {user_id} saiu da sala",
            'timestamp': datetime.now().isoformat(),
            'type': 'system'
        }
        room['messages'].append(system_message)
        
        return {'message': 'Saiu da sala'}
    
    def send_message(self, user_id: str, room_id: str, message_data: Dict) -> Dict:
        """Enviar mensagem para sala"""
        if room_id not in self.chat_rooms:
            raise ValueError("Sala não encontrada")
        
        room = self.chat_rooms[room_id]
        
        if user_id not in room['members']:
            raise ValueError("Usuário não está na sala")
        
        message = {
            'id': f"msg_{int(time.time())}",
            'user_id': user_id,
            'username': message_data.get('username', f'User{user_id}'),
            'message': message_data['message'],
            'timestamp': datetime.now().isoformat(),
            'type': message_data.get('type', 'text'),
            'reply_to': message_data.get('reply_to')
        }
        
        room['messages'].append(message)
        
        # Manter apenas as últimas 100 mensagens
        if len(room['messages']) > 100:
            room['messages'] = room['messages'][-100:]
        
        return message
    
    def get_chat_rooms(self, user_id: str) -> List[Dict]:
        """Obter salas de chat do usuário"""
        user_rooms = []
        
        for room in self.chat_rooms.values():
            if user_id in room['members'] or room['type'] == 'public':
                # Não incluir todas as mensagens, apenas informações básicas
                room_info = {
                    'id': room['id'],
                    'name': room['name'],
                    'type': room['type'],
                    'member_count': len(room['members']),
                    'last_message': room['messages'][-1] if room['messages'] else None,
                    'created_at': room['created_at'],
                    'game_id': room.get('game_id')
                }
                user_rooms.append(room_info)
        
        return user_rooms
    
    def get_chat_messages(self, user_id: str, room_id: str, limit: int = 50) -> Dict:
        """Obter mensagens de uma sala"""
        if room_id not in self.chat_rooms:
            raise ValueError("Sala não encontrada")
        
        room = self.chat_rooms[room_id]
        
        if user_id not in room['members'] and room['type'] != 'public':
            raise ValueError("Acesso negado")
        
        messages = room['messages'][-limit:] if limit else room['messages']
        
        return {
            'room_id': room_id,
            'messages': messages,
            'total_messages': len(room['messages'])
        }

    # ===== SISTEMA DE MENSAGENS PRIVADAS =====
    
    def send_private_message(self, from_user: str, to_user: str, message_data: Dict) -> Dict:
        """Enviar mensagem privada"""
        # Verificar se são amigos
        if to_user not in self.friendships.get(from_user, []):
            raise ValueError("Só é possível enviar mensagens para amigos")
        
        # Criar chave única para a conversa
        conversation_key = f"{min(from_user, to_user)}_{max(from_user, to_user)}"
        
        if conversation_key not in self.private_messages:
            self.private_messages[conversation_key] = []
        
        message = {
            'id': f"pm_{int(time.time())}",
            'from_user': from_user,
            'to_user': to_user,
            'message': message_data['message'],
            'timestamp': datetime.now().isoformat(),
            'read': False,
            'type': message_data.get('type', 'text')
        }
        
        self.private_messages[conversation_key].append(message)
        
        return message
    
    def get_private_messages(self, user_id: str, other_user: str, limit: int = 50) -> List[Dict]:
        """Obter mensagens privadas com outro usuário"""
        conversation_key = f"{min(user_id, other_user)}_{max(user_id, other_user)}"
        
        if conversation_key not in self.private_messages:
            return []
        
        messages = self.private_messages[conversation_key]
        
        # Marcar mensagens como lidas
        for message in messages:
            if message['to_user'] == user_id:
                message['read'] = True
        
        return messages[-limit:] if limit else messages
    
    def get_conversations(self, user_id: str) -> List[Dict]:
        """Obter lista de conversas do usuário"""
        conversations = []
        
        for conversation_key, messages in self.private_messages.items():
            users = conversation_key.split('_')
            if user_id in users:
                other_user = users[0] if users[1] == user_id else users[1]
                
                # Contar mensagens não lidas
                unread_count = sum(1 for msg in messages 
                                 if msg['to_user'] == user_id and not msg['read'])
                
                last_message = messages[-1] if messages else None
                
                conversations.append({
                    'other_user': other_user,
                    'last_message': last_message,
                    'unread_count': unread_count,
                    'total_messages': len(messages)
                })
        
        # Ordenar por última mensagem
        conversations.sort(key=lambda x: x['last_message']['timestamp'] if x['last_message'] else '', reverse=True)
        
        return conversations

    # ===== SISTEMA DE SALAS DE JOGO MULTIPLAYER =====
    
    def create_game_room(self, creator_id: str, room_data: Dict) -> Dict:
        """Criar sala de jogo multiplayer"""
        room_id = f"game_{int(time.time())}"
        
        room = {
            'id': room_id,
            'name': room_data['name'],
            'game': room_data['game'],
            'max_players': room_data.get('max_players', 2),
            'players': [creator_id],
            'spectators': [],
            'status': 'waiting',  # waiting, playing, finished
            'created_at': datetime.now().isoformat(),
            'created_by': creator_id,
            'game_settings': room_data.get('settings', {}),
            'password': room_data.get('password'),
            'is_private': bool(room_data.get('password')),
            'chat_room_id': None,
            'game_state': None,
            'winner': None
        }
        
        # Criar sala de chat associada
        chat_room = self.create_chat_room(creator_id, {
            'name': f"Chat - {room['name']}",
            'type': 'game',
            'game_id': room_id,
            'max_members': room['max_players'] + 10  # Jogadores + espectadores
        })
        
        room['chat_room_id'] = chat_room['id']
        self.game_rooms[room_id] = room
        
        return room
    
    def join_game_room(self, user_id: str, room_id: str, password: str = None, as_spectator: bool = False) -> Dict:
        """Entrar em sala de jogo"""
        if room_id not in self.game_rooms:
            raise ValueError("Sala não encontrada")
        
        room = self.game_rooms[room_id]
        
        # Verificar senha se necessário
        if room['is_private'] and room['password'] != password:
            raise ValueError("Senha incorreta")
        
        if room['status'] != 'waiting' and not as_spectator:
            raise ValueError("Jogo já iniciado")
        
        if as_spectator:
            if user_id not in room['spectators']:
                room['spectators'].append(user_id)
        else:
            if user_id in room['players']:
                raise ValueError("Usuário já está na sala")
            
            if len(room['players']) >= room['max_players']:
                raise ValueError("Sala lotada")
            
            room['players'].append(user_id)
        
        # Entrar na sala de chat
        if room['chat_room_id']:
            try:
                self.join_chat_room(user_id, room['chat_room_id'])
            except:
                pass  # Usuário pode já estar na sala
        
        # Iniciar jogo se sala estiver cheia
        if len(room['players']) == room['max_players'] and room['status'] == 'waiting':
            room['status'] = 'playing'
            room['started_at'] = datetime.now().isoformat()
        
        return room
    
    def leave_game_room(self, user_id: str, room_id: str) -> Dict:
        """Sair da sala de jogo"""
        if room_id not in self.game_rooms:
            raise ValueError("Sala não encontrada")
        
        room = self.game_rooms[room_id]
        
        if user_id in room['players']:
            room['players'].remove(user_id)
            
            # Se o jogo estava em andamento, pausar ou finalizar
            if room['status'] == 'playing':
                room['status'] = 'paused'
                room['paused_at'] = datetime.now().isoformat()
        
        if user_id in room['spectators']:
            room['spectators'].remove(user_id)
        
        # Sair da sala de chat
        if room['chat_room_id']:
            try:
                self.leave_chat_room(user_id, room['chat_room_id'])
            except:
                pass
        
        return {'message': 'Saiu da sala'}
    
    def get_game_rooms(self, game: str = None, status: str = None) -> List[Dict]:
        """Obter lista de salas de jogo"""
        rooms = []
        
        for room in self.game_rooms.values():
            # Filtros
            if game and room['game'] != game:
                continue
            if status and room['status'] != status:
                continue
            
            # Não mostrar salas privadas sem senha
            if room['is_private']:
                continue
            
            room_info = {
                'id': room['id'],
                'name': room['name'],
                'game': room['game'],
                'players': len(room['players']),
                'max_players': room['max_players'],
                'spectators': len(room['spectators']),
                'status': room['status'],
                'created_at': room['created_at'],
                'is_private': room['is_private']
            }
            rooms.append(room_info)
        
        return rooms
    
    def get_game_room(self, room_id: str) -> Dict:
        """Obter detalhes de uma sala de jogo"""
        if room_id not in self.game_rooms:
            raise ValueError("Sala não encontrada")
        
        return self.game_rooms[room_id]

    # ===== SISTEMA DE PRESENÇA =====
    
    def update_user_presence(self, user_id: str, presence_data: Dict) -> Dict:
        """Atualizar presença do usuário"""
        if user_id not in self.user_presence:
            self.user_presence[user_id] = {}
        
        presence = self.user_presence[user_id]
        
        if 'status' in presence_data:
            presence['status'] = presence_data['status']
        
        if 'current_game' in presence_data:
            presence['current_game'] = presence_data['current_game']
        
        if 'current_room' in presence_data:
            presence['current_room'] = presence_data['current_room']
        
        presence['last_seen'] = datetime.now()
        
        return presence
    
    def get_user_presence(self, user_id: str) -> Dict:
        """Obter presença do usuário"""
        presence = self.user_presence.get(user_id, {
            'status': 'offline',
            'last_seen': datetime.now(),
            'current_game': None,
            'current_room': None
        })
        
        # Converter datetime para string se necessário
        if isinstance(presence.get('last_seen'), datetime):
            presence['last_seen'] = presence['last_seen'].isoformat()
        
        return presence
    
    def get_online_friends(self, user_id: str) -> List[Dict]:
        """Obter amigos online"""
        friends = self.get_friends(user_id)
        online_friends = []
        
        for friend in friends:
            if friend['status'] in ['online', 'away', 'busy']:
                online_friends.append(friend)
        
        return online_friends

