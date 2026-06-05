import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bot, 
  Sparkles, 
  User, 
  Shield, 
  BookOpen, 
  Layers, 
  CheckCircle, 
  GitPullRequest, 
  BadgeHelp,
  Cpu,
  MessageSquare,
  HelpCircle,
  HelpCircleIcon
} from "lucide-react";
import CustomerSupportPortal from "./components/CustomerSupportPortal";
import AgentDashboard from "./components/AgentDashboard";
import KnowledgeBaseManager from "./components/KnowledgeBaseManager";
import { Ticket, FAQItem } from "./types";

export default function App() {
  const [activeRole, setActiveRole] = useState<'customer' | 'agent' | 'kb'>('customer');
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Sync data from Express full-stack backend
  const fetchData = async () => {
    try {
      const [faqsRes, ticketsRes] = await Promise.all([
        fetch("/api/faqs"),
        fetch("/api/tickets")
      ]);
      const faqsJson = await faqsRes.json();
      const ticketsJson = await ticketsRes.json();
      
      setFaqs(faqsJson.data || []);
      setTickets(ticketsJson.data || []);
    } catch (e) {
      console.error("Critical error polling corporate database synchronizer:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Poll data every 4 seconds to simulate instant multi-user action
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-indigo-500 selection:text-white pb-12" id="app_frame">
      {/* Premium Ambient Background Pattern */}
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-indigo-50/50 via-transparent to-transparent pointer-events-none"></div>

      {/* Main navigation Header */}
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 w-9 h-9 rounded-xl flex items-center justify-center shadow-sm relative overflow-hidden text-white border border-indigo-500/10">
              <Bot size={20} className="relative z-10" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base sm:text-lg tracking-tight text-slate-800">SupportSense<span className="text-indigo-600">AI</span></h1>
                <span className="ml-2 px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full border border-emerald-200">System Active</span>
              </div>
              <p className="text-xs text-slate-500 font-sans">Smart RAG customer assistant and automated human agent workspace</p>
            </div>
          </div>

          {/* Role/Workspace Selector Switches */}
          <div className="flex bg-slate-150/80 border border-slate-200 p-1 rounded-xl shadow-xs flex-wrap items-center justify-center text-xs">
            <button
              onClick={() => setActiveRole('customer')}
              className={`px-4 py-2.5 rounded-lg flex items-center gap-2 font-semibold tracking-tight transition-all cursor-pointer ${
                activeRole === 'customer' 
                  ? "bg-indigo-600 text-white shadow-sm" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
              id="role_switch_customer"
            >
              <User size={15} />
              <span>Customer Portal</span>
            </button>
            <button
              onClick={() => setActiveRole('agent')}
              className={`px-4 py-2.5 rounded-lg flex items-center gap-2 font-semibold tracking-tight transition-all cursor-pointer relative ${
                activeRole === 'agent' 
                  ? "bg-indigo-600 text-white shadow-sm" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
              id="role_switch_agent"
            >
              <Shield size={15} />
              <span>Agent Dashboard</span>
              {tickets.filter(t => t.status === 'escalated').length > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2 right-2 animate-ping"></span>
              )}
            </button>
            <button
              onClick={() => setActiveRole('kb')}
              className={`px-4 py-2.5 rounded-lg flex items-center gap-2 font-semibold tracking-tight transition-all cursor-pointer ${
                activeRole === 'kb' 
                  ? "bg-indigo-600 text-white shadow-sm" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
              id="role_switch_kb"
            >
              <BookOpen size={15} />
              <span>Knowledge Base</span>
              {faqs.filter(f => !f.approved).length > 0 && (
                <span className="bg-indigo-100 text-indigo-700 text-[10px] px-1.5 py-0.5 rounded border border-indigo-200 font-bold ml-1">
                  {faqs.filter(f => !f.approved).length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Pitch banner section */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs relative overflow-hidden" id="app_pitch_header">
          <div className="space-y-1.5 relative z-10 text-center md:text-left">
            <span className="px-2.5 py-1 rounded-full text-[10px] bg-indigo-50 text-indigo-700 font-bold border border-indigo-150 tracking-wider inline-block uppercase">
              AWARD PITCH
            </span>
            <h2 className="text-sm font-semibold text-slate-755 italic leading-relaxed">
              “SupportSense AI resolves common customer queries instantly and escalates only the cases that truly need humans.”
            </h2>
          </div>

          <div className="flex gap-6 text-xs text-slate-500 font-mono flex-wrap justify-center sm:justify-start">
            <div className="flex items-center gap-1.5 label_rag">
              <Cpu size={14} className="text-indigo-600" />
              <span>Context RAG logic active</span>
            </div>
            <div className="flex items-center gap-1.5 label_human">
              <GitPullRequest size={14} className="text-indigo-600" />
              <span>Human Handoff Bridge active</span>
            </div>
            <div className="flex items-center gap-1.5 label_builder">
              <Sparkles size={14} className="text-indigo-600" />
              <span>Auto FAQ Builder online</span>
            </div>
          </div>
        </div>

        {/* Dynamic transition grids */}
        {isLoading ? (
          <div className="py-24 text-center text-slate-500" id="loading_spinner_container">
            <Cpu size={42} className="text-indigo-500 animate-spin mx-auto mb-3" />
            <p className="text-sm font-medium">Synchronizing SupportSense AI databases</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeRole}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
            >
              {activeRole === 'customer' && (
                <CustomerSupportPortal 
                  onTicketCreated={fetchData} 
                  activeTickets={tickets} 
                />
              )}
              {activeRole === 'agent' && (
                <AgentDashboard 
                  tickets={tickets} 
                  onTicketResolved={fetchData} 
                />
              )}
              {activeRole === 'kb' && (
                <KnowledgeBaseManager 
                  faqs={faqs} 
                  onFAQsUpdate={fetchData} 
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>
    </div>
  );
}
