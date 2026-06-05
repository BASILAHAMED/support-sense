import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { 
  FAQItem, 
  Ticket, 
  Message, 
  QueryCategory, 
  CustomerSentiment 
} from "./src/types.js"; // Standard relative imports matching TS resolution

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize the official Gemini SDK according to SDK guidelines
// Telemetry header User-Agent: 'aistudio-build' is set
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// In-memory Database Store for consistent full-stack simulation
let faqs: FAQItem[] = [
  {
    id: "faq_1",
    question: "What is your refund timeline and policy?",
    answer: "Approved refunds are processed instantly but can take 5 to 7 business days to reflect on your card's bank statement depending on your issuer. Return shipping is completely free for damaged/faulty products, but carries a standard $5 processing fee for change of heart returns within 30 days.",
    category: "refund",
    approved: true,
    sourceNotes: "Official Corporate Returns Policy Sec 4.2"
  },
  {
    id: "faq_2",
    question: "My payment failed but amount got debited. What should I do?",
    answer: "If a payment fails at checkout but money is debited, do not panic. These are bank holding errors called authorization holds. They are automatically reversed within 24 hours. If it does not clear after a full business day, contact our billing desk immediately with your transaction timestamp and payment provider details so we can trace it.",
    category: "billing",
    approved: true,
    sourceNotes: "Finance Gateway Ops SOP"
  },
  {
    id: "faq_3",
    question: "How can I securely reset my password?",
    answer: "To reset your password, visit the login portal, click on 'Forgot Password', and enter your registered email. We will dispatch a secure 2-factor authentication validation link. For standard corporate security reasons, this link expires after exactly 15 minutes.",
    category: "login",
    approved: true,
    sourceNotes: "Secure Access IAM Protocols"
  },
  {
    id: "faq_4",
    question: "What are your delivery transit times?",
    answer: "Standard ground delivery takes 3 to 5 business days nationwide. Express shipping is completed in 1 to 2 business days. Due to harsh weather conditions or courier carrier delays, updates can take an extra 24-48 hours. Check your tracking link for automated updates.",
    category: "delivery",
    approved: true,
    sourceNotes: "Supply Logistical Operations Guide"
  },
  {
    id: "faq_5",
    question: "What is the warranty coverage for product issues?",
    answer: "We offer an industry-leading 1-year complimentary hardware manufacturer warranty. This covers electrical failures, component issues, and fabrication defects. Accident damage, liquid spills, normal physical wear-and-tear, or unauthorized firmware rooting are not eligible for free repairs.",
    category: "product",
    approved: true,
    sourceNotes: "Complimentary Warranty Statement Booklet"
  }
];

let tickets: Ticket[] = [
  {
    id: "t_101",
    customerId: "c_901",
    customerName: "Richard",
    customerEmail: "richard@techcorp.com",
    subject: "Refund approved 15 days ago still missing",
    category: "refund",
    sentiment: "frustrated",
    priority: "high",
    status: "escalated",
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hrs ago
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    reasonForEscalation: "The refund timeline has exceeded our standard 5-7 business days window. High customer concern.",
    aiSummary: "The client reports that an approved refund has not posted after 15 calendar days. This exceeds the active 5-7 business days threshold specified under Section 4.2.",
    suggestedReply: "Dear Richard, I am escalating this directly to our accounts division to locate the transaction ID from our gateway provider. We will send an update shortly.",
    dialogueHistory: [
      { id: "m1", sender: "user", text: "Hi, my refund was approved on may 20 but I still don't see it on my card. It has been over 2 weeks!", timestamp: new Date(Date.now() - 3600000 * 4.1).toISOString() },
      { id: "m2", sender: "ai", text: "The usual credit timeline is 5-7 business days. Let me transfer you directly to an agent to check the exact ledger status.", timestamp: new Date(Date.now() - 3600000 * 4).toISOString() }
    ]
  },
  {
    id: "t_102",
    customerId: "c_902",
    customerName: "Marcus Brody",
    customerEmail: "marcus.b@indyventures.org",
    subject: "Submitting dual claims on checkout",
    category: "billing",
    sentiment: "angry",
    priority: "critical",
    status: "escalated",
    createdAt: new Date(Date.now() - 3600000 * 1.5).toISOString(), // 1.5 hrs ago
    updatedAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    reasonForEscalation: "Duplicate transaction charges detected. Severe billing complaint.",
    aiSummary: "Customer is angry over duplicate charges debited during check out error. Urgently requires transaction audit.",
    suggestedReply: "Dear Marcus Brody, I sincerely apologize. I will review the double charges on our Stripe gateway immediately and process a credit reverse on the duplicate ID posthaste.",
    dialogueHistory: [
      { id: "m3", sender: "user", text: "I have been charged TWICE for a single order of the diagnostics kit! Fix this right now!", timestamp: new Date(Date.now() - 3600000 * 1.6).toISOString() },
      { id: "m4", sender: "ai", text: "I understand. I am putting this as a critical ticket for immediate manager intervention and support.", timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString() }
    ]
  }
];

