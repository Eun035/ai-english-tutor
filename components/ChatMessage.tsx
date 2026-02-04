import React from 'react';
import { Message } from '../types';
import { Bot, User, Volume2, Mic } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  const handleSpeak = () => {
    // Basic browser TTS for immediate feedback
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      // Remove the correction marker for speech to sound natural
      const textToSpeak = message.content.replace(/💡 Correction:.*?\n/, '');
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  // Function to highlight corrections
  const renderContent = (text: string) => {
    const parts = text.split(/(💡 Correction:.*?)(\n|$)/g);
    return parts.map((part, index) => {
      if (part.startsWith('💡 Correction:')) {
        return (
          <span key={index} className="block mt-2 mb-2 p-2 bg-yellow-100 text-yellow-800 rounded-md text-sm font-medium border-l-4 border-yellow-500">
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className={`flex w-full mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] md:max-w-[70%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
        
        {/* Avatar */}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isUser ? 'bg-blue-600' : 'bg-emerald-600'}`}>
          {isUser ? <User size={16} className="text-white" /> : <Bot size={16} className="text-white" />}
        </div>

        {/* Bubble */}
        <div className={`
          p-3 rounded-2xl shadow-sm relative group
          ${isUser 
            ? 'bg-blue-600 text-white rounded-br-none' 
            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'}
        `}>
          {message.audioUrl && (
             <div className="mb-2 flex items-center gap-2 opacity-90 text-xs uppercase tracking-wide font-semibold">
                <Mic size={12} /> Voice Message
             </div>
          )}
          
          <div className="text-sm leading-relaxed whitespace-pre-wrap">
            {renderContent(message.content)}
          </div>

          {/* TTS Button for Model */}
          {!isUser && (
            <button 
              onClick={handleSpeak}
              className="absolute -right-8 bottom-0 p-1.5 text-slate-400 hover:text-emerald-600 transition-colors opacity-0 group-hover:opacity-100"
              title="Read aloud"
            >
              <Volume2 size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;