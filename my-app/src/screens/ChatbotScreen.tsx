// import React, { useState, useEffect, useRef } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
//   Platform,
//   KeyboardAvoidingView,
//   Keyboard,
//   Animated as RNAnimated,
// } from 'react-native';
// import * as Speech from 'expo-speech';
// import axios from 'axios';
// import { Ionicons } from '@expo/vector-icons';
// import { LinearGradient } from 'expo-linear-gradient';
// import Animated, { FadeIn, FadeInDown, FadeInRight } from 'react-native-reanimated';
// import API_BASE_URL from '../config/api';
// import theme from '../theme/theme';

// // TypeScript Interfaces
// interface Message {
//   id: string;
//   text: string;
//   isUser: boolean;
//   timestamp: Date;
// }

// const ChatbotScreen: React.FC = () => {
//   // Refs
//   const scrollViewRef = useRef<ScrollView>(null);
//   const inputRef = useRef<TextInput>(null);
//   const pulseAnim = useRef(new RNAnimated.Value(1)).current;

//   // State with TypeScript types
//   const [messages, setMessages] = useState<Message[]>([{
//     id: '0',
//     text: 'Hello! I am your AgriAI Assistant. How can I help you today?',
//     isUser: false,
//     timestamp: new Date()
//   }]);

//   const [inputText, setInputText] = useState<string>('');
//   const [loading, setLoading] = useState<boolean>(false);
//   const [listening, setListening] = useState<boolean>(false);
//   const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
//   const [showSuggestions, setShowSuggestions] = useState<boolean>(true);

//   // Generate a unique ID for messages
//   const generateId = (): string => {
//     return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
//   };

//   // Add a new message to the chat
//   const addMessage = (text: string, isUser: boolean) => {
//     const newMessage: Message = {
//       id: generateId(),
//       text,
//       isUser,
//       timestamp: new Date(),
//     };
//     setMessages((prev) => [...prev, newMessage]);

//     // Scroll to bottom after adding a message
//     setTimeout(() => {
//       scrollViewRef.current?.scrollToEnd({ animated: true });
//     }, 100);
//   };

//   // Auto-scroll to the bottom when new messages arrive
//   useEffect(() => {
//     // Use a short delay to ensure the new message is rendered
//     const scrollTimeout = setTimeout(() => {
//       scrollViewRef.current?.scrollToEnd({ animated: true });
//     }, 100);

//     return () => clearTimeout(scrollTimeout);
//   }, [messages]);

//   // Scroll to bottom when keyboard appears
//   useEffect(() => {
//     const keyboardDidShowListener = Keyboard.addListener(
//       'keyboardDidShow',
//       () => {
//         scrollViewRef.current?.scrollToEnd({ animated: true });
//       }
//     );

//     return () => {
//       keyboardDidShowListener.remove();
//     };
//   }, []);

//   // Check if the backend server is reachable and test the endpoints
//   useEffect(() => {
//     const checkServerConnection = async () => {
//       try {
//         console.log('Checking server connection...');

//         // First try the get-response endpoint
//         try {
//           console.log('Testing get-response endpoint...');
//           const testResponse = await axios.post(`${API_BASE_URL}/get-response`, {
//             text: 'test connection' // Using 'text' parameter as expected by the backend
//           });
//           console.log('get-response test result:', testResponse.data);
//           console.log('Server is reachable via get-response!');
//           return; // Exit early if successful
//         } catch (getResponseError) {
//           console.error('Error with get-response endpoint:', getResponseError);
//           // Continue to fallback
//         }

//         // Fallback to simple-response endpoint
//         console.log('Testing simple-response endpoint...');
//         const testResponse = await axios.post(`${API_BASE_URL}/simple-response`, {
//           message: 'test connection'
//         });
//         console.log('simple-response test result:', testResponse.data);
//         console.log('Server is reachable via simple-response!');
//       } catch (error) {
//         console.error('Server connection error:', error);
//         // Add a message to the chat about the connection issue
//         const newMessage: Message = {
//           id: generateId(),
//           text: "I'm having trouble connecting to the server. Please check if the backend is running on port 8000.",
//           isUser: false,
//           timestamp: new Date(),
//         };
//         setMessages((prev) => [...prev, newMessage]);
//       }
//     };

//     // Run the check when component mounts
//     checkServerConnection();
//   }, []);

//   // Format response text
//   const formatResponse = (text: string): string => {
//     let formatted = text
//       .replace(/(\d+\.\s)/g, '\n\n$1')
//       .replace(/:\s/g, ':\n')
//       .replace(/-\n/g, '-')
//       .replace(/\(\s*(\d+)\.\s*(\d+)-\s*(\d+)\.\s*(\d+)\)/g, '($1.$2-$3.$4)')
//       .replace(/\n{3,}/g, '\n\n')
//       .replace(/\n(?=\d)/g, ' ');
//     return formatted.trim();
//   };

//   // Start speech recognition
//   const startListening = async () => {
//     try {
//       setListening(true);

