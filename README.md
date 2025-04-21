# Farmer Assistant

A comprehensive mobile and web  application designed to assist farmers with various agricultural tasks, providing intelligent recommendations, market access, and information about government initiatives.

## Website Live Link : https://farmer-assistant-web-black.vercel.app/
## Backend Live Link : https://backend-farmer-assistant.onrender.com/
## APP LIVE LINK : exp://exp.host/@himanshukumarsingh/farmer-assistant-app


## 📱 Features
![signup](https://github.com/user-attachments/assets/ac769260-3cc1-403e-b4c5-b988279bc308)
![HomeScreen1](https://github.com/user-attachments/assets/642f3e56-714d-46cf-a4a8-634b8188c618)
![HomeScreen2](https://github.com/user-attachments/assets/174a334d-0b2b-43df-9ad8-fc53d2fe8a9e)


### 🌱 Soil Test
Analyze soil composition to get detailed information about your soil's health and nutrient content.
![Soil test](https://github.com/user-attachments/assets/6b35bbdf-5581-4468-91c4-85d1a4845c65)

### 🌾 Crop Recommendation
Get personalized crop suggestions based on your soil parameters, location, and weather conditions.
![croprec](https://github.com/user-attachments/assets/fd2c9aa6-cfe7-45b3-b015-e3956d1b2f48)

![crop recco](https://github.com/user-attachments/assets/453a0273-7c6f-43ed-8918-79aaff4f1c82)


### 🔍 Plant Detector
Identify plants and diseases by uploading images. The AI-powered system provides diagnosis and treatment recommendations.
![plantdetactor](https://github.com/user-attachments/assets/202e15dd-3fcb-4728-917a-1507a17f6bb6)
![pd2](https://github.com/user-attachments/assets/3b4e729b-8dc9-4775-8c27-90abecde186a)
![pd3](https://github.com/user-attachments/assets/c640270e-e1f5-4279-b4e9-4a6dd9b0c717)

### 💬 AI Assistant
Get farming advice from an intelligent chatbot that can answer questions about farming practices, crop management, and more.
![chatbot](https://github.com/user-attachments/assets/7ef85551-00ef-4821-871c-ce4669cea2b4)

### ☁️ Weather Forecast
Access detailed weather forecasts for your location to plan farming activities effectively.
![weather](https://github.com/user-attachments/assets/243fe038-9ace-4864-9b28-61c3abea3f14)
![weather2](https://github.com/user-attachments/assets/bb8a7ce0-9fb4-4575-b002-8696d456ac3c)


### 🏪 Marketplace
A blockchain-based secure trading platform that connects farmers directly with traders, eliminating middlemen for better profits.
![marketplace1](https://github.com/user-attachments/assets/2ae4b9c5-9598-4822-9717-2a1964ab088e)
![Marketplace2](https://github.com/user-attachments/assets/689a6fd3-d4d3-42de-8e2c-41b9c310048c)


### 🏛️ Government Initiatives
Stay updated with the latest government schemes and policies for farmers, including details about deadlines, eligibility, and application processes.
![G I1](https://github.com/user-attachments/assets/7dbae441-f81b-4f07-afc4-c7a36be4ed2b)

![gi2](https://github.com/user-attachments/assets/26c38f08-92a2-4bb3-a420-881e7921816d)
![gi3](https://github.com/user-attachments/assets/53a6a70d-b49b-4a3c-b083-d2a53468e201)
![gi4](https://github.com/user-attachments/assets/5e9669a8-4bfe-47e4-9b08-5c1335ce7309)

WorkFlow: 
![workflow](https://github.com/user-attachments/assets/cf4cb74b-9257-4d94-b6be-fa899e39dda1)


## 🛠️ Technology Stack

### Frontend
- **React Native**: Cross-platform mobile application framework
- **Expo**: Development platform for React Native
- **TypeScript**: Type-safe JavaScript
- **React Navigation**: Navigation library for React Native
- **Firebase**: Authentication and data storage
- **Ethers.js**: Ethereum blockchain integration

### Backend
- **FastAPI**: Modern, fast web framework for building APIs with Python
- **Python 3.11**: Programming language for backend development
- **Uvicorn**: ASGI server for FastAPI
- **Pandas**: Data analysis and manipulation
- **Meteostat**: Weather data API
- **Google Generative AI**: For AI-powered responses and image analysis
- **GTTS (Google Text-to-Speech)**: For text-to-speech functionality


## 📋 Prerequisites

- Node.js (v16 or higher)
- Python 3.11
- Expo CLI
- Git

## 🚀 Installation

### Clone the Repository

```bash
git clone https://github.com/yourusername/farmer-assistant.git
cd farmer-assistant
```

### Frontend Setup

```bash
cd my-app
npm install
```

### Backend Setup

```bash
# Create and activate Python virtual environment (Windows)
python -m venv venv311
venv311\Scripts\activate

# Install backend dependencies
cd Backend
pip install -r requirements.txt
```

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the Backend directory with the following variables:

```
OPENWEATHER_API_KEY=your_openweather_api_key
GOOGLE_API_KEY=your_google_api_key
DEVELOPMENT_MODE=true
```

### Firebase Configuration

1. Create a Firebase project at [firebase.google.com](https://firebase.google.com)
2. Add your Firebase configuration to `my-app/src/config/firebase.ts`

## 🏃‍♂️ Running the Application

### Start the Backend Server

```bash
# From the project root directory
# Windows
run_backend.bat

# PowerShell
.\run_backend.ps1

# Or manually
cd Backend
..\venv311\Scripts\python.exe Backend.py
```

The backend server will start at `http://localhost:8000`

### Start the Frontend Application

```bash
cd my-app
npm start
```

This will start the Expo development server. You can run the app on:
- Android Emulator
- iOS Simulator
- Physical device using the Expo Go app
- Web browser

## 📱 Mobile App Usage

### Android Emulator

The app is configured to connect to the backend at `http://10.0.2.2:8000` when running on an Android emulator.

### iOS Simulator

The app will connect to the backend at `http://localhost:8000` when running on an iOS simulator.

### Physical Devices

When testing on physical devices, update the API URL in `my-app/src/config/api.ts` to your computer's IP address.

## 🧪 API Endpoints

- `/get-response`: AI chatbot response with context memory
- `/simple-response`: Simple AI chatbot response
- `/crop-suggestion`: Get crop recommendations based on soil parameters and location
- `/forecast`: Get weather forecast for a specific location
- `/classify`: Classify plant diseases from images

- # Technologies and Tools Used in Farmer Assistant

This document provides a comprehensive list of all technologies, frameworks, libraries, and tools used in the Farmer Assistant project.

## Frontend Technologies

### Core Framework
- **React Native**: Cross-platform mobile application framework
- **Expo**: Development platform for React Native applications
- **TypeScript**: Typed superset of JavaScript for improved development experience

### UI/UX
- **React Native Vector Icons**: Icon library for React Native
- **Expo Linear Gradient**: For creating gradient backgrounds
- **Lottie React Native**: For animations
- **Expo Blur**: For blur effects in UI components
- **React Native Reanimated**: For advanced animations
- **React Native Gesture Handler**: For handling touch gestures

### Navigation
- **React Navigation**: Navigation library for React Native
  - Native Stack Navigator
  - Bottom Tab Navigator

### State Management
- **React Context API**: For global state management
- **Custom Hooks**: For component-specific state management

### Authentication
- **Firebase Authentication**: For user authentication
- **Expo Auth Session**: For OAuth authentication flows
- **Expo Apple Authentication**: For Apple Sign-In

### Data Storage
- **Firebase Firestore**: Cloud database for storing application data
- **Firebase Storage**: For storing user-uploaded images and files

### API Communication
- **Axios**: HTTP client for making API requests
- **Fetch API**: Native API for making HTTP requests

### Web3/Blockchain
- **Ethers.js**: Library for interacting with Ethereum blockchain

### Media
- **Expo Image Picker**: For selecting images from device gallery or camera
- **Expo Speech**: For text-to-speech functionality
- **Expo Speech Recognition**: For speech-to-text functionality
- **React Speech Recognition**: Web-based speech recognition

### Monetization
- **Expo Ads AdMob**: For displaying advertisements

## Backend Technologies

### Core Framework
- **FastAPI**: Modern, high-performance web framework for building APIs with Python
- **Uvicorn**: ASGI server for running FastAPI applications
- **Python 3.11**: Programming language for backend development

### Data Processing
- **Pandas**: Data analysis and manipulation library
- **NumPy**: Numerical computing library
- **PIL (Pillow)**: Python Imaging Library for image processing

### AI/ML
- **Google Generative AI**: For AI-powered responses and image analysis
- **LangChain**: Framework for developing applications powered by language models

### Natural Language Processing
- **LangDetect**: Language detection library
- **Google Translate**: For translating text between languages
- **GTTS (Google Text-to-Speech)**: For converting text to speech

### Weather Data
- **OpenWeather API**: For weather forecasts
- **Meteostat**: For historical weather data
- **Geopy**: For geocoding and reverse geocoding

### Authentication & Security
- **Firebase Admin**: For server-side authentication
- **FastAPI Security**: For implementing security features
- **Python-dotenv**: For managing environment variables

### File Handling
- **Python-multipart**: For handling file uploads
- **Base64**: For encoding and decoding binary data

### Data Validation
- **Pydantic**: Data validation and settings management

## Development Tools

### Version Control
- **Git**: Distributed version control system
- **GitHub**: Hosting service for Git repositories

### Development Environment
- **Visual Studio Code**: Code editor
- **Android Studio**: For Android emulator
- **Xcode**: For iOS simulator (if using macOS)

### Package Management
- **npm**: Node package manager for frontend dependencies
- **pip**: Python package manager for backend dependencies

### Testing
- **Expo Testing Library**: For testing React Native components
- **Python unittest**: For testing backend code

### Deployment
- **Expo EAS Build**: For building native binaries
- **Expo EAS Submit**: For submitting apps to app stores

## Infrastructure

### Hosting
- **Firebase Hosting**: For hosting web version (if applicable)
- **App Store**: For iOS app distribution
- **Google Play Store**: For Android app distribution

### Backend Hosting
- **Local Development Server**: For development
- **Cloud Hosting Options**:
  - Heroku
  - AWS
  - Google Cloud Platform
  - Microsoft Azure

## APIs and External Services

- **OpenWeather API**: For weather data
- **Google Maps API**: For location services
- **Firebase Services**: Authentication, Firestore, Storage
- **Government Data APIs**: For agricultural data and government initiatives

## Development Workflow

### Code Quality
- **ESLint**: JavaScript linter
- **Prettier**: Code formatter
- **TypeScript Compiler**: For type checking

### Build Tools
- **Metro Bundler**: React Native bundler
- **Babel**: JavaScript compiler
- **Webpack**: For web builds

### Continuous Integration/Deployment
- **GitHub Actions**: For CI/CD workflows (if implemented)

This comprehensive list covers all the technologies and tools used in the Farmer Assistant project. The project leverages modern frameworks and libraries to provide a robust and feature-rich application for farmers.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the 0BSD License - see the LICENSE file for details.

## 📞 Contact

For any questions or suggestions, please open an issue in the GitHub repository.
