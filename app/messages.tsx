import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, FlatList, 
  TextInput, Image, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, RefreshControl 
} from 'react-native';
import { Send, MoreVertical, Phone, Video, Star } from 'lucide-react-native';
import * as Linking from 'expo-linking';
import { useAuth } from '@/context/auth';
import { getMessages, sendMessage, getMembers, markMessageAsRead } from '@/lib/services';
import type { Message as MessageType, Profile } from '@/types/database';

type ConversationItem = {
  id: string;
  otherUser: Profile;
  lastMessage: string;
  time: string;
  unread: number;
};

export default function MessagesScreen() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [contacts, setContacts] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState<Profile | null>(null);
  const [newMessage, setNewMessage] = useState('');

  const loadMessages = useCallback(async () => {
    try {
      const [messagesData, membersData] = await Promise.all([
        getMessages(),
        getMembers({ status: 'active' }),
      ]);
      setMessages(messagesData);
      const leaders = membersData.data.filter((c: Profile) => c.role === 'pastor' || c.role === 'admin' || c.role === 'leader');
      setContacts(leaders);
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const onRefresh = () => {
    setRefreshing(true);
    loadMessages();
  };

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedConversation) return;
    await sendMessage(selectedConversation.id, newMessage);
    setNewMessage('');
    loadMessages();
  };

  const conversations: ConversationItem[] = contacts.map(contact => {
    const userMessages = messages.filter(m => 
      m.sender_id === contact.id || m.receiver_id === contact.id
    );
    const lastMsg = userMessages[0];
    return {
      id: contact.id,
      otherUser: contact,
      lastMessage: lastMsg?.content || 'No messages yet',
      time: lastMsg ? new Date(lastMsg.created_at).toLocaleTimeString() : '',
      unread: 0,
    };
  });

  const renderConversation = ({ item }: { item: ConversationItem }) => (
    <TouchableOpacity 
      style={styles.conversationItem}
      onPress={() => setSelectedConversation(item.otherUser)}
    >
      <View style={styles.avatarContainer}>
        <Image source={{ uri: item.otherUser.avatar_url || 'https://i.pravatar.cc/150' }} style={styles.avatar} />
        {item.otherUser.role === 'pastor' && (
          <View style={styles.pastorBadge}>
            <Star size={10} color="#FFD700" fill="#FFD700" />
          </View>
        )}
      </View>
      <View style={styles.conversationInfo}>
        <View style={styles.conversationHeader}>
          <Text style={styles.conversationName}>{item.otherUser.full_name}</Text>
          <Text style={styles.conversationTime}>{item.time}</Text>
        </View>
        <Text style={styles.conversationPreview} numberOfLines={1}>{item.lastMessage}</Text>
      </View>
      {item.unread > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadText}>{item.unread}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (selectedConversation) {
    const chatMessages = messages.filter(m => 
      m.sender_id === selectedConversation.id || m.receiver_id === selectedConversation.id
    );
    return (
      <KeyboardAvoidingView 
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.chatHeader}>
          <TouchableOpacity onPress={() => setSelectedConversation(null)}>
            <Text style={styles.backBtn}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.chatHeaderInfo}>
            <Text style={styles.chatName}>{selectedConversation.full_name}</Text>
            {selectedConversation.role === 'pastor' && (
              <View style={styles.pastorLabel}>
                <Star size={12} color="#FFD700" fill="#FFD700" />
                <Text style={styles.pastorLabelText}>Pastor</Text>
              </View>
            )}
          </View>
          <View style={styles.chatActions}>
            <TouchableOpacity style={styles.chatActionBtn} onPress={() => Linking.openURL(`tel:+263000000000`)}>
              <Phone size={20} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.chatActionBtn}>
              <Video size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.messagesList} contentContainerStyle={styles.messagesContent}>
          {chatMessages.map((message) => (
            <View 
              key={message.id} 
              style={[
                styles.messageBubble,
                message.sender_id === user?.id ? styles.myMessage : styles.theirMessage
              ]}
            >
              <Text style={[
                styles.messageText,
                message.sender_id === user?.id && styles.myMessageText
              ]}>
                {message.content}
              </Text>
              <Text style={[
                styles.messageTime,
                message.sender_id === user?.id && styles.myMessageTime
              ]}>
                {new Date(message.created_at).toLocaleTimeString()}
              </Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput 
            style={styles.messageInput}
            placeholder="Type a message..."
            value={newMessage}
            onChangeText={setNewMessage}
            multiline
          />
          <TouchableOpacity 
            style={[styles.sendBtn, !newMessage.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!newMessage.trim()}
          >
            <Send size={20} color={newMessage.trim() ? '#000' : '#999'} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Messages</Text>
        <Text style={styles.pageSubtitle}>Connect with leaders and pastors</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFD700" />
        </View>
      ) : (
        <FlatList
          data={conversations}
          renderItem={renderConversation}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListHeaderComponent={() => (
            <View style={styles.prioritySection}>
              <Text style={styles.sectionLabel}>Pastors & Leaders</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {contacts.filter(c => c.role === 'pastor' || c.role === 'admin').map((person) => (
                  <TouchableOpacity 
                    key={person.id}
                    style={styles.quickContact}
                    onPress={() => setSelectedConversation(person)}
                  >
                    <View style={styles.quickAvatar}>
                      <Image source={{ uri: person.avatar_url || 'https://i.pravatar.cc/150' }} style={styles.quickAvatarImg} />
                      <View style={styles.onlineDot} />
                    </View>
                    <Text style={styles.quickName} numberOfLines={1}>{person.full_name?.split(' ').pop()}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
          ListEmptyComponent={<View style={styles.emptyState}><Text>No conversations yet</Text></View>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  header: {
    padding: 20,
    backgroundColor: '#1B1B1B',
    paddingTop: 60,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  list: {
    paddingBottom: 100,
  },
  prioritySection: {
    padding: 16,
    backgroundColor: '#FFF',
    marginBottom: 8,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
  },
  quickContact: {
    alignItems: 'center',
    marginRight: 16,
    width: 60,
  },
  quickAvatar: {
    position: 'relative',
  },
  quickAvatarImg: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginBottom: 4,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#27AE60',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  quickName: {
    fontSize: 11,
    color: '#333',
    textAlign: 'center',
  },
  conversationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  pastorBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#1B1B1B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  conversationInfo: {
    flex: 1,
    marginLeft: 12,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  conversationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  conversationTime: {
    fontSize: 12,
    color: '#999',
  },
  conversationPreview: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  unreadBadge: {
    backgroundColor: '#FFD700',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000',
  },
  chatContainer: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#1B1B1B',
    paddingTop: 50,
  },
  backBtn: {
    fontSize: 16,
    color: '#FFD700',
  },
  chatHeaderInfo: {
    alignItems: 'center',
  },
  chatName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
  pastorLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pastorLabelText: {
    fontSize: 10,
    color: '#FFD700',
  },
  chatActions: {
    flexDirection: 'row',
    gap: 12,
  },
  chatActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#FFD700',
    borderBottomRightRadius: 2,
  },
  theirMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF',
    borderBottomLeftRadius: 2,
  },
  messageText: {
    fontSize: 14,
    color: '#333',
  },
  myMessageText: {
    color: '#000',
  },
  messageTime: {
    fontSize: 10,
    color: '#999',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  myMessageTime: {
    color: 'rgba(0,0,0,0.5)',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 12,
  },
  messageInput: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: '#F3F4F6',
  },
});