//       // In a real app, you would integrate with a speech-to-text API here
//       // For this demo, we'll simulate speech recognition with a random farming question
//       const farmingQuestions = [
//         "How do I treat tomato blight?",
//         "What's the best time to plant corn?",
//         "How can I improve soil drainage?",
//         "What crops grow well in clay soil?",
//         "How to prevent pest infestation naturally?"
//       ];

//       // Play a sound to indicate listening
//       Speech.speak('Listening...', {
//         rate: 1.2,
//         pitch: 1.0,
//       });

//       // Simulate processing time
//       setTimeout(() => {
//         // Pick a random question
//         const randomQuestion = farmingQuestions[Math.floor(Math.random() * farmingQuestions.length)];

//         // Set the input text to the random question
//         setInputText(randomQuestion);
//         setListening(false);

//         // Automatically send the question after a short delay
//         setTimeout(() => {
//           // Use the randomQuestion directly to avoid race conditions with state updates
//           addMessage(randomQuestion, true);

//           // Show loading state
//           setLoading(true);

//           // Hide suggestions after first question
//           setShowSuggestions(false);

//           // Send the API request
//           axios.post(`${API_BASE_URL}/get-response`, {
//             text: randomQuestion || '' // Changed to 'text' to match backend expectations
//           })
//             .then(res => {
//               if (res.data && res.data.response) {
//                 const formattedResponse = formatResponse(res.data.response);
//                 addMessage(formattedResponse, false);
//               } else {
//                 addMessage("I'm sorry, I received an invalid response format. Please try again.", false);
//               }
//             })
//             .catch(error => {
//               console.error('Error generating response:', error);
//               addMessage("I'm sorry, an error occurred. Please try again.", false);
//             })
//             .finally(() => {
//               setLoading(false);
//             });
//         }, 500);

//       }, 2000);
//     } catch (error) {
//       setListening(false);
//       Alert.alert('Error', 'Failed to start speech recognition.');
//       console.error('Speech recognition error:', error);
//     }
//   };

//   // Stop speech recognition
//   const stopListening = async () => {
//     try {
//       await Speech.stop();
//       setListening(false);
//     } catch (error) {
//       console.error('Error stopping speech:', error);
//     }
//   };

//   // Reset input - kept for future use
//   // const resetInput = () => {
//   //   setInputText('');
//   //   stopListening();
//   // };

//   // Speak the response
//   const speakResponse = async (text: string) => {
//     if (isSpeaking) {
//       await Speech.stop();
//       setIsSpeaking(false);
//       return;
//     }

//     try {
//       setIsSpeaking(true);
//       Speech.speak(text, {
//         language: 'en',
//         pitch: 1.0,
//         rate: 0.9,
//         onDone: () => setIsSpeaking(false),
//         onError: () => setIsSpeaking(false),
//       });
//     } catch (error) {
//       setIsSpeaking(false);
//       console.error('Error speaking response:', error);
//     }
//   };

//   // Clear the chat history
//   const clearChat = () => {
//     setMessages([{
//       id: '0',
//       text: 'Hello! I am your AgriAI Assistant. How can I help you today?',
//       isUser: false,
//       timestamp: new Date()
//     }]);
//     setInputText('');
//     setShowSuggestions(true);
//   };

//   // Generate AI response
//   const handleGenerateResponse = async () => {
//     if (!inputText.trim()) {
//       Alert.alert('Input Required', 'Please enter some text first.');
//       return;
//     }

//     // Add user message to chat
//     addMessage(inputText, true);

//     // Clear input field
//     const userQuery = inputText;
//     setInputText('');

//     // Hide suggestions after first question
//     setShowSuggestions(false);

//     // Show loading state
//     setLoading(true);

//     try {
//       console.log('Sending request to:', `${API_BASE_URL}/get-response`);
//       console.log('Request payload:', { text: userQuery });

//       // First try the get-response endpoint
//       try {
//         const res = await axios.post(`${API_BASE_URL}/get-response`, {
//           text: userQuery || '' // Changed to 'text' to match backend expectations
//         });

//         console.log('Response received:', res.data);

//         if (res.data && res.data.response) {
//           const formattedResponse = formatResponse(res.data.response);

//           // Add AI response to chat
//           addMessage(formattedResponse, false);
//           return; // Exit early if successful
//         } else {
//           console.error('Invalid response format from get-response:', res.data);
//           // Continue to fallback
//         }
//       } catch (getResponseError) {
//         console.error('Error with get-response endpoint:', getResponseError);
//         // Continue to fallback
//       }

//       // Fallback to simple-response endpoint if get-response fails
//       try {
//         console.log('Trying fallback to simple-response endpoint');
//         const fallbackRes = await axios.post(`${API_BASE_URL}/simple-response`, {
//           message: userQuery || ''
//         });

//         console.log('Fallback response received:', fallbackRes.data);

//         if (fallbackRes.data && fallbackRes.data.response) {
//           const formattedResponse = formatResponse(fallbackRes.data.response);

//           // Add AI response to chat
//           addMessage(formattedResponse, false);
//         } else {
//           console.error('Invalid response format from simple-response:', fallbackRes.data);
//           addMessage("I'm sorry, I received an invalid response format. Please try again.", false);
//         }
//       } catch (fallbackError) {
//         console.error('Error with fallback endpoint:', fallbackError);

