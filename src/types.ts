export interface Message {
  id: string;
  sender: 'user' | 'ai' | 'agent';
  text: string;
  timestamp: string;
  isFAQReply?: boolean;
  faqCitation?: string;
}

export type TicketStatus = 'pending' | 'escalated' | 'resolved' | 'closed';
export type CustomerSentiment = 'happy' | 'normal' | 'confused' | 'frustrated' | 'angry' | 'urgent';
export type QueryCategory = 'refund' | 'login' | 'billing' | 'delivery' | 'product' | 'general';

export interface Ticket {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  subject: string;
  category: QueryCategory;
  sentiment: CustomerSentiment;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  dialogueHistory: Message[];
  aiSummary?: string;
  suggestedReply?: string;
  reasonForEscalation?: string;
  agentResolutionNotes?: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  approved: boolean; // if false, it lives in the draft area of the Auto-Knowledge Builder
  sourceNotes?: string;
}

export interface ClassificationResult {
  category: QueryCategory;
  sentiment: CustomerSentiment;
  priority: 'low' | 'medium' | 'high' | 'critical';
  needs_human: boolean;
  confidence: number; // 0.0 to 1.0
  reason_for_escalation?: string;
}
