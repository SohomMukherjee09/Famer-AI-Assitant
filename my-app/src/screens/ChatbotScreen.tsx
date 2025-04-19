
import { useState, useEffect, useRef } from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import axios from "axios";
import { Platform } from 'react-native';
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
    ip8080: "http://127.0.0.1:8080",
    // Mobile-specific URLs
    android: "http://10.0.2.2:8000", // Android emulator special IP
    // Replace with your actual computer's IP address when testing on physical devices
    physical: "http://192.168.1.100:8000" // Your computer's IP on your local network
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
                // Create a prioritized list of URLs to try based on platform
                let prioritizedUrls: [string, string][] = [];

                // First try platform-specific URLs
                if (Platform.OS === 'android') {
                    prioritizedUrls.push(['android', BACKEND_URLS.android]);
                } else if (Platform.OS === 'ios') {
                    prioritizedUrls.push(['localhost8000', BACKEND_URLS.localhost8000]);
                } else if (Platform.OS === 'web') {
                    prioritizedUrls.push(['localhost8000', BACKEND_URLS.localhost8000]);
                    prioritizedUrls.push(['ip8000', BACKEND_URLS.ip8000]);
                }

                // Then add physical device URL as a fallback
                prioritizedUrls.push(['physical', BACKEND_URLS.physical]);

                // Then add all remaining URLs
                const remainingUrls = Object.entries(BACKEND_URLS).filter(
                    ([key]) => !prioritizedUrls.some(([pKey]) => pKey === key)
                );
                prioritizedUrls = [...prioritizedUrls, ...remainingUrls];

                console.log('Platform:', Platform.OS);
                console.log('Trying URLs in order:', prioritizedUrls.map(([key]) => key).join(', '));

                let connected = false;

                for (const [urlKey, url] of prioritizedUrls) {
                    // First try the health endpoint
                    try {
                        console.log(`Trying ${urlKey} health endpoint...`);
                        // Set a timeout for the request
                        const response = await axios.get(`${url}/health`, { timeout: 5000 });
                        console.log(`✅ Connected to backend at ${url}/health`);
                        connected = true;
                        break;
                    } catch (healthError) {
                        console.log(`❌ Health endpoint not available at ${url}`);

                        // Then try the root URL
                        try {
                            console.log(`Trying ${urlKey} root URL...`);
                            await axios.get(url, { timeout: 5000 });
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
                    "The server should be running on one of these ports: 8000, 5000, or 8080. " +
                    "If using a physical device, make sure you're connected to the same network as the server."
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

            // Create a prioritized list of URLs to try based on platform
            let prioritizedUrls: [string, string][] = [];

            // First try platform-specific URLs
            if (Platform.OS === 'android') {
                prioritizedUrls.push(['android', BACKEND_URLS.android]);
            } else if (Platform.OS === 'ios') {
                prioritizedUrls.push(['localhost8000', BACKEND_URLS.localhost8000]);
            } else if (Platform.OS === 'web') {
                prioritizedUrls.push(['localhost8000', BACKEND_URLS.localhost8000]);
                prioritizedUrls.push(['ip8000', BACKEND_URLS.ip8000]);
            }

            // Then add physical device URL as a fallback
            prioritizedUrls.push(['physical', BACKEND_URLS.physical]);

            // Then add all remaining URLs
            const remainingUrls = Object.entries(BACKEND_URLS).filter(
                ([key]) => !prioritizedUrls.some(([pKey]) => pKey === key)
            );
            prioritizedUrls = [...prioritizedUrls, ...remainingUrls];

            console.log('Trying URLs for response in order:', prioritizedUrls.map(([key]) => key).join(', '));
            let responseReceived = false;

            // First try all URLs with get-response endpoint
            for (const [urlKey, url] of prioritizedUrls) {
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
                for (const [urlKey, url] of prioritizedUrls) {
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

// Add keyframes for spinner animation - only for web platform
// Only add the style element if we're on web
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  `;
  document.head.appendChild(styleElement);
}

export default ChatbotScreen;