//         if (axios.isAxiosError(fallbackError)) {
//           if (fallbackError.response) {
//             // Server responded with an error status code
//             console.error('Response data:', fallbackError.response.data);
//             console.error('Response status:', fallbackError.response.status);

//             const errorMessage = fallbackError.response.data?.detail ||
//               `Server error (${fallbackError.response.status}): Please try again later.`;

//             addMessage(`I'm sorry, I encountered an error: ${errorMessage}`, false);
//           } else if (fallbackError.request) {
//             // Request was made but no response received
//             console.error('No response received:', fallbackError.request);
//             addMessage("I'm sorry, I didn't receive a response from the server. Please check your internet connection and try again.", false);
//           } else {
//             // Error in setting up the request
//             console.error('Request setup error:', fallbackError.message);
//             addMessage("I'm sorry, there was an error setting up the request. Please try again.", false);
//           }
//         } else {
//           // Non-Axios error
//           console.error('Non-Axios error:', fallbackError);
//           addMessage("I'm sorry, an unexpected error occurred. Please try again.", false);
//         }
//       }
//     } catch (error) {
//       console.error('Unexpected error in handleGenerateResponse:', error);
//       addMessage("I'm sorry, an unexpected error occurred. Please try again.", false);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Suggested questions for farmers
//   const suggestions = [
//     "What crops are suitable for sandy soil?",
//     "How to prevent tomato leaf diseases?",
//     "Best practices for organic farming?",
//     "How to improve soil fertility naturally?",
//     "When is the best time to plant wheat?",
//     "How to control pests organically?",
//     "Best irrigation methods for vegetables?",
//     "How to increase crop yield?"
//   ];

//   // Handle suggestion click
//   const handleSuggestionClick = (suggestion: string) => {
//     setInputText(suggestion);

//     // Automatically send the message after a short delay
//     setTimeout(() => {
//       // Just use the handleGenerateResponse function to handle the suggestion
//       // This ensures consistent behavior and error handling
//       addMessage(suggestion, true);
//       setShowSuggestions(false);
//       setLoading(true);

//       // Use the same API call logic as handleGenerateResponse
//       axios.post(`${API_BASE_URL}/get-response`, {
//         text: suggestion || '' // Changed to 'text' to match backend expectations
//       })
//         .then(res => {
//           if (res.data && res.data.response) {
//             const formattedResponse = formatResponse(res.data.response);
//             addMessage(formattedResponse, false);
//           } else {
//             console.error('Invalid response format from get-response:', res.data);
//             // Try fallback to simple-response
//             return axios.post(`${API_BASE_URL}/simple-response`, {
//               message: suggestion || ''
//             });
//           }
//         })
//         .then(fallbackRes => {
//           if (fallbackRes && fallbackRes.data && fallbackRes.data.response) {
//             const formattedResponse = formatResponse(fallbackRes.data.response);
//             addMessage(formattedResponse, false);
//           }
//         })
//         .catch(error => {
//           console.error('Error generating response:', error);
//           addMessage("I'm sorry, an error occurred. Please try again.", false);
//         })
//         .finally(() => {
//           setLoading(false);
//           setInputText('');
//         });
//     }, 300);
//   };

//   // Format timestamp
//   const formatTime = (date: Date): string => {
//     return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
//   };

//   return (
//     <KeyboardAvoidingView
//       style={styles.container}
//       behavior={Platform.OS === 'ios' ? 'padding' : undefined}
//       keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
//     >
//       {/* Header */}
//       <Animated.View entering={FadeInDown.duration(500)}>
//         <LinearGradient
//           colors={[theme.colors.primary, theme.colors.primaryLight]}
//           style={styles.header}
//         >
//           <Animated.View entering={FadeIn.delay(300).duration(800)}>
//             <Text style={styles.title}>AgriAI Assistant</Text>
//             <Text style={styles.subtitle}>Your farming knowledge companion</Text>
//           </Animated.View>
//         </LinearGradient>
//       </Animated.View>

//       {/* Chat Messages */}
//       <ScrollView
//         ref={scrollViewRef}
//         style={styles.messagesContainer}
//         contentContainerStyle={styles.messagesContent}
//         showsVerticalScrollIndicator={false}
//       >
//         {messages.map((message) => (
//           <Animated.View
//             key={message.id}
//             entering={message.id === '0' ? FadeInDown.delay(300).duration(500) :
//                      message.isUser ? FadeInRight.duration(300) : FadeInDown.duration(300)}
//             style={[
//               styles.messageBubble,
//               message.isUser ? styles.userBubble : styles.aiBubble,
//             ]}
//           >
//             <View style={styles.messageHeader}>
//               {!message.isUser && (
//                 <Ionicons name="leaf" size={16} color={theme.colors.primary} style={styles.messageIcon} />
//               )}
//               <Text style={styles.messageSender}>
//                 {message.isUser ? 'You' : 'AgriAI'}
//               </Text>
//               <Text style={styles.messageTime}>{formatTime(message.timestamp)}</Text>
//             </View>

