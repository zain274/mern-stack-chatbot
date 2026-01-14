import React, { useEffect, useState, useRef } from "react";
import api from "../api"; 
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, 
  MessageSquare, 
  LogOut, 
  Send, 
  User as UserIcon, 
  Sparkles, 
  Loader2,
  Bot,
  Zap,
  ShieldCheck,
  Clock,
  Menu,
  X
} from "lucide-react";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [user, setUser] = useState({ 
    username: localStorage.getItem("username") || "", 
    email: localStorage.getItem("email") || "" 
  });
  const [chat, setChat] = useState({ messages: [] });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, chatRes] = await Promise.all([
          api.get("/dashboard"),
          api.get("/chat").catch(() => ({ data: { messages: [] } })) 
        ]);

        const latestName = userRes.data.user?.username || userRes.data.username || user.username;
        const latestEmail = userRes.data.user?.email || userRes.data.email || user.email;

        setUser({ username: latestName, email: latestEmail });
        if (latestName) localStorage.setItem("username", latestName);

        setChat(chatRes.data);
        setLoading(false);
      } catch (err) {
        console.error("Auth Error:", err);
        localStorage.removeItem("token");
        navigate("/");
      }
    };
    fetchData();
  }, [navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat.messages, isSending]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const sendMessage = async () => {
    if (!message.trim()) return;
    const userMsg = message.trim();
    setMessage("");
    setIsSending(true);

    const newMessages = [...chat.messages, { role: "user", content: userMsg }];
    setChat(prev => ({ ...prev, messages: newMessages }));

    try {
      const res = await api.post("/chat", { message: userMsg });
      setChat(res.data);
    } catch (err) {
      setChat(prev => ({
        ...prev,
        messages: [...prev.messages, { role: "assistant", content: "I'm having trouble reaching the server." }]
      }));
    } finally {
      setIsSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[100dvh] bg-slate-50">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  return (
    <div className="flex h-[100dvh] bg-[#F1F5F9] text-slate-800 font-sans overflow-hidden">
      
      {/* SIDEBAR - Hidden on Mobile, Visible on Desktop/Laptop */}
      <aside className="w-72 hidden lg:flex flex-col bg-white border-r border-slate-200/60 z-20">
        <div className="p-8 mb-4">
          <div className="flex items-center gap-3 group">
            <div className="w-11 h-11 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <Sparkles className="text-white" size={22} />
            </div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Techwagera</h2>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <SidebarItem 
            icon={<LayoutDashboard size={20} />} 
            label="Overview" 
            active={activeTab === 'overview'} 
            onClick={() => setActiveTab('overview')} 
          />
          <SidebarItem 
            icon={<MessageSquare size={20} />} 
            label="AI Assistant" 
            active={activeTab === 'chat'} 
            onClick={() => setActiveTab('chat')} 
          />
        </nav>

        <div className="p-6">
          <button 
            onClick={handleLogout} 
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all font-bold text-sm"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* MOBILE BOTTOM NAV - Only visible on Mobile/Small screens */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-3 z-50">
          <MobileNavButton 
            icon={<LayoutDashboard size={22} />} 
            active={activeTab === 'overview'} 
            onClick={() => setActiveTab('overview')} 
          />
          <MobileNavButton 
            icon={<MessageSquare size={22} />} 
            active={activeTab === 'chat'} 
            onClick={() => setActiveTab('chat')} 
          />
          <button onClick={handleLogout} className="p-3 text-slate-400">
            <LogOut size={22} />
          </button>
      </div>

      {/* MAIN CONTENT CANVAS */}
      <main className="flex-1 flex flex-col bg-white lg:m-3 lg:rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative mb-[72px] lg:mb-3">
        
        {/* HEADER */}
        <header className="h-16 lg:h-20 flex justify-between items-center px-6 lg:px-10 border-b border-slate-50">
          <div className="flex items-center gap-3">
             <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[10px] lg:text-xs font-black uppercase tracking-[0.2em] text-slate-400">{activeTab}</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
               <p className="text-xs lg:text-sm font-bold text-slate-900 leading-none">{user.username || "User"}</p>
            </div>
            <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl lg:rounded-2xl bg-slate-100 flex items-center justify-center text-indigo-600 font-bold">
              {user.username?.charAt(0).toUpperCase() || "U"}
            </div>
          </div>
        </header>

        {/* DYNAMIC CONTENT AREA */}
        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === "overview" ? (
              <OverviewSection user={user} key="overview" />
            ) : (
              <ChatSection 
                chat={chat} 
                message={message} 
                setMessage={setMessage} 
                sendMessage={sendMessage} 
                isSending={isSending} 
                messagesEndRef={messagesEndRef}
                key="chat"
              />
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

/* --- RESPONSIVE HELPER COMPONENTS --- */

function SidebarItem({ icon, label, active, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all ${
        active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'
      }`}
    >
      <span className={active ? 'text-indigo-600' : 'text-slate-400'}>{icon}</span>
      <span className="font-bold text-sm">{label}</span>
    </button>
  );
}

function MobileNavButton({ icon, active, onClick }) {
    return (
        <button onClick={onClick} className={`p-3 rounded-2xl transition-all ${active ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'}`}>
            {icon}
        </button>
    )
}

function OverviewSection({ user }) {
  const stats = [
    { label: "AI Requests", value: "1,284", icon: <Zap size={20}/>, color: "text-amber-500", bg: "bg-amber-50" },
    { label: "Security", value: "Active", icon: <ShieldCheck size={20}/>, color: "text-emerald-500", bg: "bg-emerald-50" },
    { label: "Uptime", value: "99.9%", icon: <Clock size={20}/>, color: "text-blue-500", bg: "bg-blue-50" },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="p-6 lg:p-10 max-w-5xl mx-auto h-full overflow-y-auto pb-24"
    >
      <header className="mb-8 lg:mb-12">
        <h1 className="text-3xl lg:text-5xl font-black text-slate-900 tracking-tight mb-3">
          Hi, <span className="text-indigo-600">{user.username || 'Explorer'}</span>
        </h1>
        <p className="text-slate-500 text-sm lg:text-lg font-medium">Your Techwagera summary for today.</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-5 lg:p-6 rounded-3xl border border-slate-100 shadow-lg shadow-slate-200/40">
            <div className={`w-10 h-10 lg:w-12 lg:h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4`}>
              {stat.icon}
            </div>
            <p className="text-slate-400 text-[10px] lg:text-xs font-bold uppercase tracking-wider mb-1">{stat.label}</p>
            <h3 className="text-xl lg:text-3xl font-black text-slate-900">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="mt-8 p-6 lg:p-8 bg-indigo-600 rounded-[2rem] lg:rounded-[2.5rem] text-white flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <h3 className="text-xl lg:text-2xl font-bold mb-1">Need assistance?</h3>
          <p className="text-indigo-100 text-xs lg:text-sm opacity-80">Our AI assistant is ready to help.</p>
        </div>
        <button className="w-full md:w-auto px-8 py-3 bg-white text-indigo-600 rounded-xl font-black text-xs lg:text-sm shadow-lg">
          Open Chat
        </button>
      </div>
    </motion.div>
  );
}

function ChatSection({ chat, message, setMessage, sendMessage, isSending, messagesEndRef }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-full flex flex-col bg-slate-50/40"
    >
      <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6">
        {chat.messages?.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`flex gap-3 max-w-[90%] lg:max-w-[80%] ${m.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
              <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center mt-auto shadow-sm ${
                m.role === "user" ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-indigo-600"
              }`}>
                {m.role === "user" ? <UserIcon size={14} /> : <Bot size={14} />}
              </div>
              <div className={`px-4 lg:px-6 py-3 lg:py-4 shadow-sm text-sm lg:text-[15px] ${
                m.role === "user" 
                ? "bg-indigo-600 text-white rounded-2xl rounded-br-none" 
                : "bg-white text-slate-700 border border-slate-100 rounded-2xl rounded-bl-none"
              }`}>
                {m.content}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 lg:p-8 bg-white border-t border-slate-100">
        <div className="max-w-4xl mx-auto relative group">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type message..."
            className="w-full bg-slate-100/50 border-2 border-transparent rounded-2xl lg:rounded-[2rem] py-4 lg:py-5 pl-5 lg:pl-8 pr-16 outline-none focus:bg-white focus:border-indigo-500/10 transition-all text-sm lg:text-base"
          />
          <button 
            onClick={sendMessage}
            disabled={isSending || !message.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-3 lg:p-4 rounded-xl lg:rounded-[1.5rem] bg-indigo-600 text-white disabled:bg-slate-200"
          >
            {isSending ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
          </button>
        </div>
      </div>
    </motion.div>
  );
}