// Helper to calculate basic similarity/context keyword match or simple matching
const matchFAQ = (query: string): { matches: FAQItem[], scores: number[] } => {
  const normalizedQuery = query.toLowerCase();
  const scored = faqs
    .filter(faq => faq.approved)
    .map(faq => {
      let score = 0;
      const questionKeywords = faq.question.toLowerCase().split(/\W+/);
      const answerKeywords = faq.answer.toLowerCase().split(/\W+/);
      
      // Look for matches
      questionKeywords.forEach(kw => {
        if (kw.length > 3 && normalizedQuery.includes(kw)) score += 3;
      });
      answerKeywords.forEach(kw => {
        if (kw.length > 3 && normalizedQuery.includes(kw)) score += 1;
      });
      return { faq, score };
    })
    .filter(item => item.score > 1)
    .sort((a, b) => b.score - a.score);

  return {
    matches: scored.map(s => s.faq),
    scores: scored.map(s => s.score)
  };
};

/* API Router Group */

// 1. FAQ endpoints
app.get("/api/faqs", (req, res) => {
  res.json({ status: "success", data: faqs });
});

// Create manual FAQ item
app.post("/api/faqs", (req, res) => {
  const { question, answer, category, sourceNotes, approved } = req.body;
  if (!question || !answer) {
    return res.status(400).json({ error: "Missing question or answer parameters." });
  }
  const newFAQ: FAQItem = {
    id: `faq_${Date.now()}`,
    question,
    answer,
    category: category || "general",
    approved: approved !== undefined ? approved : true,
    sourceNotes: sourceNotes || "User contributed FAQ"
  };
  faqs.push(newFAQ);
  res.json({ status: "success", data: newFAQ });
});

// Approve an AI drafted FAQ from Auto-Knowledge builder
app.post("/api/faqs/approve/:id", (req, res) => {
  const { id } = req.params;
  const faqIdx = faqs.findIndex(f => f.id === id);
  if (faqIdx !== -1) {
    faqs[faqIdx].approved = true;
    res.json({ status: "success", data: faqs[faqIdx] });
  } else {
    res.status(404).json({ error: "FAQ item not found" });
  }
});

// Delete an FAQ item
app.post("/api/faqs/delete/:id", (req, res) => {
  const { id } = req.params;
  faqs = faqs.filter(f => f.id !== id);
  res.json({ status: "success", message: "FAQ item deleted successfully" });
});

// 2. Ticket management endpoints
app.get("/api/tickets", (req, res) => {
  res.json({ status: "success", data: tickets });
});

// Manually trigger standard action
app.post("/api/tickets/create", (req, res) => {
  const { customerName, customerEmail, subject, category, message, sentiment, priority } = req.body;
  const newTicket: Ticket = {
    id: `t_${Date.now()}`,
    customerId: `c_${Date.now()}`,
    customerName: customerName || "Guest User",
    customerEmail: customerEmail || "guest@mail.com",
    subject: subject || "Customer inquiry",
    category: category || "general",
    sentiment: sentiment || "normal",
    priority: priority || "medium",
    status: "escalated",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    reasonForEscalation: "Manual customer escalation trigger",
    aiSummary: message || "Query summary",
    suggestedReply: "Our support leads will address this ticket as soon as possible.",
    dialogueHistory: [
      { id: "m0", sender: "user", text: message || subject, timestamp: new Date().toISOString() }
    ]
  };
  tickets.push(newTicket);
  res.json({ status: "success", data: newTicket });
});