//             <Text style={styles.messageText}>{message.text}</Text>

//             {!message.isUser && (
//               <TouchableOpacity
//                 style={styles.speakButton}
//                 onPress={() => speakResponse(message.text)}
//               >
//                 <Ionicons
//                   name={isSpeaking ? "volume-mute" : "volume-medium"}
//                   size={20}
//                   color={theme.colors.primary}
//                 />
//               </TouchableOpacity>
//             )}
//           </Animated.View>
//         ))}

//         {loading && (
//           <View style={styles.loadingContainer}>
//             <RNAnimated.View
//               style={[
//                 styles.pulsingDot,
//                 { transform: [{ scale: pulseAnim }] }
//               ]}
//             />
//             <Text style={styles.loadingText}>AgriAI is thinking...</Text>
//           </View>
//         )}
//       </ScrollView>

//       {/* Suggestions */}
//       {showSuggestions && (
//         <Animated.View entering={FadeInDown.delay(500).duration(500)} style={styles.suggestionsContainer}>
//           <Text style={styles.suggestionsTitle}>Try asking about:</Text>
//           <View style={styles.suggestionsContent}>
//             {suggestions.map((suggestion, index) => (
//               <TouchableOpacity
//                 key={index}
//                 style={styles.suggestionChip}
//                 onPress={() => handleSuggestionClick(suggestion)}
//               >
//                 <Text style={styles.suggestionText}>{suggestion}</Text>
//               </TouchableOpacity>
//             ))}
//           </View>
//         </Animated.View>
//       )}

//       {/* Input Area */}
//       <View style={styles.inputContainer}>
//         <TextInput
//           ref={inputRef}
//           style={styles.input}
//           value={inputText}
//           onChangeText={setInputText}
//           placeholder="Type your question here..."
//           placeholderTextColor={theme.colors.textLight}
//           multiline
//           maxLength={500}
//           onSubmitEditing={() => {
//             if (inputText.trim()) {
//               handleGenerateResponse();
//             } else {
//               Keyboard.dismiss();
//             }
//           }}
//         />

