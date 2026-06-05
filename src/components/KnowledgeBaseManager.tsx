import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, 
  PlusCircle, 
  Trash, 
  Check, 
  X, 
  Sparkles, 
  FileText, 
  HelpCircle, 
  TrendingUp, 
  Award,
  Bookmark,
  Search,
  Plus,
  Compass,
  AlertCircle
} from "lucide-react";
import { FAQItem } from "../types";

interface KnowledgeBaseManagerProps {
  faqs: FAQItem[];
  onFAQsUpdate: () => void;
}

export default function KnowledgeBaseManager({ faqs, onFAQsUpdate }: KnowledgeBaseManagerProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'refund' | 'billing' | 'login' | 'delivery' | 'product'>('all');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [newCategory, setNewCategory] = useState("refund");
  const [newNotes, setNewNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Separate approved FAQ library from AI drafts
  const approvedFAQs = faqs.filter(f => f.approved);
  const draftFAQs = faqs.filter(f => !f.approved);

  const filteredApproved = approvedFAQs.filter(f => {
    if (activeTab === 'all') return true;
    return f.category === activeTab;
  });

  const handleCreateFAQ = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/faqs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: newQuestion,
          answer: newAnswer,
          category: newCategory,
          sourceNotes: newNotes || "Specialist manual input card"
        })
      });

      if (response.ok) {
        setNewQuestion("");
        setNewAnswer("");
        setNewNotes("");
        setIsAddingNew(false);
        onFAQsUpdate();
      }
    } catch (e) {
      console.error("Failed to append manual FAQ:", e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproveDraft = async (id: string) => {
    try {
      const response = await fetch(`/api/faqs/approve/${id}`, {
        method: "POST"
      });
      if (response.ok) {
        onFAQsUpdate();
      }
    } catch (e) {
      console.error("Draft approval failed:", e);
    }
  };

  const handleDeleteFAQ = async (id: string) => {
    try {
      const response = await fetch(`/api/faqs/delete/${id}`, {
        method: "POST"
      });
      if (response.ok) {
        onFAQsUpdate();
      }
    } catch (e) {
      console.error("Deletion query collapsed:", e);
    }
  };

  return (
    <div className="space-y-8" id="kb_manager_container">
      
      {/* Dynamic Auto-Knowledge builder sandbox (Pending drafts) */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm relative overflow-hidden" id="drafts_playground">
        <div className="absolute top-0 right-0 p-1 bg-gradient-to-l from-indigo-500/10 to-transparent w-full h-[3px] pointer-events-none"></div>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-150">
              <Sparkles size={22} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-800 text-sm">AI Auto-Knowledge Builder</h3>
                <span className="bg-indigo-50 text-indigo-700 text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded border border-indigo-200">SANDBOX</span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Newly identified guidelines drafted automatically from support specialist chats.</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-mono text-indigo-700 font-bold bg-indigo-50 border border-indigo-150 px-3.5 py-1.5 rounded-full">
              {draftFAQs.length} Draft Proposals Pending Approval
            </span>
          </div>
        </div>

        {draftFAQs.length === 0 ? (
          <div className="py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center text-slate-500 text-xs flex flex-col justify-center items-center gap-2 animate-fadeIn" id="empty_sandbox_card">
            <Compass size={28} className="text-slate-400 mb-1" />
            <span className="font-semibold max-w-md leading-relaxed text-slate-450">Sandbox currently empty! Resolving support incidents automatically queues newly drafted FAQ proposals here.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {draftFAQs.map((df) => (
              <div key={df.id} className="bg-slate-50/50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between shadow-xs hover:border-slate-300 transition-colors" id={`draft_faq_${df.id}`}>
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-mono text-slate-500 font-bold uppercase">{df.category}</span>
                    <span className="text-indigo-600 flex items-center gap-1 font-bold uppercase tracking-wider text-[9px]">
                      <Sparkles size={11} /> AI Suggested Draft
                    </span>
                  </div>

                  <h4 className="font-bold text-indigo-950 text-xs italic">“ {df.question} ”</h4>
                  <p className="text-slate-600 text-xs leading-relaxed font-sans font-medium">{df.answer}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 flex justify-between items-center text-[11px] text-slate-500 gap-4">
                  <span className="truncate pr-2 italic font-mono text-[10px] font-bold text-slate-450" title={df.sourceNotes}>{df.sourceNotes || "Auto-drafted context"}</span>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleDeleteFAQ(df.id)}
                      className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-150 hover:border-rose-200 rounded-xl transition-all cursor-pointer"
                      title="Decline and discard"
                      id={`decline_btn_${df.id}`}
                    >
                      <X size={15} />
                    </button>
                    <button
                      onClick={() => handleApproveDraft(df.id)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl transition-all font-bold flex items-center gap-1 cursor-pointer text-xs"
                      id={`approve_btn_${df.id}`}
                    >
                      <Check size={13} />
                      <span>Approve & Publish</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main active database list of approved FAQs */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm" id="kb_live_database">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-150 pb-5 mb-5">
          <div className="flex items-center gap-2.5">
            <BookOpen size={18} className="text-indigo-600" />
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Approved Service Desk Policy Records</h3>
              <p className="text-xs text-slate-550 font-medium">Self-service FAQ library indexed by automated customer chat agents</p>
            </div>
          </div>

          <button
            onClick={() => setIsAddingNew(!isAddingNew)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
            id="toggle_manual_faq_btn"
          >
            {isAddingNew ? <X size={13} /> : <Plus size={13} />}
            <span>{isAddingNew ? "Collapse Panel" : "Add FAQ Entry"}</span>
          </button>
        </div>

        {/* Input slide drawer when clicking Add FAQ */}
        <AnimatePresence>
          {isAddingNew && (
            <motion.form 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleCreateFAQ}
              className="bg-slate-55 border border-slate-200 p-6 rounded-2xl space-y-4 mb-6 text-xs overflow-hidden shadow-inner"
              id="manual_faq_form"
            >
              <h4 className="font-bold text-xs text-indigo-700 uppercase tracking-wider flex items-center gap-1.5">
                <PlusCircle size={14} /> Add Manual Corporate policy guidelines
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div>
                    <label className="block text-slate-550 mb-1.5 font-bold uppercase text-[10px] tracking-wider">FAQ Question</label>
                    <input
                      type="text"
                      value={newQuestion}
                      onChange={(e) => setNewQuestion(e.target.value)}
                      placeholder="e.g., How can I initiate dual validation steps?"
                      required
                      className="w-full bg-white border border-slate-250 text-slate-800 font-medium px-3.5 py-2.5 rounded-xl outline-none focus:border-indigo-600 transition-colors"
                      id="faq_input_question"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-550 mb-1.5 font-bold uppercase text-[10px] tracking-wider">Policy Category Label</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full bg-white border border-slate-250 text-slate-800 font-semibold px-3.5 py-2.5 rounded-xl outline-none focus:border-indigo-600"
                      id="faq_input_category"
                    >
                      <option value="refund">Returns & Refunds Policy</option>
                      <option value="billing">Billing & Payments Gateway</option>
                      <option value="login">Secured Login & IAM Access</option>
                      <option value="delivery">Logistics & Ground Delivery</option>
                      <option value="product">Physical Manufacturer Warranty</option>
                      <option value="general">Generic Services</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-slate-550 mb-1.5 font-bold uppercase text-[10px] tracking-wider">FAQ Standard Answer</label>
                    <textarea
                      value={newAnswer}
                      onChange={(e) => setNewAnswer(e.target.value)}
                      placeholder="Copy the detailed verified support resolution instruction or company standard operating procedure guidelines..."
                      required
                      className="w-full h-24 bg-white border border-slate-250 text-slate-800 px-3.5 py-2.5 rounded-xl outline-none focus:border-indigo-600 transition-colors font-sans leading-relaxed font-medium"
                      id="faq_input_answer"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-550 mb-1.5 font-bold uppercase text-[10px] tracking-wider">Internal Corporate Source / Reference Book</label>
                    <input
                      type="text"
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      placeholder="e.g. Legal Handbook Annex 2A"
                      className="w-full bg-white border border-slate-250 text-slate-800 font-medium px-3.5 py-2.5 rounded-xl outline-none focus:border-indigo-600 transition-colors"
                      id="faq_input_notes"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-4 py-2 hover:bg-slate-100 border border-slate-200 hover:border-slate-350 rounded-xl text-slate-500 font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-75 bg-indigo-700 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  id="submit_manual_faq_btn"
                >
                  <span>Publish to indexing engine</span>
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Category Tabs for active list */}
        <div className="flex gap-1.5 flex-wrap bg-slate-105 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-500 mb-5">
          {[
            { id: 'all', label: 'All Policy Items' },
            { id: 'refund', label: 'Refunds' },
            { id: 'billing', label: 'Billing' },
            { id: 'login', label: 'Logins' },
            { id: 'delivery', label: 'Deliveries' },
            { id: 'product', label: 'Warranties' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-2 rounded-xl transition-all cursor-pointer ${activeTab === tab.id ? "bg-indigo-600 text-white shadow-sm font-bold" : "hover:text-slate-800 hover:bg-slate-50"}`}
              id={`kb_tab_btn_${tab.id}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* FAQ list */}
        <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
          {filteredApproved.length === 0 ? (
            <div className="py-8 text-center text-slate-400" id="empty_kb_list_notice">
              <HelpCircle size={28} className="mx-auto text-slate-300 mb-2" />
              <span className="font-semibold text-xs text-slate-450">No active policies defined for this segment. Add some using the button!</span>
            </div>
          ) : (
            filteredApproved.map((f) => (
              <div key={f.id} className="p-5 bg-slate-50/50 border border-slate-200 rounded-2xl space-y-2.5 hover:border-indigo-200 shadow-xs group transition-all relative" id={`approved_faq_${f.id}`}>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-mono text-slate-500 font-bold uppercase">{f.category}</span>
                    {f.sourceNotes && <span className="text-slate-450 font-bold font-mono">Reference: {f.sourceNotes}</span>}
                  </div>

                  <button
                    onClick={() => handleDeleteFAQ(f.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-transparent hover:border-rose-150 transition-all shadow-xs cursor-pointer"
                    title="Remove item"
                    id={`delete_faq_btn_${f.id}`}
                  >
                    <Trash size={12} />
                  </button>
                </div>

                <h4 className="font-bold text-slate-800 text-xs">{f.question}</h4>
                <p className="text-slate-600 text-xs leading-relaxed font-sans font-semibold">{f.answer}</p>
              </div>
            ))
          )}
        </div>

      </div>

    </div>
  );
}
