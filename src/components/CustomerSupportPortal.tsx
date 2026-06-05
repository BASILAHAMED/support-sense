import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  Bot, 
  User, 
  History, 
  FileText, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  Fingerprint, 
  ArrowRight,
  TrendingUp,
  Smile,
  Shield,
  HelpCircle
} from "lucide-react";
import { Message, Ticket } from "../types";

interface CustomerSupportPortalProps {
  onTicketCreated: () => void;
  activeTickets: Ticket[];
}

export default function CustomerSupportPortal({ onTicketCreated, activeTickets }: CustomerSupportPortalProps) {
  // Identity setups for simulating customized enterprise workflows
  const [userName, setUserName] = useState("Richard");
  const [userEmail, setUserEmail] = useState("richard@techcorp.com");
  const [orderId, setOrderId] = useState("ORD-2026-9482");
  
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial_1",
      sender: "ai",
      text: "How can I help you today? Ask me about password resets, delivery delays, warranty claims, or refund guidelines.",
      timestamp: new Date().toISOString()
    }
  ]);

  // AI Pipeline audit logs for demonstrating RAG and classification parameters
  const [aiAnalysis, setAiAnalysis] = useState<{
    sentiment?: string;
    category?: string;
    priority?: string;
    confidence?: number;
    citation?: string;
    escalationReason?: string;
  } | null>({
    confidence: 1.0,
    category: "general",
    sentiment: "normal"
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Preset demo queries to trigger specified system workflows
  const demoQueries = [
    {
      label: "Demo 1: FAQ Answer",
      query: "How many days will refund take?",
      description: "Directly resolved by AI via corporate policies"
    },
    {
      label: "Demo 2: Manual Action Escalated",
      query: "My refund was approved 12 days ago but I didn't receive money.",
      description: "Creates tickets for account-specific verification"
    },
    {
      label: "Demo 3: Urgent / Angry Escalate",
      query: "I'm extremely frustrated! I've contacted billing 5 times and nobody has replied!",
      description: "High priority escalation triggered by user mood sentiment"
    }
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isSending) return;

    const userMsg: Message = {
      id: `msg_u_${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setIsSending(true);
    setAiAnalysis(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          customerEmail: userEmail,
          customerName: userName,
          orderId: orderId,
          chatHistory: messages
        })
      });

      const result = await response.json();

      setAiAnalysis({
        sentiment: result.sentiment,
        category: result.category,
        priority: result.priority,
        confidence: result.confidence_score !== undefined ? result.confidence_score : (result.autoResolved ? 0.95 : 0.4),
        citation: result.citation,
        escalationReason: result.reason
      });

      const aiMsg: Message = {
        id: `msg_ai_${Date.now()}`,
        sender: "ai",
        text: result.answer,
        timestamp: new Date().toISOString(),
        isFAQReply: !!result.autoResolved,
        faqCitation: result.citation
      };

      setMessages(prev => [...prev, aiMsg]);
      
      if (result.ticketCreated) {
        onTicketCreated(); // Notify root layer to refresh ticket database
      }
    } catch (error) {
      console.error("Transmission issue with customer support hub:", error);
      setMessages(prev => [...prev, {
        id: `msg_err_${Date.now()}`,
        sender: "ai",
        text: "Pardon me, our core support gateway is experiencing brief connection delays. I will submit a temporary local queue trace to flag your session.",
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="customer_portal_container">
      {/* Simulation Persona controls */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm" id="demo_persona_card">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
              <Fingerprint size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Demo Customization Hub</h3>
              <p className="text-xs text-slate-550">Modify metadata to test custom flows</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-500 mb-1.5 font-semibold">Customer Name</label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-xl font-sans focus:outline-none focus:border-indigo-500 transition-colors"
                id="input_demo_username"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1.5 font-semibold">Customer Email</label>
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-xl font-sans focus:outline-none focus:border-indigo-500 transition-colors"
                id="input_demo_email"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1.5 font-semibold">Order Reference ID</label>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-xl font-sans focus:outline-none focus:border-indigo-500 transition-colors"
                id="input_demo_orderid"
              />
            </div>
          </div>
        </div>

        {/* Demo scenarios triggers */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-3" id="demo_trigger_card">
          <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Interactive Demos</h4>
          <p className="text-xs text-slate-500 leading-relaxed font-medium">
            Click any scenario to immediately populate and transmit selected messages into the RAG engine:
          </p>
          <div className="space-y-2">
            {demoQueries.map((dq, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setInputText(dq.query);
                  handleSend(dq.query);
                }}
                className="w-full text-left p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-150 hover:border-slate-250 transition-all text-xs group cursor-pointer"
                id={`demo_btn_${idx}`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-indigo-600 group-hover:text-indigo-700 transition-colors">{dq.label}</span>
                  <ArrowRight size={12} className="text-slate-400 group-hover:text-indigo-600 transition-all group-hover:translate-x-0.5" />
                </div>
                <p className="text-slate-700 italic mb-1 font-medium">"{dq.query}"</p>
                <span className="text-[10px] text-slate-500 block">{dq.description}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main chat center */}
      <div className="lg:col-span-8 flex flex-col h-[650px] bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm" id="customer_chat_frame">
        {/* Chat topbar */}
        <div className="px-5 py-4 bg-slate-50/50 border-b border-slate-150 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Bot size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-700 text-sm">Corporate Intelligent Guide</h3>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-250">AGENT BRIDGE</span>
              </div>
              <p className="text-xs text-slate-500">Dual RAG and automated escalation system active</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs text-slate-600 font-mono font-medium">System Live</span>
          </div>
        </div>

        {/* Message body */}
        <div className="flex-grow overflow-y-auto p-5 space-y-4 bg-white/50">
          <AnimatePresence>
            {messages.map((msg) => {
              const isAi = msg.sender === "ai";
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 max-w-[85%] ${isAi ? "mr-auto" : "ml-auto flex-row-reverse"}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border shrink-0 text-xs ${
                    isAi 
                      ? "bg-slate-50 border-indigo-100 text-indigo-600 shadow-xs" 
                      : "bg-indigo-600 border-indigo-500 text-white"
                  }`}>
                    {isAi ? <Bot size={15} /> : <User size={15} />}
                  </div>

                  <div className="space-y-1">
                    <div className={`p-4 rounded-3xl text-xs font-sans leading-relaxed shadow-xs ${
                      isAi 
                        ? msg.isFAQReply 
                          ? "bg-indigo-50/70 border border-indigo-100 text-indigo-950 rounded-tl-none"
                          : "bg-slate-100 border border-slate-150 text-slate-700 rounded-tl-none" 
                        : "bg-indigo-600 text-white rounded-tr-none"
                    }`}>
                      {msg.text}

                      {/* Display beautiful policy citation flags */}
                      {msg.isFAQReply && msg.faqCitation && (
                        <div className="mt-3 pt-3 border-t border-indigo-150 flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-indigo-500 uppercase tracking-widest">
                          <FileText size={12} className="text-indigo-600" />
                          <span>RAG Match:</span>
                          <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-mono border border-indigo-200 normal-case tracking-normal">{msg.faqCitation}</span>
                        </div>
                      )}
                    </div>
                    <span className="text-[9px] text-slate-500 block px-1">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {isSending && (
            <div className="flex gap-3 mr-auto max-w-[80%]">
              <div className="w-8 h-8 rounded-full bg-slate-55 flex items-center justify-center text-indigo-600 border border-slate-200">
                <Bot size={15} className="animate-spin" />
              </div>
              <div className="p-4 rounded-3xl bg-slate-100 border border-slate-150 text-slate-600 text-xs flex items-center gap-2 rounded-tl-none">
                <span className="font-medium">SupportSense AI logic engine analyzing classification policies</span>
                <span className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce delay-100"></span>
                  <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce delay-200"></span>
                </span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Real-time backend classification telemetry metrics */}
        {aiAnalysis && (
          <div className="px-5 py-3 bg-slate-900 border-t border-slate-950 text-slate-300 flex flex-wrap items-center justify-between gap-4 text-[11px] font-medium">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="flex items-center gap-1.5 capitalize text-slate-300">
                <Smile size={12} className="text-indigo-400" />
                Mood: <strong className="text-white font-semibold">{aiAnalysis.sentiment || "normal"}</strong>
              </span>
              <span className="flex items-center gap-1.5 capitalize text-slate-300">
                <Shield size={12} className="text-indigo-400" />
                Category: <strong className="text-white font-semibold">{aiAnalysis.category || "general"}</strong>
              </span>
              {aiAnalysis.confidence !== undefined && (
                <span className="flex items-center gap-1.5 text-slate-300">
                  <TrendingUp size={12} className="text-emerald-400" />
                  RAG Score: <strong className="text-white font-semibold">{(aiAnalysis.confidence * 100).toFixed(0)}%</strong>
                </span>
              )}
            </div>
            {aiAnalysis.citation && (
              <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2.5 py-0.5 rounded font-mono max-w-xs truncate" title={aiAnalysis.citation}>
                📚 {aiAnalysis.citation}
              </span>
            )}
          </div>
        )}

        {/* Messaging typing input */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(inputText);
          }} 
          className="p-4 bg-white border-t border-slate-100 flex gap-2"
          id="chat_sender_form"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isSending}
            placeholder="Describe your request or use one of the interactive scenarios..."
            className="flex-1 bg-slate-50 border border-slate-250 text-slate-800 placeholder-slate-400 px-4 py-3 rounded-2xl text-xs font-sans focus:outline-none focus:border-indigo-500 disabled:opacity-60 transition-colors"
            id="chat_text_input"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold flex items-center gap-2 disabled:opacity-50 transition-colors cursor-pointer"
            id="chat_send_button"
          >
            <span>Send</span>
            <Send size={12} />
          </button>
        </form>
      </div>

      {/* User's simulated active tickets list */}
      <div className="lg:col-span-12 mt-4">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <History size={16} className="text-indigo-600" />
              Your Active Support Disputes
            </h3>
            <span className="text-xs font-mono text-slate-500 font-semibold">Live system records</span>
          </div>

          {activeTickets.length === 0 ? (
            <div className="py-8 text-center text-slate-500 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50" id="empty_tickets_alert">
              <HelpCircle size={28} className="mx-auto text-slate-400 mb-2" />
              <p className="text-xs font-medium">No escalated disputes filed. Normal operations active.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeTickets.map((tc) => (
                <div key={tc.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs hover:border-slate-350 transition-all" id={`customer_ticket_${tc.id}`}>
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] text-slate-400 font-mono font-medium">{tc.id}</span>
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-indigo-50 text-indigo-700 border border-indigo-150">{tc.category}</span>
                      </div>
                      <h4 className="font-bold text-slate-800 text-xs line-clamp-1">{tc.subject}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${
                      tc.status === "resolved" 
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}>
                      {tc.status === "resolved" ? "RESOLVED" : "ESCALATED"}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-150 font-mono">
                    <strong>AI Incident Context:</strong> {tc.reasonForEscalation || "Awaiting specialist audit."}
                  </div>

                  {tc.status === "resolved" && tc.agentResolutionNotes && (
                    <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-950 text-xs">
                      <div className="flex items-center gap-1.5 text-emerald-700 font-bold mb-1">
                        <CheckCircle2 size={13} />
                        <span>Support Agent Verified Resolution:</span>
                      </div>
                      <p className="italic text-emerald-900 font-sans">{tc.agentResolutionNotes}</p>
                    </div>
                  )}

                  <div className="flex justify-between text-[10px] text-slate-500 pt-1">
                    <span>Priority classification: <strong className="text-slate-700 uppercase font-bold">{tc.priority}</strong></span>
                    <span>Last event: {new Date(tc.updatedAt).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
