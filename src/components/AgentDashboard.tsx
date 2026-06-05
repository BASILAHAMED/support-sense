import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Inbox, 
  Search, 
  AlertOctagon, 
  Sparkles, 
  CornerDownRight, 
  CheckCircle, 
  FileText, 
  User, 
  Award, 
  Smile, 
  ChevronRight,
  Send,
  Zap,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  MessageSquare
} from "lucide-react";
import { Ticket, CustomerSentiment, QueryCategory } from "../types";

interface AgentDashboardProps {
  tickets: Ticket[];
  onTicketResolved: () => void;
}

export default function AgentDashboard({ tickets, onTicketResolved }: AgentDashboardProps) {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    tickets.length > 0 ? tickets[0].id : null
  );
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [isResolving, setIsResolving] = useState(false);
  const [inboxFilter, setInboxFilter] = useState<'all' | 'escalated' | 'resolved'>('all');
  const [searchTerm, setSearchTerm] = useState("");

  const activeSelectedTicket = tickets.find(t => t.id === selectedTicketId) || (tickets.length > 0 ? tickets[0] : null);

  // Sentiment colors for instant specialist categorization
  const getSentimentStyling = (sentiment: CustomerSentiment) => {
    switch (sentiment) {
      case 'angry':
        return { bg: 'bg-rose-50 border-rose-100 text-rose-700', badge: '🔴 HIGHLY AGITATED' };
      case 'frustrated':
        return { bg: 'bg-amber-50 border-amber-100 text-amber-700', badge: '🟡 FRUSTRATED' };
      case 'urgent':
        return { bg: 'bg-purple-50 border-purple-100 text-purple-700', badge: '⚡ URGENT ESCALATION' };
      case 'confused':
        return { bg: 'bg-blue-50 border-blue-100 text-blue-700', badge: '🔵 CONFUSED' };
      default:
        return { bg: 'bg-emerald-50 border-emerald-100 text-emerald-800', badge: '🟢 STABLE COOPERATIVE' };
    }
  };

  const getPriorityBadge = (prio: string) => {
    switch (prio) {
      case 'critical':
        return "bg-rose-600 text-white font-bold border border-rose-700";
      case 'high':
        return "bg-amber-100 text-amber-900 font-bold border border-amber-200";
      case 'medium':
        return "bg-slate-100 text-slate-700 font-medium border border-slate-200";
      default:
        return "bg-slate-50 text-slate-400 font-medium border border-slate-100";
    }
  };

  const handleResolve = async (notesToSubmit: string) => {
    if (!activeSelectedTicket || !notesToSubmit.trim() || isResolving) return;

    setIsResolving(true);
    try {
      const response = await fetch(`/api/tickets/${activeSelectedTicket.id}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: notesToSubmit })
      });

      if (response.ok) {
        setResolutionNotes("");
        onTicketResolved(); // Force list refresh from root database layer
      } else {
        console.error("Resolution response error");
      }
    } catch (e) {
      console.error("Resolution dispatch failure:", e);
    } finally {
      setIsResolving(false);
    }
  };

  const filteredTickets = tickets.filter(t => {
    // Match search
    const matchesSearch = t.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.subject.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Match tabs
    if (inboxFilter === 'escalated') return t.status === 'escalated' && matchesSearch;
    if (inboxFilter === 'resolved') return t.status === 'resolved' && matchesSearch;
    return matchesSearch;
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="agent_dashboard_grid">
      {/* 1. Inbox queue selection panel */}
      <div className="xl:col-span-4 bg-white border border-slate-200 rounded-3xl flex flex-col h-[650px] shadow-sm overflow-hidden" id="agent_dispute_inbox">
        {/* Inbox Header */}
        <div className="p-5 bg-slate-50/50 border-b border-slate-150 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Inbox size={18} className="text-indigo-600" />
              Service Dispute Queue
              <span className="bg-indigo-50 text-indigo-700 text-xs px-2.5 py-0.5 rounded-full font-mono border border-indigo-200">
                {tickets.filter(t => t.status === 'escalated').length} Left
              </span>
            </h3>
          </div>

          {/* Filters Bar */}
          <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 text-[11px] font-semibold text-slate-500">
            <button
              onClick={() => setInboxFilter('all')}
              className={`flex-1 py-1.5 text-center rounded-lg transition-colors cursor-pointer ${inboxFilter === 'all' ? "bg-indigo-600 text-white shadow-sm" : "hover:text-slate-800"}`}
              id="filter_btn_all"
            >
              All
            </button>
            <button
              onClick={() => setInboxFilter('escalated')}
              className={`flex-1 py-1.5 text-center rounded-lg transition-colors cursor-pointer ${inboxFilter === 'escalated' ? "bg-indigo-600 text-white shadow-sm" : "hover:text-slate-800"}`}
              id="filter_btn_escalated"
            >
              Escalated
            </button>
            <button
              onClick={() => setInboxFilter('resolved')}
              className={`flex-1 py-1.5 text-center rounded-lg transition-colors cursor-pointer ${inboxFilter === 'resolved' ? "bg-indigo-600 text-white shadow-sm" : "hover:text-slate-800"}`}
              id="filter_btn_resolved"
            >
              Resolved
            </button>
          </div>

          {/* Search input field */}
          <div className="relative">
            <Search className="absolute left-3 top-3 text-slate-400" size={13} />
            <input
              type="text"
              placeholder="Search by customer, subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 outline-none text-slate-800 text-xs pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 transition-colors placeholder-slate-400 font-medium"
              id="agent_inbox_search"
            />
          </div>
        </div>

        {/* Ticket List Body */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 bg-white/50">
          {filteredTickets.length === 0 ? (
            <div className="h-full flex flex-col justify-center items-center text-slate-400 py-10" id="inbox_empty_notice">
              <Zap size={28} className="text-slate-300 mb-2" />
              <p className="text-xs font-semibold">No matching disputes found</p>
            </div>
          ) : (
            filteredTickets.map((t) => {
              const styling = getSentimentStyling(t.sentiment);
              const isActive = activeSelectedTicket?.id === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTicketId(t.id)}
                  className={`p-4 text-left cursor-pointer hover:bg-slate-50 transition-colors border-l-4 ${isActive ? 'bg-indigo-50/50 border-indigo-600' : 'border-transparent'}`}
                  id={`agent_inbox_item_${t.id}`}
                >
                  <div className="flex justify-between items-start gap-2 mb-1.5">
                    <span className="text-[10px] text-slate-400 font-mono font-semibold">{t.id}</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider border ${styling.bg}`}>
                      {styling.badge}
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-800 text-xs truncate mb-1">{t.subject}</h4>
                  <div className="flex justify-between items-center text-[11px] text-slate-500 font-medium">
                    <span className="truncate max-w-[120px]">{t.customerName}</span>
                    <span className="text-[9px] font-mono capitalize tracking-wider font-bold text-slate-400">{t.category}</span>
                  </div>

                  <div className="flex justify-between items-center mt-2.5 text-[9px]">
                    <span className={`px-2 py-0.5 rounded uppercase font-bold text-[8px] ${getPriorityBadge(t.priority)}`}>
                      {t.priority}
                    </span>
                    <span className="text-slate-450 font-semibold">
                      {new Date(t.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Focused Detailed panel */}
      <div className="xl:col-span-8 flex flex-col animate-fadeIn" id="agent_dispute_workspace">
        {activeSelectedTicket ? (
          <div className="grid grid-cols-1 gap-6">
            
            {/* Top overview widget */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-start flex-wrap gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 font-mono text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-150 rounded font-semibold">
                      ID: {activeSelectedTicket.id}
                    </span>
                    <span className="text-slate-300 text-xs">·</span>
                    <span className="text-slate-500 text-xs font-mono font-semibold">{activeSelectedTicket.customerEmail}</span>
                  </div>
                  <h2 className="font-bold text-lg text-slate-800 tracking-tight">{activeSelectedTicket.subject}</h2>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 text-xs rounded-full font-bold uppercase border ${
                    activeSelectedTicket.status === 'resolved' 
                      ? "bg-emerald-55 border-emerald-100 text-emerald-800" 
                      : "bg-amber-50 border-amber-200 text-amber-800"
                  }`}>
                    {activeSelectedTicket.status === 'resolved' ? "resolved" : "unresolved"}
                  </span>
                </div>
              </div>

              {/* Bento dashboard meta items */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-150">
                  <span className="text-slate-500 block mb-1 font-semibold">Customer Profile</span>
                  <div className="font-bold text-slate-800 text-sm">{activeSelectedTicket.customerName}</div>
                  <span className="text-[10px] bg-slate-200/60 px-2 py-0.5 rounded text-slate-600 mt-1.5 inline-block font-mono font-semibold">ID: {activeSelectedTicket.customerId}</span>
                </div>

                <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-150">
                  <span className="text-slate-500 block mb-1 font-semibold">Initial Detection Category</span>
                  <div className="font-bold text-indigo-700 uppercase tracking-wide font-sans">{activeSelectedTicket.category}</div>
                  <span className="text-[10px] text-slate-500 mt-1.5 inline-block font-mono font-bold">SENTIMENT: {activeSelectedTicket.sentiment.toUpperCase()}</span>
                </div>

                <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-150">
                  <span className="text-slate-500 block mb-1 font-semibold">Auto Escalation Trigger</span>
                  <div className="font-semibold text-slate-600 font-mono text-[10px] leading-relaxed line-clamp-2">
                    {activeSelectedTicket.reasonForEscalation || "Standard triage limits."}
                  </div>
                </div>
              </div>

              {/* AI Agent Assistant summaries panel */}
              <div className="bg-indigo-50 border border-indigo-100 p-5 rounded-2xl space-y-3 relative overflow-hidden">
                <div className="absolute right-0 bottom-0 text-indigo-200/20 select-none pointer-events-none">
                  <Sparkles size={100} />
                </div>

                <div className="flex items-center gap-2 text-indigo-700 text-xs font-bold uppercase tracking-wider">
                  <Sparkles size={15} />
                  <span>Gemini Copilot Assistant Summary</span>
                </div>
                
                <p className="text-xs text-indigo-950 leading-relaxed italic font-medium">
                  {activeSelectedTicket.aiSummary || "Analysing customer conversation. Context suggests standard manual reconciliation required."}
                </p>

                {/* Suggested replies widget */}
                {activeSelectedTicket.suggestedReply && activeSelectedTicket.status === 'escalated' && (
                  <div className="mt-4 pt-4 border-t border-indigo-150 space-y-2">
                    <span className="text-[11px] text-slate-500 font-bold block uppercase tracking-wider">Proposed AI Specialist Response:</span>
                    <div className="p-3.5 bg-white border border-indigo-150 rounded-xl text-slate-700 font-sans text-xs italic leading-relaxed">
                      {activeSelectedTicket.suggestedReply}
                    </div>
                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => setResolutionNotes(activeSelectedTicket.suggestedReply || "")}
                        className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors flex items-center gap-1.5 px-3 py-2 rounded-xl cursor-pointer shadow-xs"
                        id="auto_inject_suggested_reply_btn"
                      >
                        <Zap size={12} />
                        <span>Inject Response text automatically</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Conversation Timeline */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <MessageSquare size={13} className="text-purple-600" />
                Dialogue History Timeline
              </h3>
              
              <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-2">
                {activeSelectedTicket.dialogueHistory?.map((m, idx) => {
                  const isUser = m.sender === "user";
                  return (
                    <div key={m.id || idx} className={`flex gap-3 text-xs ${isUser ? "" : "flex-row-reverse"}`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border uppercase font-mono text-[9px] font-bold ${
                        isUser 
                          ? "bg-slate-50 text-indigo-600 border-indigo-100" 
                          : "bg-indigo-600 text-white border-indigo-500"
                      }`}>
                        {isUser ? "C" : "AI"}
                      </div>
                      <div className={`p-3.5 rounded-xl max-w-[80%] ${
                        isUser 
                          ? "bg-slate-50 text-slate-700 border border-slate-150 rounded-tl-none" 
                          : "bg-slate-100 text-slate-600 rounded-tr-none"
                      }`}>
                        <p className="leading-relaxed font-medium">{m.text}</p>
                        <span className="text-[9px] text-slate-450 mt-1 block font-semibold">
                          {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Resolution form */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-emerald-600" />
                <h3 className="font-bold text-slate-800 text-sm">Dispute Incident Finalization</h3>
              </div>

              {activeSelectedTicket.status === 'escalated' ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">Specialist Resolution Notes</label>
                    <textarea
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      placeholder="Input billing adjustment logs, tracking code status updates, or customer apologies..."
                      className="w-full h-24 bg-slate-50 text-slate-800 placeholder-slate-400 px-4 py-3 rounded-xl border border-slate-200 outline-none text-xs focus:border-indigo-500 focus:bg-white transition-colors font-sans leading-relaxed"
                      id="agent_resolution_textarea"
                    />
                    <span className="text-[10px] text-slate-500 mt-1.5 block italic font-semibold flex items-center gap-1">
                      <Sparkles size={11} className="text-indigo-600 animate-pulse" />
                      Saving and resolving automatically drafts a corporate Help Center FAQ via Auto-Knowledge Builder
                    </span>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => handleResolve(resolutionNotes)}
                      disabled={!resolutionNotes.trim() || isResolving}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-750 text-white rounded-xl text-xs font-bold flex items-center gap-2 disabled:opacity-50 transition-colors cursor-pointer"
                      id="resolve_dispute_submit_btn"
                    >
                      {isResolving ? (
                        <>
                          <Sparkles size={13} className="animate-spin text-emerald-100" />
                          <span>Generating AI Knowledge Drafts...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={13} />
                          <span>Verify and Resolve Incident</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-105 rounded-2xl p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-emerald-805 text-xs font-bold uppercase">
                    <CheckCircle2 size={15} className="text-emerald-700" />
                    <span className="text-emerald-800">dispute closed and cataloged</span>
                  </div>
                  <p className="text-xs text-emerald-950 font-sans italic pt-0.5 leading-relaxed font-semibold">
                    " {activeSelectedTicket.agentResolutionNotes} "
                  </p>
                  <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between">
                    <span>Resolved at: {new Date(activeSelectedTicket.updatedAt).toLocaleDateString()}</span>
                    <span className="text-indigo-700 font-bold flex items-center gap-1">
                      <Award size={10} /> FAQ Draft Generated
                    </span>
                  </div>
                </div>
              )}
            </div>

          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-3xl p-10 shadow-sm flex flex-col justify-center items-center text-slate-400 h-[650px]" id="agent_dashboard_empty">
            <Inbox size={42} className="text-slate-300 mb-3 animate-pulse" />
            <p className="text-sm font-bold text-slate-700">Perfect alignment achieved</p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs text-center">There are no escalated tickets waiting for handoff at this slot.</p>
          </div>
        )}
      </div>
    </div>
  );
}
