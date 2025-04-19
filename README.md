# Farmer Assistant

A comprehensive mobile and web  application designed to assist farmers with various agricultural tasks, providing intelligent recommendations, market access, and information about government initiatives.

![Farmer Assistant App](./assets/icon.png)

## 📱 Features

### 🌱 Soil Test
Analyze soil composition to get detailed information about your soil's health and nutrient content.

### 🌾 Crop Recommendation
Get personalized crop suggestions based on your soil parameters, location, and weather conditions.

### 🔍 Plant Detector
Identify plants and diseases by uploading images. The AI-powered system provides diagnosis and treatment recommendations.

### 💬 AI Assistant
Get farming advice from an intelligent chatbot that can answer questions about farming practices, crop management, and more.

### ☁️ Weather Forecast
Access detailed weather forecasts for your location to plan farming activities effectively.

### 🏪 Marketplace
A blockchain-based secure trading platform that connects farmers directly with traders, eliminating middlemen for better profits.

### 🏛️ Government Initiatives
Stay updated with the latest government schemes and policies for farmers, including details about deadlines, eligibility, and application processes.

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

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the 0BSD License - see the LICENSE file for details.

## 📞 Contact

For any questions or suggestions, please open an issue in the GitHub repository.