// Resolve escalated ticket by a human agent (and automatically trigger Auto-Knowledge builder draft if needed)
app.post("/api/tickets/:id/resolve", async (req, res) => {
  const { id } = req.params;
  const { notes } = req.body;
  if (!notes) {
    return res.status(400).json({ error: "Resolution notes are required to resolve a ticket." });
  }
  
  const ticketIdx = tickets.findIndex(t => t.id === id);
  if (ticketIdx === -1) {
    return res.status(404).json({ error: "Ticket not found." });
  }

  const ticket = tickets[ticketIdx];
  ticket.status = "resolved";
  ticket.agentResolutionNotes = notes;
  ticket.updatedAt = new Date().toISOString();

  // If the Gemini API key is missing, configure a simulated fall-back FAQ generation
  if (!GEMINI_API_KEY) {
    // Mock Draft FAQ creation
    const draftFAQ: FAQItem = {
      id: `draft_${Date.now()}`,
      question: `How to handle: ${ticket.subject}?`,
      answer: notes,
      category: ticket.category,
      approved: false,
      sourceNotes: `Generated from Ticket ${ticket.id} resolution by corporate agent.`
    };
    faqs.push(draftFAQ);
    return res.json({ 
      status: "success", 
      data: ticket, 
      draftCreated: true, 
      draft: draftFAQ,
      notice: "Draft FAQ compiled based on default fallback templates (No Gemini API key supplied)."
    });
  }

  try {
    // Trigger Auto-Knowledge Builder using Gemini structured inference!
    // We prompt Gemini to read the customer's support complaint and the Agent's verified resolution notes,
    // and produce a clean generic Q&A FAQ pair.
    const promptText = `
    Analyze the following support incident ticket details and the agent's resolution summary to construct a generic, highly professional corporate Help Center FAQ entry (Question and Answer).
    
    TICKET DETAILS:
    Subject: ${ticket.subject}
    Category: ${ticket.category}
    Dialogue context: ${JSON.stringify(ticket.dialogueHistory)}
    
    AGENT RESOLUTION NOTES:
    ${notes}
    
    Ensure the Q&A is written professionally and focuses on self-service policies that resolve similar future customer issues.
    `;

    const modelResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: "You are an expert technical writer and knowledge manager for enterprise customer support solutions.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: {
              type: Type.STRING,
              description: "A professional, generalized customer search query representing this issue.",
            },
            answer: {
              type: Type.STRING,
              description: "A structured, accurate corporate support guide or policy answering the customer query.",
            },
            category: {
              type: Type.STRING,
              description: "The appropriate category of this FAQ (e.g., refund, billing, login, delivery, product, physical).",
            }
          },
          required: ["question", "answer", "category"]
        }
      }
    });

    const draftData = JSON.parse(modelResponse.text || "{}");
    const generatedDraft: FAQItem = {
      id: `draft_${Date.now()}`,
      question: draftData.question || `Incident FAQ: ${ticket.subject}`,
      answer: draftData.answer || notes,
      category: draftData.category || ticket.category,
      approved: false,
      sourceNotes: `AI Auto-Knowledge builder from Ticket ${ticket.id} resolved by support agent.`
    };

    faqs.push(generatedDraft);
    res.json({ 
      status: "success", 
      data: ticket, 
      draftCreated: true, 
      draft: generatedDraft 
    });

  } catch (error: any) {
    console.error("Failed to generate AI auto FAQ:", error);
    // Simple fallback
    const draftFAQ: FAQItem = {
      id: `draft_${Date.now()}`,
      question: `FAQ regarding ${ticket.subject}`,
      answer: notes,
      category: ticket.category,
      approved: false,
      sourceNotes: `Generated from Ticket ${ticket.id} resolution.`
    };
    faqs.push(draftFAQ);
    res.json({ 
      status: "success", 
      data: ticket, 
      draftCreated: true, 
      draft: draftFAQ,
      fallbackWarning: "Resolved ticket with simple fallback FAQ draft generation." 
    });
  }
});

