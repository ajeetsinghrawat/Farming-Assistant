import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Animated,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as DocumentPicker from 'expo-document-picker';
import { Send, Paperclip, Bot, User, FileText, Mic, MoveVertical as MoreVertical } from 'lucide-react-native';

// Enhanced color palette using your specified colors
const COLORS = {
  primary: '#fefae0',        // Cream background
  secondary: '#606c38',      // Olive green
  accent: '#dda15e',         // Warm gold
  darkGreen: '#283618',      // Deep forest green
  warmBrown: '#bc6c25',      // Burnt orange
  
  // Extended palette for better UI
  surface: '#f8f5e4',        // Slightly darker cream
  cardLight: '#ffffff',      // Pure white for cards
  textPrimary: '#283618',    // Dark green text
  textSecondary: '#606c38',  // Olive green text
  textMuted: '#8b8b5a',      // Muted olive
  border: '#e8e2c8',         // Light border
  shadow: 'rgba(40, 54, 24, 0.1)',
  
  // Status colors
  online: '#22c55e',
  success: '#606c38',
  warning: '#dda15e',
  error: '#bc6c25',
};

const initialMessages = [
  { 
    id: '1', 
    sender: 'bot', 
    text: 'Hello! I am Krishi Sakhi, your intelligent farm assistant. I\'m here to help you with crop management, weather insights, and farming best practices.', 
    time: '09:00',
    avatar: '🌾'
  },
  { 
    id: '2', 
    sender: 'user', 
    text: 'Hi Krishi Sakhi! I need help with my wheat crop.', 
    time: '09:01' 
  },
  { 
    id: '3', 
    sender: 'bot', 
    text: 'I\'d be happy to help with your wheat crop! Could you tell me more about the specific issue you\'re facing? Is it related to growth, pests, irrigation, or something else?', 
    time: '09:02',
    avatar: '🌱'
  },
];

