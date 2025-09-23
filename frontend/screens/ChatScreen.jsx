import { useRef, useEffect, useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  StatusBar,
  Dimensions,
  Animated,
  Modal,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from "react-native"
import * as ImagePicker from 'expo-image-picker'
import { Audio } from 'expo-av'

const { width, height } = Dimensions.get("window")

// Using the same color palette from dashboard
const COLORS = {
  deepForest: "#0A4D3C",
  leafGreen: "#16A34A",
  mintFresh: "#86EFAC",
  charcoal: "#1F2937",
  slate: "#64748B",
  cloud: "#F1F5F9",
  white: "#FFFFFF",
  goldHarvest: "#FCD34D",
  skyBlue: "#38BDF8",
  coral: "#FB7185",
  lavender: "#C084FC",
  bgGradientStart: "#FAFAFA",
  bgGradientEnd: "#F3F4F6",
}

const ChatbotScreen = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Namaste! I'm Krishi Sakhi, your AI farming assistant. How can I help you today? 🌾",
      sender: "bot",
      timestamp: new Date(),
      type: "text"
    }
  ])
  const [inputText, setInputText] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [selectedImage, setSelectedImage] = useState(null)
  
  const scrollViewRef = useRef()
  const animatedValues = useRef({
    header: new Animated.Value(0),
    chatContainer: new Animated.Value(0),
    inputContainer: new Animated.Value(0),
  }).current

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(animatedValues.header, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.chatContainer, {
        toValue: 1,
        delay: 200,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(animatedValues.inputContainer, {
        toValue: 1,
        delay: 400,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true })
    }
  }

  const handleSendMessage = () => {
    if (inputText.trim() === "") return

    const newMessage = {
      id: Date.now(),
      text: inputText,
      sender: "user",
      timestamp: new Date(),
      type: "text"
    }

    setMessages(prev => [...prev, newMessage])
    setInputText("")
    
    // Simulate bot response
    simulateBotResponse(inputText)
  }

  const simulateBotResponse = async (userMessage) => {
    setIsTyping(true)
    
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const responses = {
      greeting: "Namaste! It's a beautiful day for farming! What would you like to know? 🌱",
      weather: "The weather looks perfect for your crops today! Temperature is 24°C with 68% humidity. Ideal for wheat cultivation. ☀️",
      pest: "For pest control, I recommend neem oil spray. Mix 5ml neem oil with 1 liter water and spray every 7 days. 🐛",
      fertilizer: "Based on your soil test, use NPK 10:26:26 fertilizer at 100kg per acre for better yield. 🌿",
      default: "I understand you're asking about farming techniques. Could you provide more details so I can give precise advice? 📝"
    }

    const message = userMessage.toLowerCase()
    let response = responses.default

    if (message.includes('hello') || message.includes('hi') || message.includes('namaste')) {
      response = responses.greeting
    } else if (message.includes('weather') || message.includes('rain')) {
      response = responses.weather
    } else if (message.includes('pest') || message.includes('insect')) {
      response = responses.pest
    } else if (message.includes('fertilizer') || message.includes('nutrient')) {
      response = responses.fertilizer
    }

    const botMessage = {
      id: Date.now() + 1,
      text: response,
      sender: "bot",
      timestamp: new Date(),
      type: "text"
    }

    setMessages(prev => [...prev, botMessage])
    setIsTyping(false)
  }

  const pickImage = async (source) => {
    let result
    try {
      if (source === 'camera') {
        const permissionResult = await ImagePicker.requestCameraPermissionsAsync()
        if (!permissionResult.granted) {
          Alert.alert("Permission required", "Camera permission is needed to take photos")
          return
        }
        result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        })
      } else {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync()
        if (!permissionResult.granted) {
          Alert.alert("Permission required", "Gallery permission is needed to select images")
          return
        }
        result = await ImagePicker.launchImageLibraryAsync({
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        })
      }

      if (!result.canceled) {
        const imageUri = result.assets[0].uri
        setSelectedImage(imageUri)
        
        const imageMessage = {
          id: Date.now(),
          image: imageUri,
          sender: "user",
          timestamp: new Date(),
          type: "image",
          text: "I'm sharing an image for analysis"
        }

        setMessages(prev => [...prev, imageMessage])
        analyzeImage(imageUri)
      }
    } catch (error) {
      Alert.alert("Error", "Failed to select image")
    }
  }

  const analyzeImage = async (imageUri) => {
    setIsTyping(true)
    
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const analysisMessage = {
      id: Date.now() + 1,
      text: "🔍 Analyzing your image... I can see this looks like a healthy crop! The leaves show good color. However, I notice some signs that might need attention. Could you tell me more about what you're observing?",
      sender: "bot",
      timestamp: new Date(),
      type: "text"
    }

    setMessages(prev => [...prev, analysisMessage])
    setIsTyping(false)
  }

  const startRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync()
      if (permission.status !== 'granted') return

      setIsRecording(true)
      
      // Simulate recording process
      setTimeout(() => {
        stopRecording()
      }, 3000)
    } catch (error) {
      Alert.alert("Error", "Failed to start recording")
    }
  }

  const stopRecording = async () => {
    setIsRecording(false)
    
    const voiceMessage = {
      id: Date.now(),
      text: "[Voice message transcribed] I need help with my wheat crop showing yellow spots on leaves",
      sender: "user",
      timestamp: new Date(),
      type: "voice"
    }

    setMessages(prev => [...prev, voiceMessage])
    simulateBotResponse("yellow spots wheat leaves")
  }

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const getAnimatedStyle = (anim) => ({
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [30, 0],
        }),
      },
    ],
  })

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* Header */}
      <Animated.View style={[styles.header, getAnimatedStyle(animatedValues.header)]}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.backButton}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Krishi Sakhi AI</Text>
              <Text style={styles.headerSubtitle}>Your Farming Assistant</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.helpButton}>
            <Text style={styles.helpIcon}>❓</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      <KeyboardAvoidingView 
        style={styles.keyboardAvoid}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Chat Messages */}
        <Animated.View style={[styles.chatContainer, getAnimatedStyle(animatedValues.chatContainer)]}>
          <ScrollView 
            ref={scrollViewRef}
            style={styles.messagesContainer}
            showsVerticalScrollIndicator={false}
          >
            {messages.map((message) => (
              <View
                key={message.id}
                style={[
                  styles.messageBubble,
                  message.sender === "user" ? styles.userMessage : styles.botMessage,
                ]}
              >
                {message.sender === "bot" && (
                  <View style={styles.botAvatar}>
                    <Text style={styles.botIcon}>🌾</Text>
                  </View>
                )}
                
                <View style={[
                  styles.messageContent,
                  message.sender === "user" ? styles.userContent : styles.botContent
                ]}>
                  {message.type === "image" && message.image && (
                    <Image source={{ uri: message.image }} style={styles.messageImage} />
                  )}
                  
                  {message.type === "voice" && (
                    <View style={styles.voiceMessage}>
                      <Text style={styles.voiceIcon}>🎤</Text>
                      <Text style={styles.voiceText}>Voice Message</Text>
                    </View>
                  )}
                  
                  <Text style={[
                    styles.messageText,
                    message.sender === "user" ? styles.userText : styles.botText
                  ]}>
                    {message.text}
                  </Text>
                  
                  <Text style={styles.timestamp}>
                    {formatTime(message.timestamp)}
                  </Text>
                </View>

                {message.sender === "user" && (
                  <View style={styles.userAvatar}>
                    <Text style={styles.userIcon}>👨‍🌾</Text>
                  </View>
                )}
              </View>
            ))}
            
            {isTyping && (
              <View style={[styles.messageBubble, styles.botMessage]}>
                <View style={styles.botAvatar}>
                  <Text style={styles.botIcon}>🌾</Text>
                </View>
                <View style={[styles.messageContent, styles.botContent]}>
                  <View style={styles.typingIndicator}>
                    <Text style={styles.typingText}>Krishi Sakhi is typing</Text>
                    <View style={styles.typingDots}>
                      <View style={styles.dot} />
                      <View style={styles.dot} />
                      <View style={styles.dot} />
                    </View>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>
        </Animated.View>

        {/* Input Area */}
        <Animated.View style={[styles.inputContainer, getAnimatedStyle(animatedValues.inputContainer)]}>
          <TouchableOpacity 
            style={styles.attachmentButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.attachmentIcon}>📎</Text>
          </TouchableOpacity>
          
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask about crops, weather, pests..."
            placeholderTextColor={COLORS.slate}
            multiline
          />
          
          <TouchableOpacity 
            style={styles.micButton}
            onPress={isRecording ? stopRecording : startRecording}
          >
            <Text style={[
              styles.micIcon,
              isRecording && styles.recordingIcon
            ]}>
              {isRecording ? '⏹' : '🎤'}
            </Text>
            {isRecording && <View style={styles.recordingPulse} />}
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[
              styles.sendButton,
              !inputText.trim() && styles.sendButtonDisabled
            ]}
            onPress={handleSendMessage}
            disabled={!inputText.trim()}
          >
            <Text style={styles.sendIcon}>➤</Text>
          </TouchableOpacity>
        </Animated.View>
      </KeyboardAvoidingView>

      {/* Image Picker Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Share Image</Text>
            <Text style={styles.modalSubtitle}>I can analyze crop diseases, soil conditions, and more</Text>
            
            <View style={styles.modalOptions}>
              <TouchableOpacity 
                style={styles.modalOption}
                onPress={() => {
                  setModalVisible(false)
                  pickImage('camera')
                }}
              >
                <View style={[styles.optionIcon, { backgroundColor: COLORS.skyBlue + '15' }]}>
                  <Text style={styles.optionEmoji}>📷</Text>
                </View>
                <Text style={styles.optionText}>Take Photo</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.modalOption}
                onPress={() => {
                  setModalVisible(false)
                  pickImage('gallery')
                }}
              >
                <View style={[styles.optionIcon, { backgroundColor: COLORS.leafGreen + '15' }]}>
                  <Text style={styles.optionEmoji}>🖼</Text>
                </View>
                <Text style={styles.optionText}>Choose from Gallery</Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              style={styles.modalCancel}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgGradientStart,
  },
  keyboardAvoid: {
    flex: 1,
  },
  
  // Header Styles
  header: {
    backgroundColor: COLORS.white,
    paddingTop: Platform.OS === "ios" ? 50 : StatusBar.currentHeight + 10,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cloud,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },
  backButton: {
    padding: 5,
  },
  backIcon: {
    fontSize: 24,
    color: COLORS.charcoal,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.deepForest,
  },
  headerSubtitle: {
    fontSize: 11,
    color: COLORS.slate,
    marginTop: 2,
  },
  helpButton: {
    padding: 10,
    backgroundColor: COLORS.cloud,
    borderRadius: 20,
  },
  helpIcon: {
    fontSize: 20,
  },

  // Chat Container
  chatContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  messagesContainer: {
    flex: 1,
  },

  // Message Bubbles
  messageBubble: {
    flexDirection: "row",
    marginBottom: 16,
    alignItems: "flex-end",
  },
  userMessage: {
    justifyContent: "flex-end",
  },
  botMessage: {
    justifyContent: "flex-start",
  },
  botAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.leafGreen,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.skyBlue,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  botIcon: {
    fontSize: 18,
  },
  userIcon: {
    fontSize: 18,
  },
  messageContent: {
    maxWidth: "70%",
    padding: 12,
    borderRadius: 18,
  },
  botContent: {
    backgroundColor: COLORS.white,
    borderBottomLeftRadius: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  userContent: {
    backgroundColor: COLORS.deepForest,
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  botText: {
    color: COLORS.charcoal,
  },
  userText: {
    color: COLORS.white,
  },
  timestamp: {
    fontSize: 10,
    marginTop: 4,
    opacity: 0.6,
  },

  // Message Types
  messageImage: {
    width: 200,
    height: 150,
    borderRadius: 12,
    marginBottom: 8,
  },
  voiceMessage: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    padding: 8,
    backgroundColor: COLORS.cloud,
    borderRadius: 8,
  },
  voiceIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  voiceText: {
    fontSize: 12,
    color: COLORS.slate,
    fontWeight: "500",
  },

  // Typing Indicator
  typingIndicator: {
    flexDirection: "row",
    alignItems: "center",
  },
  typingText: {
    fontSize: 12,
    color: COLORS.slate,
    marginRight: 8,
  },
  typingDots: {
    flexDirection: "row",
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.slate,
    marginHorizontal: 1,
    opacity: 0.6,
  },

  // Input Container
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: 15,
    paddingBottom: Platform.OS === "ios" ? 30 : 15,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cloud,
  },
  attachmentButton: {
    padding: 10,
    marginRight: 8,
  },
  attachmentIcon: {
    fontSize: 22,
  },
  textInput: {
    flex: 1,
    maxHeight: 100,
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: COLORS.cloud,
    borderRadius: 20,
    fontSize: 14,
    color: COLORS.charcoal,
  },
  micButton: {
    padding: 10,
    marginHorizontal: 8,
    position: "relative",
  },
  micIcon: {
    fontSize: 22,
  },
  recordingIcon: {
    color: COLORS.coral,
  },
  recordingPulse: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.coral,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.leafGreen,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.slate,
    opacity: 0.5,
  },
  sendIcon: {
    fontSize: 18,
    color: COLORS.white,
    marginLeft: 2,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 30 : 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.charcoal,
    textAlign: "center",
    marginBottom: 5,
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.slate,
    textAlign: "center",
    marginBottom: 25,
  },
  modalOptions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  modalOption: {
    alignItems: "center",
    padding: 15,
  },
  optionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  optionEmoji: {
    fontSize: 24,
  },
  optionText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.charcoal,
  },
  modalCancel: {
    padding: 15,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.cloud,
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.coral,
  },
})

export default ChatbotScreen