// 3. CORE AI CLIENT CHAT ROUTE
// Undergoes: Query Classification, Semantic FAQ-RAG check, Confidence scoring, Escalation decision logic
app.post("/api/chat", async (req, res) => {
  const { message, customerEmail, customerName, orderId, chatHistory } = req.body;
  if (!message) {
    return res.status(400).json({ error: "No query message provided." });
  }

  const activeFaqsText = faqs
    .filter(f => f.approved)
    .map(f => `[ID: ${f.id}] Q: ${f.question} | A: ${f.answer}`)
    .join("\n\n");

  // Fallback / standard logic if API key isn't setup
  if (!GEMINI_API_KEY) {
    // Run simple text search in local DB
    const searchResult = matchFAQ(message);
    if (searchResult.matches.length > 0) {
      const topFAQ = searchResult.matches[0];
      return res.json({
        autoResolved: true,
        answer: `${topFAQ.answer}\n\n*(Sourced from official knowledge base under category: ${topFAQ.category})*`,
        category: topFAQ.category,
        sentiment: "normal",
        priority: "medium",
        citation: topFAQ.question,
        notice: "Using local semantic-keyword matcher (No Gemini API key detected in server environment variables)."
      });
    } else {
      // Create manual ticket
      const ticketId = `t_${Date.now()}`;
      const newTicket: Ticket = {
        id: ticketId,
        customerId: "c_unknown",
        customerName: customerName || "Guest User",
        customerEmail: customerEmail || "guest@mail.com",
        subject: message.substring(0, 60) + (message.length > 60 ? "..." : ""),
        category: "general",
        sentiment: "frustrated",
        priority: "medium",
        status: "escalated",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        reasonForEscalation: "No matching FAQ found in local knowledge base.",
        aiSummary: message,
        suggestedReply: "I see there are checkout constraints. Let me investigate this transaction on your behalf.",
        dialogueHistory: [
          ...((chatHistory || []) as Message[]),
          { id: "cm_u", sender: "user", text: message, timestamp: new Date().toISOString() },
          { id: "cm_a", sender: "ai", text: "I'll connect this to a support agent because this needs account-specific verification.", timestamp: new Date().toISOString() }
        ]
      };
      tickets.push(newTicket);
      return res.json({
        autoResolved: false,
        answer: "I couldn't find a direct match in our FAQ book. I have generated support ticket " + ticketId + " and cascaded your message to a real support agent who will review this shortly.",
        ticketCreated: true,
        ticketId: ticketId,
        category: "general",
        sentiment: "confused",
        priority: "medium"
      });
    }
  }

  try {
    // Call Gemini to classify sentiment, evaluate policies, score confidence, and determine if handoff is mandatory!
    const systemPrompt = `
    You are SupportSense AI, a structured customer assistance decision brain.
    Your goals are to:
    1. Read the user's latest query, metadata, and existing dialogue.
    2. Review the Corporate Knowledge Base of FAQs carefully.
    3. Determine the user's category, mood sentiment, and overall corporate priority.
    4. Decide if the user's problem is fully and reliably answered by one of the active corporate FAQs.
    5. ONLY complete automatic resolution if:
       - There is an active FAQ page that covers it explicitly
       - The tone isn't abusive, extremely angry or urgent
       - It does not involve manual administrative adjustments (such as editing sensitive personal bank details, custom physical system replacements, processing custom gateway balances)
       - The confidence of answering accurately from context is at least 0.85
    6. If FAQ is matched, set faq_match_id to that FAQ item. Use the precise FAQ answers without making up policies.
    7. If an immediate escalation is triggered (frustrated, angry, double billing charging errors, lack of covered FAQs), explain why in 'reason_for_escalation'.
    
    Here is our Approved Corporate Knowledge Base FAQs:
    ${activeFaqsText}
    `;

    const instructionsPrompt = `
    Latest Message: "${message}"
    Customer Name: "${customerName || 'None'}"
    Customer Email: "${customerEmail || 'None'}"
    Customer Order ID: "${orderId || 'None'}"
    `;

    const modelResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: instructionsPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              description: "The classification category: refund, login, billing, delivery, product, or general.",
            },
            sentiment: {
              type: Type.STRING,
              description: "Customer mood: happy, normal, confused, frustrated, angry, or urgent.",
            },
            priority: {
              type: Type.STRING,
              description: "Action priority: low, medium, high, or critical.",
            },
            needs_human: {
              type: Type.BOOLEAN,
              description: "Whether immediate human agent escalation/ticket is necessary.",
            },
            confidence_score: {
              type: Type.NUMBER,
              description: "AI confidence level matching active FAQs from 0.00 to 1.00.",
            },
            faq_match_id: {
              type: Type.STRING,
              description: "The exact matched FAQ id string (e.g. faq_1, faq_2) if confidence_score >= 0.85. Otherwise leave empty/null.",
            },
            answer: {
              type: Type.STRING,
              description: "The response message directed to the customer. If matched with FAQ, include the exact policy answering the query cleanly in user-friendly language. If escalation, politely state that you are handing off to a human agent.",
            },
            reason_for_escalation: {
              type: Type.STRING,
              description: "Explanation details compiled for support agents detail page on why AI Escalation was triggered.",
            },
            suggested_reply_for_agent: {
              type: Type.STRING,
              description: "Draft helpful support message that the agent can review and use directly with one click to reply back.",
            }
          },
          required: ["category", "sentiment", "priority", "needs_human", "confidence_score", "answer"]
        }
      }
    });

    const aiResult = JSON.parse(modelResponse.text || "{}");
    
    // Check if Gemini match succeeded and auto-resolve, otherwise create the ticket!
    const shouldResolve = !aiResult.needs_human && aiResult.confidence_score >= 0.85 && aiResult.faq_match_id;

    if (shouldResolve) {
      // Match from FAQ library
      const matchedItem = faqs.find(f => f.id === aiResult.faq_match_id);
      res.json({
        autoResolved: true,
        answer: aiResult.answer || (matchedItem ? matchedItem.answer : ""),
        category: aiResult.category,
        sentiment: aiResult.sentiment,
        priority: aiResult.priority,
        citation: matchedItem ? matchedItem.question : "Corporate policy database"
      });
    } else {
      // Escalating! Create support ticket on server
      const ticketId = `t_${Date.now()}`;
      
      const newTicket: Ticket = {
        id: ticketId,
        customerId: `c_${Date.now()}`,
        customerName: customerName || "Guest User",
        customerEmail: customerEmail || "guest@mail.com",
        subject: message.substring(0, 60) + (message.length > 60 ? "..." : ""),
        category: (aiResult.category || "general") as QueryCategory,
        sentiment: (aiResult.sentiment || "normal") as CustomerSentiment,
        priority: aiResult.priority || "medium",
        status: "escalated",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        reasonForEscalation: aiResult.reason_for_escalation || "Missing/Uncertain knowledge base coverage or human verification required.",
        aiSummary: `User requested feedback with message: "${message}". Category determined as "${aiResult.category}" with sentiment level: "${aiResult.sentiment}".`,
        suggestedReply: aiResult.suggested_reply_for_agent || `Hello ${customerName || 'Valued User'}, I represent our Support Team. I see you are dealing with ${aiResult.category || 'this issue'}. I am on it and will analyze our ledger records immediately.`,
        dialogueHistory: [
          ...((chatHistory || []) as Message[]),
          { id: "cm_user", sender: "user", text: message, timestamp: new Date().toISOString() },
          { id: "cm_ai", sender: "ai", text: aiResult.answer || "I see that this requires specialist assistance file verification. Hold tight, I'm generating a secure ticket and referring you to our agent workspace.", timestamp: new Date().toISOString() }
        ]
      };

      tickets.push(newTicket);

      res.json({
        autoResolved: false,
        answer: aiResult.answer || "I will escalate this immediately as it needs account security credentials review. Ticket " + ticketId + " has been established and is being scrutinized on prioritized line.",
        ticketCreated: true,
        ticketId: ticketId,
        category: aiResult.category,
        sentiment: aiResult.sentiment,
        priority: aiResult.priority,
        reason: aiResult.reason_for_escalation
      });
    }

  } catch (error: any) {
    console.error("Gemini classification failed:", error);
    // Gracefully fallback to simple keywords
    const searchResult = matchFAQ(message);
    if (searchResult.matches.length > 0) {
      const topFAQ = searchResult.matches[0];
      res.json({
        autoResolved: true,
        answer: `${topFAQ.answer}\n\n*(Sourced from backup search policy: ${topFAQ.category})*`,
        category: topFAQ.category,
        sentiment: "normal",
        priority: "medium",
        citation: topFAQ.question
      });
    } else {
      const ticketId = `t_${Date.now()}`;
      const newTicket: Ticket = {
        id: ticketId,
        customerId: "c_fail",
        customerName: customerName || "Guest User",
        customerEmail: customerEmail || "guest@mail.com",
        subject: message.substring(0, 60),
        category: "general",
        sentiment: "frustrated",
        priority: "medium",
        status: "escalated",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        reasonForEscalation: "System error during Gemini pipeline. Ticket dispatched.",
        aiSummary: message,
        suggestedReply: "I see standard guidelines were breached, I am resolving this immediately on our operations logs.",
        dialogueHistory: [
          { id: "cm_err", sender: "user", text: message, timestamp: new Date().toISOString() }
        ]
      };
      tickets.push(newTicket);
      res.json({
        autoResolved: false,
        answer: "I couldn't safely evaluate this query with our main AI cluster. I have constructed an offline support ticket instead (" + ticketId + ") to ensure a quick resolution.",
        ticketCreated: true,
        ticketId: ticketId,
        category: "general",
        sentiment: "frustrated",
        priority: "medium"
      });
    }
  }
});


// Handle standard template applet routing and Vite serving integrations
async function startServer() {
  // Vite Integration for seamless dev & prod hot bundle setups
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    // Mount Vite dev server middleware
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve HTML page
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SupportSense AI server running with live API endpoints at http://localhost:${PORT}`);
  });
}

startServer();