const ChatScreen = () => {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollViewRef = useRef(null);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(30))[0];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  const sendMessage = () => {
    if (input.trim() === '') return;

    const newMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, newMessage]);
    setInput('');

    // Simulate bot typing
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const responses = [
        'Based on your query, I recommend checking soil moisture levels and ensuring proper drainage for optimal crop health. 🌱',
        'That\'s a great question! For better results, consider implementing crop rotation and using organic fertilizers. 🚜',
        'I\'m analyzing current weather patterns and soil conditions to provide you with the most accurate farming advice. 📊',
        'Here are some sustainable farming practices that could benefit your crops significantly. Let me know if you need more details! 🌾',
      ];
      
      const botReply = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: responses[Math.floor(Math.random() * responses.length)],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        avatar: ['🌾', '🌱', '🚜', '📊'][Math.floor(Math.random() * 4)]
      };
      setMessages((prev) => [...prev, botReply]);
    }, 1500 + Math.random() * 1000);
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });
      
      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        const docMessage = {
          id: Date.now().toString(),
          sender: 'user',
          text: `Shared: ${asset.name}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isDocument: true,
          fileName: asset.name,
          fileSize: asset.size,
        };
        setMessages((prev) => [...prev, docMessage]);
        
        // Bot response to document
        setTimeout(() => {
          const botReply = {
            id: (Date.now() + 2).toString(),
            sender: 'bot',
            text: 'I\'ve received your document. Let me analyze it and provide relevant farming insights based on the content. 📄✨',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            avatar: '📄'
          };
          setMessages((prev) => [...prev, botReply]);
        }, 1000);
      }
    } catch (err) {
      console.error('Error picking document:', err);
    }
  };

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages, isTyping]);

  const TypingIndicator = () => (
    <Animated.View 
      style={[styles.messageContainer, styles.messageLeft]}
      entering={() => ({
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }]
      })}
    >
      <View style={styles.botAvatarContainer}>
        <LinearGradient
          colors={[COLORS.secondary, COLORS.accent]}
          style={styles.botAvatar}
        >
          <Bot size={16} color={COLORS.primary} />
        </LinearGradient>
      </View>
      <View style={[styles.messageBubble, styles.botBubble]}>
        <View style={styles.typingContainer}>
          <Text style={styles.typingText}>Krishi Sakhi is thinking</Text>
          <View style={styles.dotContainer}>
            <View style={[styles.dot, styles.dot1]} />
            <View style={[styles.dot, styles.dot2]} />
            <View style={[styles.dot, styles.dot3]} />
          </View>
        </View>
      </View>
    </Animated.View>
  );

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.darkGreen} />
      
      {/* Enhanced Header */}
      <LinearGradient
        colors={[COLORS.darkGreen, COLORS.secondary]}
        style={styles.header}
      >
        <Animated.View 
          style={[
            styles.headerContent,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <LinearGradient
            colors={[COLORS.accent, COLORS.warmBrown]}
            style={styles.headerAvatar}
          >
            <Text style={styles.headerAvatarIcon}>🌾</Text>
          </LinearGradient>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Krishi Sakhi</Text>
            <View style={styles.statusContainer}>
              <View style={styles.statusDot} />
              <Text style={styles.headerSubtitle}>AI Farm Assistant • Online</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.headerButton}>
            <MoreVertical size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </Animated.View>
      </LinearGradient>

      {/* Chat Messages */}
      <ScrollView
        style={styles.chatContainer}
        contentContainerStyle={styles.chatContent}
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }}
        >
          {messages.map((item, index) => {
            const isUser = item.sender === 'user';
            return (
              <View
                key={item.id}
                style={[
                  styles.messageContainer,
                  isUser ? styles.messageRight : styles.messageLeft
                ]}
              >
                {!isUser && (
                  <View style={styles.botAvatarContainer}>
                    <LinearGradient
                      colors={[COLORS.secondary, COLORS.accent]}
                      style={styles.botAvatar}
                    >
                      {item.avatar ? (
                        <Text style={styles.botAvatarEmoji}>{item.avatar}</Text>
                      ) : (
                        <Bot size={16} color={COLORS.primary} />
                      )}
                    </LinearGradient>
                  </View>
                )}
                
                <View style={[
                  styles.messageBubble,
                  isUser ? styles.userBubble : styles.botBubble
                ]}>
                  {item.isDocument ? (
                    <View style={styles.documentContainer}>
                      <View style={styles.documentIconContainer}>
                        <FileText size={20} color={COLORS.accent} />
                      </View>
                      <View style={styles.documentInfo}>
                        <Text style={styles.documentName}>{item.fileName}</Text>
                        {item.fileSize && (
                          <Text style={styles.documentSize}>
                            {formatFileSize(item.fileSize)}
                          </Text>
                        )}
                      </View>
                    </View>
                  ) : (
                    <Text style={[
                      styles.messageText,
                      isUser ? styles.userMessageText : styles.botMessageText
                    ]}>
                      {item.text}
                    </Text>
                  )}
                  <Text style={[
                    styles.messageTime,
                    isUser ? styles.userMessageTime : styles.botMessageTime
                  ]}>
                    {item.time}
                  </Text>
                </View>

                {isUser && (
                  <View style={styles.userAvatarContainer}>
                    <LinearGradient
                      colors={[COLORS.accent, COLORS.warmBrown]}
                      style={styles.userAvatar}
                    >
                      <User size={16} color={COLORS.primary} />
                    </LinearGradient>
                  </View>
                )}
              </View>
            );
          })}
          {isTyping && <TypingIndicator />}
        </Animated.View>
      </ScrollView>

      {/* Enhanced Input Container */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TouchableOpacity onPress={pickDocument} style={styles.attachButton}>
            <Paperclip size={20} color={COLORS.secondary} />
          </TouchableOpacity>
          
          <TextInput
            style={styles.input}
            placeholder="Ask about crops, weather, farming tips..."
            placeholderTextColor={COLORS.textMuted}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
            onSubmitEditing={sendMessage}
            returnKeyType="send"
          />
          
          <TouchableOpacity style={styles.micButton}>
            <Mic size={20} color={COLORS.textMuted} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            onPress={sendMessage} 
            style={[
              styles.sendButton,
              { opacity: input.trim() ? 1 : 0.5 }
            ]}
            disabled={!input.trim()}
          >
            <LinearGradient
              colors={input.trim() ? [COLORS.accent, COLORS.warmBrown] : [COLORS.border, COLORS.textMuted]}
              style={styles.sendButtonGradient}
            >
              <Send size={18} color={COLORS.primary} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  headerAvatarIcon: {
    fontSize: 22,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    backgroundColor: COLORS.online,
    borderRadius: 4,
    marginRight: 6,
  },
  headerSubtitle: {
    color: COLORS.primary,
    fontSize: 14,
    opacity: 0.9,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(254, 250, 224, 0.1)',
  },
  chatContainer: {
    flex: 1,
  },
  chatContent: {
    padding: 16,
    paddingBottom: 20,
  },
  messageContainer: {
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  messageLeft: {
    justifyContent: 'flex-start',
  },
  messageRight: {
    justifyContent: 'flex-end',
  },
  botAvatarContainer: {
    marginRight: 8,
    marginBottom: 4,
  },
  botAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botAvatarEmoji: {
    fontSize: 14,
  },
  userAvatarContainer: {
    marginLeft: 8,
    marginBottom: 4,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 18,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  botBubble: {
    backgroundColor: COLORS.cardLight,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  userBubble: {
    backgroundColor: COLORS.secondary,
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  botMessageText: {
    color: COLORS.textPrimary,
  },
  userMessageText: {
    color: COLORS.primary,
  },
  messageTime: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
  botMessageTime: {
    color: COLORS.textMuted,
  },
  userMessageTime: {
    color: COLORS.primary,
    opacity: 0.8,
  },
  documentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  documentIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  documentSize: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  typingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontStyle: 'italic',
  },
  dotContainer: {
    flexDirection: 'row',
    marginLeft: 12,
  },
  dot: {
    width: 6,
    height: 6,
    backgroundColor: COLORS.accent,
    borderRadius: 3,
    marginHorizontal: 2,
  },
  dot1: {
    opacity: 0.4,
  },
  dot2: {
    opacity: 0.7,
  },
  dot3: {
    opacity: 1,
  },
  inputContainer: {
    backgroundColor: COLORS.primary,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 34 : 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: COLORS.cardLight,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 4,
    paddingVertical: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  attachButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: COLORS.textPrimary,
    maxHeight: 100,
    minHeight: 40,
  },
  micButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  sendButton: {
    marginLeft: 4,
  },
  sendButtonGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ChatScreen;