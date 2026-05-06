import React, { useState, useEffect, useRef } from "react";
import { 
  Send, 
  X, 
  Bot, 
  User, 
  Loader2, 
  Plus, 
  Search, 
  ChevronDown, 
  Paperclip, 
  Smile, 
  Edit2,
  Copy,
  Trash2,
  History,
  ArrowLeft,
  Bell,
  Mic,
  MicOff,
  LogOut,
  Volume2
} from "lucide-react";
import axios from "axios";

interface Message {
  id?: number;
  role: "bot" | "user";
  content: string;
}

interface Session {
  id: number;
  title: string;
  created_at: string;
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  // Speech Recognition Setup
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const recognition = useRef<any>(null);

  useEffect(() => {
    if (SpeechRecognition) {
      recognition.current = new SpeechRecognition();
      recognition.current.continuous = false;
      recognition.current.interimResults = false;
      recognition.current.lang = "en-US";

      recognition.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
        sendMessage(transcript);
      };

      recognition.current.onerror = () => setIsListening(false);
      recognition.current.onend = () => setIsListening(false);
    }
  }, [SpeechRecognition]);

  useEffect(() => {
    if (user?.email && isOpen) {
      fetchSessions();
    }
  }, [user?.email, isOpen]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const fetchSessions = async () => {
    try {
      const res = await axios.get(`/api/chat/sessions?email=${user.email}`);
      setSessions(res.data);
    } catch (err) {
      console.error("Failed to fetch sessions", err);
    }
  };

  const loadSession = async (sessionId: number) => {
    setLoading(true);
    setCurrentSessionId(sessionId);
    try {
      const res = await axios.get(`/api/chat/messages/${sessionId}`);
      setMessages(res.data);
    } catch (err) {
      console.error("Failed to fetch messages", err);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setCurrentSessionId(null);
    setMessages([{ role: "bot", content: "Hey! I am your personal AI tutor. How can I assist you today?" }]);
  };

  const sendMessage = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || !user) return;

    setInput("");
    setShowEmoji(false);
    const tempUserMsg: Message = { role: "user", content: textToSend };
    setMessages((prev) => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const res = await axios.post("/api/chat", {
        email: user.email,
        message: textToSend,
        session_id: currentSessionId
      });
      
      if (!currentSessionId) {
        setCurrentSessionId(res.data.session_id);
        fetchSessions();
      }
      
      const botResponse = res.data.response;
      setMessages((prev) => [...prev, { role: "bot", content: botResponse }]);
      
      if (isListening || textOverride) {
        speakText(botResponse);
      }
    } catch (err: any) {
      console.error("Chat API Error:", err.response?.data || err.message);
      setMessages((prev) => [...prev, { role: "bot", content: "I'm having trouble thinking right now. Please check if the backend is running or try again later." }]);
    } finally {
      setLoading(false);
    }
  };

  const speakText = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  const toggleVoice = () => {
    if (!recognition.current) {
      alert("Speech recognition not supported in this browser.");
      return;
    }
    if (isListening) {
      recognition.current.stop();
    } else {
      recognition.current.start();
      setIsListening(true);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fileName = e.target.files[0].name;
      setMessages(prev => [...prev, { role: "user", content: `📎 Attached file: ${fileName}` }]);
    }
  };

  const addEmoji = (emoji: string) => {
    setInput(prev => prev + emoji);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const logout = () => {
    localStorage.removeItem("user");
    window.location.reload();
  };

  const deleteSession = async (sessionId: number) => {
    try {
      await axios.delete(`/api/chat/sessions/${sessionId}`);
      if (currentSessionId === sessionId) startNewChat();
      fetchSessions();
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const fluentEmojis = [
    { char: "😊", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Smilies/Smiling%20Face%20with%20Smiling%20Eyes.png" },
    { char: "👍", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Hand%20gestures/Thumbs%20Up.png" },
    { char: "🔥", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Activities/Fire.png" },
    { char: "🚀", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Rocket.png" },
    { char: "🤔", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Smilies/Thinking%20Face.png" },
    { char: "💡", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Light%20Bulb.png" },
    { char: "📚", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Books.png" },
    { char: "✅", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Symbols/Check%20Mark%20Button.png" },
    { char: "❌", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Symbols/Cross%20Mark.png" },
    { char: "👋", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Hand%20gestures/Waving%20Hand.png" },
    { char: "❤️", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Smilies/Red%20Heart.png" },
    { char: "🎉", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Activities/Party%20Popper.png" },
    { char: "✨", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Symbols/Sparkles.png" },
    { char: "💻", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Laptop.png" },
    { char: "🎓", url: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Graduation%20Cap.png" },
  ];

  if (!user) return null;

  return (
    <div className="fixed bottom-8 right-8 z-50">
      {/* Full UI Modal */}
      {isOpen && (
        <div className="fixed inset-4 md:inset-10 bg-white rounded-[3.5rem] shadow-2xl flex overflow-hidden border-2 border-purple-100 animate-in zoom-in-95 duration-300">
          
          {/* Sidebar */}
          <div className="w-80 bg-gradient-to-b from-[#f5f3ff] to-[#fdfdff] border-r-2 border-purple-50 flex flex-col p-8 hidden md:flex">
            <div className="flex items-center gap-4 mb-12">
              <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center border-2 border-purple-50">
                <Bot className="w-9 h-9 text-[#7c3aed]" />
              </div>
              <div>
                <h2 className="font-black text-[#1e1b4b] tracking-tighter text-xl uppercase">AGENTIC AI</h2>
                <p className="text-[10px] font-black text-[#7c3aed] uppercase tracking-[0.2em]">Tutor Assistant</p>
              </div>
            </div>

            <button 
              onClick={startNewChat}
              className="w-full py-5 bg-[#7c3aed] text-white rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-[#6d28d9] transition-all shadow-xl shadow-purple-100 mb-10"
            >
              <Plus className="w-5 h-5" />
              New Master Chat
            </button>

            <div className="relative mb-10">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search history..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-14 pl-12 pr-4 bg-white border-2 border-purple-50 rounded-xl text-sm font-bold outline-none focus:border-[#7c3aed] transition-colors"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
              <div className="flex items-center justify-between px-2 mb-4">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Memory Bank</span>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </div>
              {sessions.filter(s => s.title.toLowerCase().includes(search.toLowerCase())).map((s) => (
                <div 
                  key={s.id}
                  onClick={() => loadSession(s.id)}
                  className={`group p-5 rounded-2xl cursor-pointer transition-all flex items-center justify-between ${
                    currentSessionId === s.id ? "bg-white shadow-lg border-2 border-purple-100 scale-105" : "hover:bg-purple-50/50"
                  }`}
                >
                  <div className="flex items-center gap-4 overflow-hidden">
                    <History className={`w-4 h-4 flex-shrink-0 ${currentSessionId === s.id ? "text-[#7c3aed]" : "text-gray-400"}`} />
                    <span className={`text-sm font-black truncate ${currentSessionId === s.id ? "text-[#1e1b4b]" : "text-gray-500"}`}>
                      {s.title}
                    </span>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteSession(s.id); }}
                    className="opacity-0 group-hover:opacity-100 p-2 hover:text-red-500 transition-all bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* User Profile Card */}
            <div className="mt-8 p-4 bg-[#1e1b4b] rounded-[2.5rem] flex items-center justify-between text-white shadow-2xl border-4 border-white/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-[#7c3aed] to-[#ec4899] rounded-2xl flex items-center justify-center font-black text-xl text-white shadow-lg">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <p className="font-black text-xs tracking-wide uppercase truncate">{user.name}</p>
                  <p className="text-[9px] text-gray-400 font-bold truncate tracking-tight">{user.email}</p>
                </div>
              </div>
              <button 
                onClick={logout}
                className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-red-500/20 hover:text-red-400 transition-all group"
              >
                <LogOut className="w-5 h-5 text-gray-400 group-hover:text-red-400" />
              </button>
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col bg-white">
            {/* Header */}
            <div className="p-10 border-b-2 border-purple-50 flex items-center justify-between bg-[#fdfdff]">
              <div className="flex items-center gap-6">
                <div className="md:hidden">
                  <button onClick={() => setIsOpen(false)} className="p-3 hover:bg-gray-100 rounded-full">
                    <ArrowLeft className="w-6 h-6" />
                  </button>
                </div>
                <div className="w-14 h-14 bg-white rounded-3xl flex items-center justify-center shadow-lg border-2 border-purple-50">
                  <Bot className="w-8 h-8 text-[#7c3aed]" />
                </div>
                <div>
                  <h3 className="font-black text-[#1e1b4b] tracking-tighter text-2xl uppercase leading-none">TUTOR AGENT</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">AI CORE ACTIVE • LATENCY OPTIMIZED</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button className="p-4 text-gray-400 hover:text-[#7c3aed] transition-colors bg-white rounded-2xl shadow-sm border border-purple-50">
                  <Bell className="w-6 h-6" />
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-4 text-gray-400 hover:text-red-500 transition-colors bg-white rounded-2xl shadow-sm border border-purple-50"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Chat Content */}
            <div className="flex-1 overflow-y-auto p-10 space-y-10 bg-[#fdfdff] custom-scrollbar">
              {messages.map((msg, i) => (
                <div key={i} className={`flex items-start gap-6 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg ${
                    msg.role === "user" ? "bg-[#1e1b4b]" : "bg-white border-2 border-purple-50"
                  }`}>
                    {msg.role === "user" ? <User className="w-6 h-6 text-white" /> : <Bot className="w-6 h-6 text-[#7c3aed]" />}
                  </div>
                  <div className={`group relative max-w-[75%] p-8 rounded-[2.5rem] shadow-sm transition-all ${
                    msg.role === "user" 
                    ? "bg-gradient-to-br from-[#7c3aed] to-[#6d28d9] text-white rounded-tr-none" 
                    : "bg-white border-2 border-purple-50 text-[#1e1b4b] rounded-tl-none font-bold"
                  }`}>
                    <p className="text-base leading-relaxed">{msg.content}</p>
                    
                    {/* Action Icons */}
                    <div className={`absolute -bottom-12 flex items-center gap-3 transition-all opacity-0 group-hover:opacity-100 ${
                      msg.role === "user" ? "right-4" : "left-4"
                    }`}>
                      <button 
                        onClick={() => copyToClipboard(msg.content)}
                        className="p-3 bg-white border-2 border-purple-50 rounded-xl text-gray-400 hover:text-[#7c3aed] shadow-lg hover:scale-110 transition-all"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => speakText(msg.content)}
                        className="p-3 bg-white border-2 border-purple-50 rounded-xl text-gray-400 hover:text-[#7c3aed] shadow-lg hover:scale-110 transition-all"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-6">
                  <div className="w-12 h-12 bg-white border-2 border-purple-50 rounded-2xl flex items-center justify-center shadow-lg">
                    <Bot className="w-6 h-6 text-[#7c3aed]" />
                  </div>
                  <div className="bg-white border-2 border-purple-50 p-8 rounded-[2.5rem] rounded-tl-none shadow-sm">
                    <Loader2 className="w-6 h-6 animate-spin text-[#7c3aed]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-10 border-t-2 border-purple-50 bg-white relative">
              {/* Emoji Picker Popover */}
              {showEmoji && (
                <div className="absolute bottom-36 left-10 bg-white border-2 border-purple-100 p-6 rounded-[2.5rem] shadow-2xl animate-in slide-in-from-bottom-10 duration-300 z-50 min-w-[320px]">
                  <div className="flex items-center justify-between mb-4 pb-2 border-b border-purple-50">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Expression</span>
                    <button onClick={() => setShowEmoji(false)} className="p-1 hover:bg-red-50 rounded-lg text-red-400 transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-5 gap-6">
                    {fluentEmojis.map(e => (
                      <button 
                        key={e.char} 
                        onClick={() => addEmoji(e.char)} 
                        className="w-12 h-12 hover:scale-125 transition-transform p-1 rounded-xl hover:bg-purple-50"
                      >
                        <img src={e.url} alt={e.char} className="w-full h-full object-contain" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="relative flex items-center gap-6">
                <div className="flex-1 relative">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 flex items-center gap-4">
                    <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                    <Paperclip 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-6 h-6 text-gray-400 hover:text-[#7c3aed] cursor-pointer transition-colors" 
                    />
                  </div>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    placeholder={isListening ? "Master Listening Active..." : "Command your knowledge path..."}
                    className={`w-full py-6 pl-16 pr-32 bg-[#f8faff] border-2 border-purple-50 rounded-3xl text-base font-black outline-none focus:border-[#7c3aed] transition-all ${isListening ? 'ring-4 ring-purple-100' : ''}`}
                  />
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-4">
                    <Smile 
                      onClick={() => setShowEmoji(!showEmoji)}
                      className="w-6 h-6 text-gray-400 hover:text-[#7c3aed] cursor-pointer transition-colors" 
                    />
                    <div className="w-px h-8 bg-purple-100 mx-1" />
                    <button 
                      onClick={toggleVoice}
                      className={`p-3 rounded-2xl transition-all ${isListening ? 'bg-[#7c3aed] text-white shadow-lg shadow-purple-200 animate-pulse' : 'text-gray-400 hover:text-[#7c3aed] hover:bg-purple-50'}`}
                    >
                      {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                    </button>
                  </div>
                </div>
                <button 
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || loading}
                  className="w-16 h-16 bg-[#7c3aed] text-white rounded-3xl flex items-center justify-center shadow-2xl shadow-purple-100 hover:scale-105 active:scale-95 disabled:opacity-50 transition-all hover:bg-gradient-to-r hover:from-[#7c3aed] hover:to-[#ec4899]"
                >
                  <Send className="w-8 h-8" />
                </button>
              </div>
              <p className="mt-6 text-center text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] opacity-60">
                AGENTICLEARN MASTER ENGINE • NEURAL PATHWAYS OPTIMIZED • AI TUTOR READY
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-24 h-24 bg-[#7c3aed] text-white rounded-[40px] flex items-center justify-center shadow-[0_20px_50px_rgba(124,58,237,0.3)] hover:scale-110 transition-all active:scale-95 group relative border-4 border-white"
        >
          <Bot className="w-12 h-12" />
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 border-4 border-white rounded-full animate-pulse shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
        </button>
      )}
    </div>
  );
}
