# 🎓 AI English Tutor

An interactive, voice-enabled English learning assistant built with React, TypeScript, and Google's Gemini 2.5 Flash model.

![Project Status](https://img.shields.io/badge/status-active-emerald)
![License](https://img.shields.io/badge/license-MIT-blue)

## 📖 Overview

This application acts as a personal English tutor, engaging users in conversation based on their selected proficiency level and topic. It offers real-time grammar corrections, voice interaction, and text-to-speech feedback to improve speaking and listening skills.

## ✨ Key Features

- **🗣️ Natural Conversation**: Powered by `gemini-2.5-flash` for fast, human-like dialogue.
- **🎙️ Voice Interaction**: Record your voice to practice speaking (transcribed automatically by the AI).
- **🔊 Text-to-Speech (TTS)**: The tutor reads responses aloud using the browser's native speech synthesis.
- **💡 Smart Corrections**: Automatically detects mistakes and provides instant feedback (`💡 Correction: ...`).
- **⚙️ Customizable Learning**:
  - **Levels**: Beginner, Intermediate, Advanced.
  - **Topics**: Travel, Shopping, Business, Free Talk, and more.
- **📱 Responsive Design**: Optimized for both desktop and mobile use.

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript
- **Styling**: Tailwind CSS
- **AI Model**: Google Gemini API (`gemini-2.5-flash`)
- **Icons**: Lucide React
- **Audio**: Native Web Audio API & MediaRecorder API

## 🚀 Getting Started

### Prerequisites

1.  **Node.js**: Ensure Node.js (v16 or higher) is installed.
2.  **Gemini API Key**: You need an API key from Google AI Studio.
    - Get it here: [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-username/ai-english-tutor.git
    cd ai-english-tutor
    ```

2.  Install dependencies:
    ```bash
    npm install
    # or
    yarn install
    ```

### Running the App

Start the development server:

```bash
npm start
# or
yarn start
```

Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

## 📝 Usage Guide

1.  **Set API Key**: Upon loading, click the **Settings** (⚙️) icon or try to send a message. Enter your Google Gemini API Key.
2.  **Configure Class**: Select your **English Level** and **Topic** in the settings modal.
3.  **Start Chatting**:
    - Type messages in the input bar.
    - Or click the **Microphone** (🎤) icon to speak. Click **Stop** (🛑) to send the audio.
4.  **Review Feedback**: If you make a mistake, the AI will provide a correction in a yellow box before replying to your statement.

## 📂 Project Structure

```
/
├── public/              # Static assets
├── src/
│   ├── components/      # UI Components (ChatMessage, SettingsModal)
│   ├── hooks/           # Custom hooks (useAudioRecorder)
│   ├── services/        # API integration (Gemini Service)
│   ├── types.ts         # TypeScript definitions
│   ├── App.tsx          # Main application logic
│   └── index.tsx        # Entry point
├── .gitignore           # Git ignore rules
└── README.md            # Project documentation
```

## 🛡️ License

This project is open source and available under the [MIT License](LICENSE).
