import React, { useState, useRef, useEffect } from 'react';
import { Message, AppSettings, DEFAULT_SETTINGS } from './types';
import ChatMessage from './components/ChatMessage';
import SettingsModal from './components/SettingsModal';
import { generateTutorResponse } from './services/geminiService';
import { useAudioRecorder } from './hooks/useAudioRecorder';
import { Settings, Send, Mic, StopCircle, GraduationCap, Loader2, Trash2 } from 'lucide-react';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { isRecording, startRecording, stopRecording } = useAudioRecorder();

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Initial greeting if apiKey is present but no messages
  useEffect(() => {
    if (settings.apiKey && messages.length === 0) {
      handleSendMessage("Hi teacher!", true);
    }
  }, [settings.apiKey]);

  const handleSendMessage = async (content: string | Blob, isInitialGreeting = false) => {
    if (!settings.apiKey && !isInitialGreeting) {
      setIsSettingsOpen(true);
      return;
    }

    const newMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: typeof content === 'string' ? content : '🎤 Voice Message',
      timestamp: Date.now(),
      audioUrl: typeof content !== 'string' ? URL.createObjectURL(content) : undefined
    };

    // Don't show the initial greeting trigger "Hi teacher!" in the UI if it's the auto-start
    const newHistory = isInitialGreeting ? [] : [...messages, newMessage];
    if (!isInitialGreeting) {
      setMessages(newHistory);
    }

    setIsLoading(true);

    try {
      const responseText = await generateTutorResponse(content, newHistory, settings);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, aiMessage]);
      
      // Auto-speak response
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        // Remove corrections for cleaner speech
        const cleanText = responseText.replace(/💡 Correction:.*?\n/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = 'en-US';
        window.speechSynthesis.speak(utterance);
      }

    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "⚠️ Connection error. Please check your API Key in settings.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const onTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    handleSendMessage(inputText);
    setInputText('');
  };

  const onVoiceToggle = async () => {
    if (isRecording) {
      const audioBlob = await stopRecording();
      handleSendMessage(audioBlob);
    } else {
      startRecording();
    }
  };

  const clearChat = () => {
    if(confirm("Start a new conversation?")) {
      setMessages([]);
      handleSendMessage("Hi teacher!", true);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-100 p-2 rounded-lg">
            <GraduationCap className="text-emerald-600" size={24} />
          </div>
          <div>
            <h1 className="font-bold text-slate-800 text-lg">AI Tutor</h1>
            <p className="text-xs text-slate-500 font-medium">
              {settings.topic} • {settings.level}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={clearChat} className="p-2 text-slate-400 hover:text-red-500 transition-colors rounded-full hover:bg-slate-100">
             <Trash2 size={20} />
          </button>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 text-slate-400 hover:text-slate-700 transition-colors rounded-full hover:bg-slate-100"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 scrollbar-hide">
        {messages.length === 0 && !isLoading && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-60">
            <GraduationCap size={64} className="text-slate-300 mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">Welcome to English Class!</h3>
            <p className="text-slate-500 max-w-xs">
              Configure your API key in settings, then start chatting to practice your English.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        
        {isLoading && (
          <div className="flex w-full mb-4 justify-start">
             <div className="flex flex-row items-end gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center shrink-0">
                  <Loader2 size={16} className="text-white animate-spin" />
                </div>
                <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-bl-none shadow-sm">
                   <div className="flex gap-1">
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                   </div>
                </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <div className="bg-white border-t border-slate-200 p-4 sticky bottom-0 z-20">
        <div className="max-w-4xl mx-auto flex items-end gap-2">
          <button
            onClick={onVoiceToggle}
            className={`
              p-3.5 rounded-full transition-all duration-300 shadow-sm shrink-0
              ${isRecording 
                ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse ring-4 ring-red-100' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }
            `}
            title={isRecording ? "Stop Recording" : "Start Recording"}
          >
            {isRecording ? <StopCircle size={24} /> : <Mic size={24} />}
          </button>

          <form onSubmit={onTextSubmit} className="flex-1 flex items-center gap-2 bg-slate-100 rounded-2xl px-4 py-2 border border-transparent focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={isRecording ? "Listening..." : "Type a message..."}
              disabled={isRecording || isLoading}
              className="flex-1 bg-transparent border-none outline-none text-slate-800 placeholder:text-slate-400 disabled:opacity-50 py-2"
            />
            <button 
              type="submit" 
              disabled={!inputText.trim() || isLoading}
              className="p-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
        <div className="text-center mt-2">
            <p className="text-[10px] text-slate-400">Powered by Gemini 2.5 • Browser TTS</p>
        </div>
      </div>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        settings={settings}
        onSave={setSettings}
      />
    </div>
  );
};

export default App;