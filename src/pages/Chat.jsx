import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { 
  Send, 
  LogOut, 
  User as UserIcon, 
  Bot, 
  MessageSquare, 
  Loader2,
  Menu,
  X 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Chat() {
  const [chat, setChat] = useState({ messages: [] });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadChat();
  }, []);

  // Responsive Scroll: Ensures the newest message is visible
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat.messages, isSending]);

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const loadChat = async () => {
    try {
      const res = await api.get("/chat");
      setChat(res.data);
    } catch (err) {
      console.error("Load error", err);
    } finally {
      setLoading(false);
    }
  };

  const send = async () => {
    if (!message.trim()) return;
    const userMsg = message.trim();
    setMessage("");
    setIsSending(true);

    const tempMessage = { _id: Date.now(), role: "user", content: userMsg };
    setChat((prev) => ({
      ...prev,
      messages: [...prev.messages, tempMessage]
    }));

    try {
      const res = await api.post("/chat", { message: userMsg });
      setChat(res.data);
    } catch (err) {
      setChat((prev) => ({
        ...prev,
        messages: [...prev.messages, { role: "assistant", content: "Something went wrong." }]
      }));
    } finally {
      setIsSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[100dvh] bg-white">
        <Loader2 className="animate-spin text-rose-600" size={40} />
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] bg-white text-slate-800 font-sans overflow-hidden">
      
      {/* MOBILE OVERLAY */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-30 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* SIDEBAR */}
      <aside className={`
        fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-100 z-40 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <div className="p-8 flex flex-col h-full">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-rose-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-rose-200">
                <MessageSquare size={20} />
              </div>
              <h2 className="text-xl font-bold text-slate-900">TechChat</h2>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden p-2 text-slate-400">
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 space-y-2">
             <div className="px-4 py-3 bg-rose-50 text-rose-600 rounded-xl font-bold text-sm flex items-center gap-3">
               <MessageSquare size={18} /> Current Chat
             </div>
          </nav>

          <button onClick={logout} className="flex items-center gap-3 w-full p-4 text-slate-400 hover:text-rose-600 transition-all font-semibold mt-auto border-t border-slate-50 pt-6">
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CHAT AREA */}
      <main className="flex-1 flex flex-col h-full relative">
        
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md flex items-center justify-between px-6 md:px-10 border-b border-slate-50 shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 -ml-2 text-slate-600">
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <h3 className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-400">Live AI Assistant</h3>
            </div>
          </div>
        </header>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto px-6 md:px-10 py-8">
          <div className="max-w-3xl mx-auto space-y-10">
            {chat.messages.length === 0 && (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bot className="text-slate-300" size={32} />
                </div>
                <h4 className="text-slate-900 font-bold">How can I help you today?</h4>
                <p className="text-slate-400 text-sm">Start a conversation with our AI.</p>
              </div>
            )}
            
            <AnimatePresence initial={false}>
              {chat.messages.map((m, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={m._id || i}
                  className={`flex gap-4 md:gap-6 ${m.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                >
                  <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl flex shrink-0 items-center justify-center ${
                    m.role === "user" ? "bg-rose-600 text-white" : "bg-slate-100 text-slate-400"
                  }`}>
                    {m.role === "user" ? <UserIcon size={18} /> : <Bot size={18} />}
                  </div>
                  <div className={`flex flex-col gap-2 ${m.role === "user" ? "items-end" : "items-start"}`}>
                    <div className={`p-4 md:p-5 rounded-2xl text-[15px] md:text-base leading-relaxed ${
                      m.role === "user" 
                      ? "bg-rose-600 text-white rounded-tr-none shadow-md shadow-rose-100" 
                      : "bg-slate-50 text-slate-700 rounded-tl-none"
                    }`}>
                      {m.content}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {isSending && (
              <div className="flex gap-4 items-center">
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                   <Loader2 size={18} className="animate-spin text-rose-600" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        </div>

        {/* INPUT AREA */}
        <div className="p-4 md:p-8 bg-white border-t border-slate-50">
          <div className="max-w-3xl mx-auto relative group">
            <input
              className="w-full bg-slate-50 border-2 border-transparent p-4 md:p-5 pr-16 rounded-2xl md:rounded-3xl outline-none focus:bg-white focus:border-rose-100 focus:ring-4 focus:ring-rose-50/50 transition-all text-slate-800 text-sm md:text-base"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask me anything..."
            />
            <button
              onClick={send}
              disabled={!message.trim() || isSending}
              className="absolute right-2 md:right-3 top-1/2 -translate-y-1/2 bg-rose-600 text-white p-3 md:p-4 rounded-xl md:rounded-2xl disabled:opacity-20 hover:bg-rose-700 transition-all shadow-lg shadow-rose-100"
            >
              <Send size={20} />
            </button>
          </div>
          <p className="text-center text-[10px] text-slate-300 mt-4 uppercase tracking-[0.2em] font-bold">
            Powered by TechChat AI
          </p>
        </div>
      </main>
    </div>
  );
}