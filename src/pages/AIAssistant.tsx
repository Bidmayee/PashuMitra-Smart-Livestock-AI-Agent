import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Bot, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react';
import { sendChatMessage } from '../services/chatService';


interface Message {
  id: number;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: 'ai',
      text: "Hello! I am PashuMitra's AI Veterinary Assistant. I can help you diagnose livestock issues, plan balanced feed rations, and optimize dairy schedules. \n\nHow is your cattle doing today? You can select a common query below or type your own symptoms.",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const quickPrompts = [
    { label: "Cow dry muzzle & low appetite", text: "My cow has a dry muzzle, is not eating her feed, and seems very dull. What could this be?" },
    { label: "Optimal feed for 15L milk yield", text: "What is the best daily feed ratio for a Holstein cow yielding 15 liters of milk per day?" },
    { label: "Prevention tips for Mastitis", text: "What hygiene protocols should I follow to prevent Mastitis in milking cows?" }
  ];

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    setError(null);

    // Add user message
    const userMsg: Message = {
      id: Date.now(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const reply = await sendChatMessage(textToSend);
      const aiMsg: Message = {
        id: Date.now() + 1,
        sender: 'ai',
        text: reply,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      console.error('Error sending message:', err);
      setError('Failed to connect to PashuVet AI. Please check your internet connection or server status and try again.');
    } finally {
      setIsTyping(false);
    }
  };

  const handleResetChat = () => {
    setError(null);
    setMessages([
      {
        id: 1,
        sender: 'ai',
        text: "Hello! I am PashuMitra's AI Veterinary Assistant. I can help you diagnose livestock issues, plan balanced feed rations, and optimize dairy schedules. \n\nHow is your cattle doing today? You can select a common query below or type your own symptoms.",
        timestamp: new Date()
      }
    ]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-140px)] pb-4 fade-in">
      {/* Sidebar - AI Veterinary Guidelines */}
      <div className="lg:col-span-1 bg-white border border-slate-100 rounded-3xl p-5 shadow-xs flex flex-col justify-between hidden lg:flex">
        <div className="space-y-6">
          <div className="space-y-1">
            <h3 className="font-extrabold text-slate-900 flex items-center gap-1.5 text-sm">
              <ShieldCheck className="w-5 h-5 text-brand-600" />
              AI Vet Safety Notice
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Our AI Assistant uses veterinary databases to analyze symptoms. It provides recommendations, not certified medical diagnoses.
            </p>
          </div>

          <div className="border-t border-slate-50 pt-5 space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">How to describe symptoms:</h4>
            <ul className="text-xs text-slate-600 space-y-2 list-disc list-inside leading-relaxed">
              <li>Mention rectal temperature if known.</li>
              <li>Describe changes in feed intake.</li>
              <li>Note consistency of dung and urine.</li>
              <li>Specify milk drop percentage.</li>
            </ul>
          </div>
        </div>

        <div className="bg-amber-50/70 border border-amber-100 rounded-2xl p-4 space-y-2">
          <div className="flex gap-1.5 items-center text-amber-800 text-xs font-bold">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Emergency Warning
          </div>
          <p className="text-[10px] text-amber-900 leading-relaxed font-medium">
            For emergencies like severe bloating, labor difficulties, or choking, do not chat. Call your local emergency vet immediately.
          </p>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="lg:col-span-3 bg-white border border-slate-100 rounded-3xl shadow-xs flex flex-col overflow-hidden h-full">
        {/* Chat Header */}
        <div className="border-b border-slate-50 px-6 py-4 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-50 flex items-center justify-center">
              <Bot className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                PashuVet AI
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </h3>
              <p className="text-[11px] text-emerald-700 font-bold">Active Assistant • 98.7% Accuracy</p>
            </div>
          </div>
          <button 
            onClick={handleResetChat}
            className="text-slate-400 hover:text-slate-600 p-2 rounded-xl transition-colors cursor-pointer"
            title="Reset Conversation"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                msg.sender === 'user' ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {msg.sender === 'user' ? 'Me' : 'AI'}
              </div>
              <div className={`rounded-3xl px-5 py-3.5 text-sm shadow-xs leading-relaxed ${
                msg.sender === 'user' 
                  ? 'bg-brand-900 text-white rounded-tr-none' 
                  : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none whitespace-pre-line'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex gap-3 max-w-[80%] mr-auto">
              <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                AI
              </div>
              <div className="bg-white border border-slate-100 rounded-3xl rounded-tl-none px-5 py-3.5 shadow-xs flex items-center gap-1">
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></span>
              </div>
            </div>
          )}

          {/* Connection Error Message */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-3xl text-red-800 text-xs flex items-start gap-2.5 max-w-[85%] mr-auto shadow-2xs">
              <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-red-950">Connection Failed</p>
                <p className="text-red-700 mt-0.5 leading-relaxed">{error}</p>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions/Quick-prompts */}
        {messages.length === 1 && !isTyping && (
          <div className="px-6 py-3 border-t border-slate-50 flex gap-3 overflow-x-auto whitespace-nowrap scrollbar-none bg-slate-50/20">
            {quickPrompts.map((prompt, idx) => (
              <button 
                key={idx}
                onClick={() => handleSendMessage(prompt.text)}
                className="bg-white border border-slate-100 text-slate-700 text-xs px-3.5 py-2.5 rounded-full hover:border-brand-300 hover:bg-brand-50/20 transition-all font-semibold shadow-2xs flex-shrink-0 cursor-pointer"
              >
                {prompt.label}
              </button>
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 border-t border-slate-100 bg-white">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputText);
            }} 
            className="flex gap-2"
          >
            <input 
              type="text" 
              placeholder="Ask about cattle health, pregnancy, calving, feeding..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isTyping}
              className="flex-1 border border-slate-200 rounded-2xl px-5 py-3 text-sm focus:outline-none focus:border-brand-500 disabled:bg-slate-50"
            />
            <button 
              type="submit" 
              disabled={!inputText.trim() || isTyping}
              className="bg-brand-700 hover:bg-brand-850 disabled:bg-slate-200 text-white rounded-2xl p-3 flex items-center justify-center transition-all aspect-square cursor-pointer"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          <div className="flex justify-between items-center mt-2 px-1">
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-brand-500" />
              Powered by PashuMitra Veterinary Core Models v2
            </span>
            <span className="text-[10px] text-slate-400">Press Enter to Send</span>
          </div>
        </div>
      </div>
    </div>
  );
}