//         <View style={styles.inputActions}>
//           <TouchableOpacity
//             style={[styles.actionButton, listening && styles.activeButton]}
//             onPress={listening ? stopListening : startListening}
//             disabled={loading}
//           >
//             {listening ? (
//               <RNAnimated.View
//                 style={{
//                   transform: [{ scale: pulseAnim }]
//                 }}
//               >
//                 <Ionicons
//                   name="mic"
//                   size={24}
//                   color={theme.colors.card}
//                 />
//               </RNAnimated.View>
//             ) : (
//               <Ionicons
//                 name="mic-outline"
//                 size={24}
//                 color={theme.colors.primary}
//               />
//             )}
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={[styles.actionButton, styles.sendButton, !inputText.trim() && styles.disabledButton]}
//             onPress={handleGenerateResponse}
//             disabled={!inputText.trim() || loading}
//           >
//             {loading ? (
//               <ActivityIndicator color={theme.colors.card} size="small" />
//             ) : (
//               <Ionicons name="send" size={24} color={theme.colors.card} />
//             )}
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Footer Actions */}
//       <View style={styles.footerActions}>
//         <TouchableOpacity style={styles.footerButton} onPress={clearChat}>
//           <Ionicons name="trash-outline" size={20} color={theme.colors.textSecondary} />
//           <Text style={styles.footerButtonText}>Clear Chat</Text>
//         </TouchableOpacity>
//       </View>
//     </KeyboardAvoidingView>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: theme.colors.background,
//   },
//   header: {
//     padding: theme.spacing.md,
//     paddingTop: Platform.OS === 'ios' ? theme.spacing.xl : theme.spacing.md,
//     borderBottomLeftRadius: theme.borderRadius.lg,
//     borderBottomRightRadius: theme.borderRadius.lg,
//     alignItems: 'center',
//     ...theme.shadows.md,
//   },
//   title: {
//     fontSize: theme.typography.fontSizes['2xl'],
//     fontWeight: '700',
//     color: theme.colors.card,
//     marginBottom: theme.spacing.xs,
//   },
//   subtitle: {
//     fontSize: theme.typography.fontSizes.md,
//     color: theme.colors.card,
//     opacity: 0.9,
//   },
//   messagesContainer: {
//     flex: 1,
//   },
//   messagesContent: {
//     padding: theme.spacing.md,
//     paddingBottom: theme.spacing.xl,
//   },
//   messageBubble: {
//     maxWidth: '85%',
//     padding: theme.spacing.md,
//     borderRadius: theme.borderRadius.lg,
//     marginBottom: theme.spacing.md,
//     ...theme.shadows.sm,
//   },
//   userBubble: {
//     backgroundColor: theme.colors.primaryLight,
//     alignSelf: 'flex-end',
//     borderBottomRightRadius: 0,
//   },
//   aiBubble: {
//     backgroundColor: theme.colors.card,
//     alignSelf: 'flex-start',
//     borderBottomLeftRadius: 0,
//   },
//   messageHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: theme.spacing.xs,
//   },
//   messageIcon: {
//     marginRight: theme.spacing.xs,
//   },
//   messageSender: {
//     fontSize: theme.typography.fontSizes.sm,
//     fontWeight: '600',
//     color: theme.colors.textSecondary,
//     marginRight: theme.spacing.sm,
//   },
//   messageTime: {
//     fontSize: theme.typography.fontSizes.xs,
//     color: theme.colors.textLight,
//   },
//   messageText: {
//     fontSize: theme.typography.fontSizes.md,
//     lineHeight: 22,
//     color: theme.colors.text,
//   },
//   speakButton: {
//     alignSelf: 'flex-end',
//     padding: theme.spacing.xs,
//     marginTop: theme.spacing.xs,
//   },
//   loadingContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     alignSelf: 'flex-start',
//     backgroundColor: theme.colors.card,
//     padding: theme.spacing.md,
//     borderRadius: theme.borderRadius.lg,
//     marginBottom: theme.spacing.md,
//     ...theme.shadows.sm,
//   },
//   pulsingDot: {
//     width: 12,
//     height: 12,
//     borderRadius: 6,
//     backgroundColor: theme.colors.primary,
//     marginRight: theme.spacing.sm,
//   },
//   loadingText: {
//     fontSize: theme.typography.fontSizes.sm,
//     color: theme.colors.textSecondary,
//   },
//   suggestionsContainer: {
//     padding: theme.spacing.md,
//     backgroundColor: theme.colors.background,
//   },
//   suggestionsTitle: {
//     fontSize: theme.typography.fontSizes.sm,
//     fontWeight: '600',
//     color: theme.colors.textSecondary,
//     marginBottom: theme.spacing.sm,
//   },
//   suggestionsContent: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//   },
//   suggestionChip: {
//     backgroundColor: theme.colors.card,
//     borderRadius: theme.borderRadius.full,
//     paddingHorizontal: theme.spacing.md,
//     paddingVertical: theme.spacing.sm,
//     marginRight: theme.spacing.sm,
//     marginBottom: theme.spacing.sm,
//     borderWidth: 1,
//     borderColor: theme.colors.primaryLight,
//     ...theme.shadows.sm,
//   },
//   suggestionText: {
//     fontSize: theme.typography.fontSizes.sm,
//     color: theme.colors.primary,
//     fontWeight: '500',
//   },
//   inputContainer: {
//     flexDirection: 'row',
//     alignItems: 'flex-end',
//     padding: theme.spacing.md,
//     backgroundColor: theme.colors.card,
//     borderTopWidth: 1,
//     borderTopColor: theme.colors.border,
//     ...theme.shadows.md,
//   },
//   input: {
//     flex: 1,
//     backgroundColor: theme.colors.background,
//     borderRadius: theme.borderRadius.lg,
//     padding: theme.spacing.md,
//     paddingTop: theme.spacing.md,
//     maxHeight: 120,
//     fontSize: theme.typography.fontSizes.md,
//     color: theme.colors.text,
//   },
//   inputActions: {
//     flexDirection: 'row',
//     marginLeft: theme.spacing.sm,
//   },
//   actionButton: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     backgroundColor: theme.colors.background,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginLeft: theme.spacing.xs,
//     ...theme.shadows.sm,
//   },
//   activeButton: {
//     backgroundColor: theme.colors.primary,
//   },
//   sendButton: {
//     backgroundColor: theme.colors.primary,
//   },
//   disabledButton: {
//     opacity: 0.5,
//   },
//   footerActions: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     paddingVertical: theme.spacing.sm,
//     backgroundColor: theme.colors.card,
//   },
//   footerButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: theme.spacing.sm,
//   },
//   footerButtonText: {
//     fontSize: theme.typography.fontSizes.sm,
//     color: theme.colors.textSecondary,
//     marginLeft: theme.spacing.xs,
//   },
// });

// export default ChatbotScreen;
import { useState, useEffect, useRef } from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import axios from "axios";
import { FaMicrophone, FaSync, FaBolt, FaLeaf, FaHistory, FaComments, FaSpinner, FaVolumeUp, FaTrash } from "react-icons/fa";
import "./ChatbotScreen.css";

interface HistoryItem {
    question: string;
    answer: string;
    timestamp: Date;
}

// Define backend URLs with multiple port options
const BACKEND_URLS = {
    // Standard ports
    localhost8000: "http://localhost:8000",
    ip8000: "http://127.0.0.1:8000",
    // Alternative ports
    localhost5000: "http://localhost:5000",
    ip5000: "http://127.0.0.1:5000",
    // FastAPI default port
    localhost8080: "http://localhost:8080",
    ip8080: "http://127.0.0.1:8080"
};

