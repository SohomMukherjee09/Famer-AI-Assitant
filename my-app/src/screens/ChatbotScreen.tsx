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

// Define backend URLs
const BACKEND_URLS = {
    localhost8000: "http://localhost:8000", // For web/local development
    android: "http://10.0.2.2:8000", // For Android emulator
    physical: "http://192.168.1.100:8000" // Replace with your machine’s actual IP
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
                let prioritizedUrls: [string, string][] = [];
                if (Platform.OS === 'android') {
                    prioritizedUrls.push(['android', BACKEND_URLS.android]);
                } else {
                    prioritizedUrls.push(['localhost8000', BACKEND_URLS.localhost8000]);
                }
                prioritizedUrls.push(['physical', BACKEND_URLS.physical]);

                console.log('Platform:', Platform.OS);
                console.log('Trying URLs:', prioritizedUrls.map(([key]) => key).join(', '));

                let connected = false;

                for (const [urlKey, url] of prioritizedUrls) {
                    try {
                        console.log(`Trying ${urlKey} /test endpoint...`);
                        const response = await axios.post(`${url}/test`, {}, { timeout: 5000 });
                        console.log(`✅ Connected to backend at ${url}/test`);
                        connected = true;
                        break;
                    } catch (error) {
                        console.log(`❌ Failed to connect to ${url}/test:`, error.message);
                    }
                }

                if (!connected) {
                    throw new Error("Could not connect to any backend URL");
                }
            } catch (error) {
                console.error("Server connection error:", error);
                setError(
                    "Unable to connect to the AI server. Please ensure the backend is running on port 8000. " +
                    "If using a physical device, ensure both devices are on the same network."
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
            let prioritizedUrls: [string, string][] = [];
            if (Platform.OS === 'android') {
                prioritizedUrls.push(['android', BACKEND_URLS.android]);
            } else {
                prioritizedUrls.push(['localhost8000', BACKEND_URLS.localhost8000]);
            }
            prioritizedUrls.push(['physical', BACKEND_URLS.physical]);

            console.log('Trying URLs:', prioritizedUrls.map(([key]) => key).join(', '));
            let responseReceived = false;

            for (const [urlKey, url] of prioritizedUrls) {
                // Try with nested payload first
                try {
                    console.log(`Trying get-response at ${urlKey} with format { request: { text: "${userInput}" } }`);
                    const response = await axios.post(
                        `${url}/get-response`,
                        { request: { text: userInput } },
                        {
                            timeout: 15000,
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': 'Bearer mock-token'
                            }
                        }
                    );

                    if (response.data && response.data.response) {
                        const formattedResponse = formatResponse(response.data.response);
                        setResponse(formattedResponse);

                        const newHistoryItem: HistoryItem = {
                            question: userInput,
                            answer: formattedResponse,
                            timestamp: new Date()
                        };
                        setHistory(prevHistory => [newHistoryItem, ...prevHistory]);

                        resetTranscript();
                        setInputText("");

                        console.log(`✅ Successfully got response from ${urlKey}`);
                        responseReceived = true;
                        break;
                    } else {
                        throw new Error(`Invalid response format from ${urlKey}`);
                    }
                } catch (error: any) {
                    console.error(`Error with ${urlKey} get-response (nested payload):`, error);
                    if (error.response) {
                        console.error(`Response status:`, error.response.status);
                        console.error(`Response data:`, JSON.stringify(error.response.data, null, 2));
                    }

                    // Retry with original payload
                    console.log(`Retrying ${urlKey} get-response with format { text: "${userInput}" }`);
                    try {
                        const retryResponse = await axios.post(
                            `${url}/get-response`,
                            { text: userInput },
                            {
                                timeout: 15000,
                                headers: {
                                    'Content-Type': 'application/json'
                                }
                            }
                        );
                        if (retryResponse.data && retryResponse.data.response) {
                            const formattedResponse = formatResponse(retryResponse.data.response);
                            setResponse(formattedResponse);

                            const newHistoryItem: HistoryItem = {
                                question: userInput,
                                answer: formattedResponse,
                                timestamp: new Date()
                            };
                            setHistory(prevHistory => [newHistoryItem, ...prevHistory]);

                            resetTranscript();
                            setInputText("");

                            console.log(`✅ Successfully got response from ${urlKey} on retry`);
                            responseReceived = true;
                            break;
                        }
                    } catch (retryError: any) {
                        console.error(`Retry error with ${urlKey} get-response:`, retryError);
                        if (retryError.response) {
                            console.error(`Retry response data:`, JSON.stringify(retryError.response.data, null, 2));
                        }
                    }
                }
            }

            if (!responseReceived) {
                console.log("Trying simple-response endpoint...");
                setError("Primary AI endpoint failed. Trying backup endpoint...");

                for (const [urlKey, url] of prioritizedUrls) {
                    try {
                        console.log(`Trying simple-response at ${urlKey}`);
                        const fallbackRes = await axios.post(
                            `${url}/simple-response`,
                            { text: userInput },
                            { timeout: 5000 }
                        );
                        if (fallbackRes.data && fallbackRes.data.response) {
                            const formattedResponse = formatResponse(fallbackRes.data.response);
                            setResponse(formattedResponse);
                            setError(null);

                            const newHistoryItem: HistoryItem = {
                                question: userInput,
                                answer: formattedResponse,
                                timestamp: new Date()
                            };
                            setHistory(prevHistory => [newHistoryItem, ...prevHistory]);

                            resetTranscript();
                            setInputText("");

                            console.log(`✅ Successfully got fallback response from ${urlKey}`);
                            responseReceived = true;
                            break;
                        }
                    } catch (fallbackError) {
                        console.error(`Error with ${urlKey} simple-response:`, fallbackError);
                    }
                }
            }

            if (!responseReceived) {
                setError("All AI endpoints failed. Please check if the backend server is running on port 8000.");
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
                                            const urlsToTry = Object.entries(BACKEND_URLS);
                                            let success = false;
                                            let results = [];

                                            results.push(`----- Testing simple-response endpoint -----`);
                                            for (const [urlKey, url] of urlsToTry) {
                                                try {
                                                    console.log(`Testing ${urlKey} simple-response...`);
                                                    const testRes = await axios.post(`${url}/simple-response`, { text: "Hello" });
                                                    results.push(`✅ ${urlKey}: Success - ${testRes.data ? 'Got response' : 'No data'}`);
                                                    success = true;
                                                } catch (urlErr) {
                                                    results.push(`❌ ${urlKey}: ${urlErr.message}`);
                                                }
                                            }

                                            results.push(`\n----- Testing get-response endpoint -----`);
                                            const workingUrl = urlsToTry.find(([key, _]) => {
                                                return results.some(result => result.includes(`✅ ${key}: Success`));
                                            });

                                            if (workingUrl) {
                                                const [urlKey, url] = workingUrl;
                                                results.push(`Testing nested payload on ${urlKey}...`);
                                                try {
                                                    const response = await axios.post(
                                                        `${url}/get-response`,
                                                        { request: { text: "Hello" } },
                                                        {
                                                            headers: {
                                                                'Content-Type': 'application/json',
                                                                'Authorization': 'Bearer mock-token'
                                                            }
                                                        }
                                                    );
                                                    results.push(`✅ Nested payload { request: { text: "Hello" } }: Success`);
                                                } catch (formatErr: any) {
                                                    results.push(`❌ Nested payload: ${formatErr.message}`);
                                                    if (formatErr.response) {
                                                        results.push(`Response data: ${JSON.stringify(formatErr.response.data, null, 2)}`);
                                                    }
                                                }

                                                results.push(`Testing original payload on ${urlKey}...`);
                                                try {
                                                    const response = await axios.post(
                                                        `${url}/get-response`,
                                                        { text: "Hello" },
                                                        {
                                                            headers: {
                                                                'Content-Type': 'application/json'
                                                            }
                                                        }
                                                    );
                                                    results.push(`✅ Original payload { text: "Hello" }: Success`);
                                                } catch (formatErr: any) {
                                                    results.push(`❌ Original payload: ${formatErr.message}`);
                                                    if (formatErr.response) {
                                                        results.push(`Response data: ${JSON.stringify(formatErr.response.data, null, 2)}`);
                                                    }
                                                }
                                            } else {
                                                results.push(`No working URL found to test get-response format`);
                                            }

                                            if (success) {
                                                alert(`API Test Results:\n\n${results.join('\n')}`);
                                            } else {
                                                alert(`All API Tests Failed:\n\n${results.join('\n')}\n\nPlease check if the backend server is running on port 8000.`);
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