const ChatbotScreen: React.FC = () => {
    const { transcript, listening, resetTranscript } = useSpeechRecognition();
    const [response, setResponse] = useState<string>("");
    const [inputText, setInputText] = useState<string>("");
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [suggestions] = useState<string[]>([
        "What crops are suitable for sandy soil?",
        "How to prevent tomato leaf diseases?",
        "Best practices for organic farming?",
        "How to improve soil fertility naturally?",
        "When is the best time to plant wheat?"
    ]);

    const responseContainerRef = useRef<HTMLDivElement>(null);

    // Format the response text for better readability
    const formatResponse = (text: string): string => {
        let formatted = text.replace(/(\d+\.\s)/g, "\n\n$1");
        formatted = formatted.replace(/:\s/g, ":\n");
        formatted = formatted.replace(/-\n/g, "-");
        formatted = formatted.replace(/\(\s*(\d+)\.\s*(\d+)-\s*(\d+)\.\s*(\d+)\)/g, "($1.$2-$3.$4)");
        formatted = formatted.replace(/\n{3,}/g, "\n\n");
        formatted = formatted.replace(/\n(?=\d)/g, " ");
        return formatted.trim();
    };

    // Format timestamp for display
    const formatTime = (date: Date): string => {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    // Check server connection on component mount
    useEffect(() => {
        const checkServerConnection = async () => {
            try {
                // Try all possible backend URLs
                const urlsToTry = Object.entries(BACKEND_URLS);
                let connected = false;

                for (const [urlKey, url] of urlsToTry) {
                    // First try the health endpoint
                    try {
                        console.log(`Trying ${urlKey} health endpoint...`);
                        await axios.get(`${url}/health`);
                        console.log(`✅ Connected to backend at ${url}/health`);
                        connected = true;
                        break;
                    } catch (healthError) {
                        console.log(`❌ Health endpoint not available at ${url}`);

                        // Then try the root URL
                        try {
                            console.log(`Trying ${urlKey} root URL...`);
                            await axios.get(url);
                            console.log(`✅ Connected to backend root at ${url}`);
                            connected = true;
                            break;
                        } catch (rootError) {
                            console.log(`❌ Could not connect to ${url}`);
                        }
                    }
                }

                if (!connected) {
                    // If we get here, all connection attempts failed
                    throw new Error("Could not connect to any backend URL");
                }
            } catch (error) {
                console.error("Server connection error:", error);
                setError(
                    "Unable to connect to the AI server. Please check if the backend is running. " +
                    "The server should be running on one of these ports: 8000, 5000, or 8080."
                );
            }
        };

        checkServerConnection();
    }, []);

    // Handle generating AI response
    const handleGenerateResponse = async (): Promise<void> => {
        const userInput = transcript || inputText;
        if (!userInput) {
            setError("Please speak or enter some text first.");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Log the request payload for debugging
            console.log("Request payload:", { message: userInput });

            // Try all URLs for get-response endpoint
            const urlsToTry = Object.entries(BACKEND_URLS);
            let responseReceived = false;

            // First try all URLs with get-response endpoint
            for (const [urlKey, url] of urlsToTry) {
                try {
                    console.log(`Trying get-response endpoint at ${urlKey}...`);

                    // Try different request formats
                    let response = null;

                    // Format 1: { message: userInput }
                    try {
                        console.log(`Trying format: { message: "${userInput}" }`);
                        response = await axios.post(`${url}/get-response`, { message: userInput });
                        console.log(`Format 1 succeeded!`);
                    } catch (format1Error: any) {
                        console.log(`Format 1 failed: ${format1Error.message}`);

                        // Format 2: { text: userInput }
                        try {
                            console.log(`Trying format: { text: "${userInput}" }`);
                            response = await axios.post(`${url}/get-response`, { text: userInput });
                            console.log(`Format 2 succeeded!`);
                        } catch (format2Error: any) {
                            console.log(`Format 2 failed: ${format2Error.message}`);

                            // Format 3: { query: userInput }
                            try {
                                console.log(`Trying format: { query: "${userInput}" }`);
                                response = await axios.post(`${url}/get-response`, { query: userInput });
                                console.log(`Format 3 succeeded!`);
                            } catch (format3Error: any) {
                                console.log(`Format 3 failed: ${format3Error.message}`);

                                // Format 4: Just the string
                                try {
                                    console.log(`Trying format: plain text "${userInput}"`);
                                    response = await axios.post(`${url}/get-response`, userInput, {
                                        headers: {
                                            'Content-Type': 'text/plain'
                                        }
                                    });
                                    console.log(`Format 4 succeeded!`);
                                } catch (format4Error: any) {
                                    console.log(`Format 4 failed: ${format4Error.message}`);
                                    // All formats failed, throw the last error
                                    throw format4Error;
                                }
                            }
                        }
                    }

                    // If we got a response, process it
                    if (response && response.data && response.data.response) {
                        const formattedResponse = formatResponse(response.data.response);
                        setResponse(formattedResponse);

                        // Add to history with timestamp
                        const newHistoryItem: HistoryItem = {
                            question: userInput,
                            answer: formattedResponse,
                            timestamp: new Date()
                        };

                        setHistory(prevHistory => [newHistoryItem, ...prevHistory]);

                        // Clear input after successful response
                        resetTranscript();
                        setInputText("");

                        console.log(`✅ Successfully got response from ${urlKey}`);
                        responseReceived = true;
                        break;
                    } else {
                        console.log(`Got response but no data.response field`);
                        throw new Error(`Invalid response format from ${urlKey}`);
                    }
                } catch (error) {
                    console.error(`Error with ${urlKey} get-response:`, error);
                    // Continue to next URL
                }
            }

            // If get-response failed on all URLs, try simple-response
            if (!responseReceived) {
                console.error("All get-response attempts failed, trying simple-response...");
                setError("Primary AI endpoint failed. Trying backup endpoint...");

                // Try all URLs with simple-response endpoint
                for (const [urlKey, url] of urlsToTry) {
                    try {
                        console.log(`Trying simple-response endpoint at ${urlKey}...`);
                        const fallbackRes = await axios.post(`${url}/simple-response`, {
                            message: userInput
                        });

                        if (fallbackRes.data && fallbackRes.data.response) {
                            const formattedResponse = formatResponse(fallbackRes.data.response);
                            setResponse(formattedResponse);
                            setError(null);

                            // Add to history
                            const newHistoryItem: HistoryItem = {
                                question: userInput,
                                answer: formattedResponse,
                                timestamp: new Date()
                            };

                            setHistory(prevHistory => [newHistoryItem, ...prevHistory]);

                            // Clear input
                            resetTranscript();
                            setInputText("");

                            console.log(`✅ Successfully got fallback response from ${urlKey}`);
                            responseReceived = true;
                            break;
                        }
                    } catch (fallbackError) {
                        console.error(`Error with ${urlKey} simple-response:`, fallbackError);
                        // Continue to next URL
                    }
                }
            }

            // If all attempts failed
            if (!responseReceived) {
                setError(
                    "All AI endpoints failed. Please check if the backend server is running. " +
                    "The server should be running on one of these ports: 8000, 5000, or 8080."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    // Handle suggestion click
    const handleSuggestionClick = (suggestion: string) => {
        setInputText(suggestion);
    };

    // Clear chat history
    const clearHistory = () => {
        setHistory([]);
        setResponse("");
    };

    return (
        <div className="app-container">
            {/* Header */}
            <div className="header">
                <h1><FaLeaf /> AgriAI Assistant</h1>
                <p>Your farming knowledge companion</p>
            </div>

            <div className="content-wrapper" style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                {/* History Panel */}
                <div className="history-container">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2><FaHistory /> History</h2>
                        {history.length > 0 && (
                            <button
                                onClick={clearHistory}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: 'var(--text-secondary)'
                                }}
                                title="Clear history"
                            >
                                <FaTrash />
                            </button>
                        )}
                    </div>

                    {history.length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', textAlign: 'center' }}>
                            Your conversation history will appear here
                        </p>
                    ) : (
                        <ul className="history-list">
                            {history.map((item, index) => (
                                <li key={index} onClick={() => setResponse(item.answer)}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span className="history-question">{item.question}</span>
                                        <small style={{ color: 'var(--text-light)', fontSize: '0.75rem' }}>
                                            {formatTime(item.timestamp)}
                                        </small>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Main Chat Area */}
                <div className="assistant-container">
                    <h2><FaComments /> AgriAI Chat</h2>

                    {/* Response Container */}
                    <div className="response-container" ref={responseContainerRef}>
                        {/* Suggestions */}
                        {!response && !loading && !error && (
                            <div style={{ marginBottom: '1rem' }}>
                                <h3 style={{ fontSize: '1rem', color: 'var(--primary)', marginBottom: '0.5rem' }}>
                                    Try asking about:
                                </h3>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                    {suggestions.map((suggestion, index) => (
                                        <div
                                            key={index}
                                            onClick={() => handleSuggestionClick(suggestion)}
                                            style={{
                                                backgroundColor: 'var(--background)',
                                                border: '1px solid var(--primary-light)',
                                                borderRadius: 'var(--radius-full)',
                                                padding: '0.5rem 1rem',
                                                fontSize: '0.875rem',
                                                color: 'var(--primary)',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s ease'
                                            }}
                                            onMouseOver={(e) => {
                                                e.currentTarget.style.backgroundColor = 'var(--primary-lighter)';
                                                e.currentTarget.style.color = 'white';
                                            }}
                                            onMouseOut={(e) => {
                                                e.currentTarget.style.backgroundColor = 'var(--background)';
                                                e.currentTarget.style.color = 'var(--primary)';
                                            }}
                                        >
                                            {suggestion}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="formatted-response">
                            {loading ? (
                                <div className="loading">
                                    <FaSpinner style={{ animation: 'spin 1s linear infinite' }} />
                                    <span style={{ marginLeft: '0.5rem' }}>AgriAI is thinking...</span>
                                </div>
                            ) : error ? (
                                <div style={{ color: 'var(--error)', padding: '1rem', textAlign: 'center' }}>
                                    {error}
                                </div>
                            ) : response ? (
                                <>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                        <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>
                                            <FaLeaf style={{ marginRight: '0.5rem' }} />
                                            AgriAI Response
                                        </span>
                                        <button
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                color: 'var(--primary)'
                                            }}
                                            title="Read aloud"
                                        >
                                            <FaVolumeUp />
                                        </button>
                                    </div>
                                    {response.split("\n").map((line, i) => (
                                        <p key={i} className="response-line">{line}</p>
                                    ))}
                                </>
                            ) : (
                                <p className="placeholder">AI response will appear here...</p>
                            )}
                        </div>
                    </div>

                    {/* Input Section */}
                    <div className="input-section">
                        <textarea
                            value={transcript || inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Type your farming question here..."
                            rows={4}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && e.ctrlKey) {
                                    e.preventDefault();
                                    handleGenerateResponse();
                                }
                            }}
                        ></textarea>
                        <small style={{ display: 'block', color: 'var(--text-light)', marginTop: '-0.75rem', marginBottom: '0.75rem' }}>
                            Press Ctrl+Enter to send
                        </small>

                        <div className="button-group">
                            <button
                                onClick={() => SpeechRecognition.startListening()}
                                className={`listen-btn ${listening ? "active" : ""}`}
                                disabled={loading}
                            >
                                <FaMicrophone /> {listening ? "Listening..." : "Speak"}
                            </button>
                            <button
                                className="reset-btn"
                                onClick={() => {
                                    resetTranscript();
                                    setInputText("");
                                }}
                                disabled={loading || (!transcript && !inputText)}
                            >
                                <FaSync /> Reset
                            </button>
                            <button
                                className="generate-btn"
                                onClick={handleGenerateResponse}
                                disabled={loading || (!transcript && !inputText)}
                            >
                                {loading ? <FaSpinner style={{ animation: 'spin 1s linear infinite' }} /> : <FaBolt />}
                                {loading ? "Processing..." : "Get Response"}
                            </button>

                            {/* Debug button - only visible in development */}
                            {process.env.NODE_ENV === 'development' && (
                                <button
                                    style={{
                                        fontSize: '0.75rem',
                                        padding: '0.25rem 0.5rem',
                                        backgroundColor: 'transparent',
                                        border: '1px solid #ccc',
                                        borderRadius: '4px',
                                        marginLeft: '8px',
                                        cursor: 'pointer',
                                        color: '#666'
                                    }}
                                    onClick={async () => {
                                        try {
                                            // Try all URLs
                                            const urlsToTry = Object.entries(BACKEND_URLS);
                                            let success = false;
                                            let results = [];

                                            // Test simple-response endpoint
                                            results.push(`----- Testing simple-response endpoint -----`);
                                            for (const [urlKey, url] of urlsToTry) {
                                                try {
                                                    console.log(`Testing ${urlKey} simple-response...`);
                                                    const testRes = await axios.post(`${url}/simple-response`, {
                                                        message: "Hello"
                                                    });
                                                    results.push(`✅ ${urlKey}: Success - ${testRes.data ? 'Got response' : 'No data'}`);
                                                    success = true;
                                                } catch (urlErr) {
                                                    results.push(`❌ ${urlKey}: ${urlErr.message}`);
                                                }
                                            }

                                            // Test get-response endpoint with different formats
                                            results.push(`\n----- Testing get-response endpoint -----`);

                                            // Only test the first working URL to save time
                                            const workingUrl = urlsToTry.find(([key, _]) => {
                                                return results.some(result => result.includes(`✅ ${key}: Success`));
                                            });

                                            if (workingUrl) {
                                                const [urlKey, url] = workingUrl;
                                                results.push(`Testing formats on ${urlKey}...`);

                                                // Format 1: { message: "Hello" }
                                                try {
                                                    await axios.post(`${url}/get-response`, { message: "Hello" });
                                                    results.push(`✅ Format 1 { message: "Hello" }: Success`);
                                                } catch (format1Err) {
                                                    results.push(`❌ Format 1 { message: "Hello" }: ${format1Err.message}`);
                                                }

                                                // Format 2: { text: "Hello" }
                                                try {
                                                    await axios.post(`${url}/get-response`, { text: "Hello" });
                                                    results.push(`✅ Format 2 { text: "Hello" }: Success`);
                                                } catch (format2Err) {
                                                    results.push(`❌ Format 2 { text: "Hello" }: ${format2Err.message}`);
                                                }

                                                // Format 3: { query: "Hello" }
                                                try {
                                                    await axios.post(`${url}/get-response`, { query: "Hello" });
                                                    results.push(`✅ Format 3 { query: "Hello" }: Success`);
                                                } catch (format3Err) {
                                                    results.push(`❌ Format 3 { query: "Hello" }: ${format3Err.message}`);
                                                }
                                            } else {
                                                results.push(`No working URL found to test get-response formats`);
                                            }

                                            if (success) {
                                                alert(`API Test Results:\n\n${results.join('\n')}`);
                                            } else {
                                                alert(`All API Tests Failed:\n\n${results.join('\n')}\n\nPlease check if the backend server is running.`);
                                            }
                                        } catch (err: any) {
                                            alert(`API Test Failed: ${err.message}`);
                                        }
                                    }}
                                >
                                    Test API
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Add keyframes for spinner animation
const styleElement = document.createElement('style');
styleElement.textContent = `
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
`;
document.head.appendChild(styleElement);

export default ChatbotScreen;