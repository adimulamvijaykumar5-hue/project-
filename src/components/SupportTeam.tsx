import React, { useState } from "react";
import { SupportTicket, FAQ } from "../types";
import { 
  MessageSquare, HelpCircle, Send, CheckCircle2, AlertCircle, Plus, 
  Trash2, ShieldCheck, Tag, Info, UserCheck, Inbox 
} from "lucide-react";

interface SupportTeamProps {
  tickets: SupportTicket[];
  faqs: FAQ[];
  onAddTicketReply: (ticketId: string, replyText: string, sender: 'Customer' | 'Support') => Promise<any>;
  onAddFaq: (faqData: any) => Promise<any>;
}

export default function SupportTeam({
  tickets,
  faqs,
  onAddTicketReply,
  onAddFaq
}: SupportTeamProps) {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [staffReplyText, setStaffReplyText] = useState("");
  const [isAnswering, setIsAnswering] = useState(false);

  // New FAQ form states
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [faqCategory, setFaqCategory] = useState("Customization");
  const [faqSuccess, setFaqSuccess] = useState(false);

  const activeTicket = tickets.find(t => t.id === selectedTicketId);

  const handleStaffReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffReplyText.trim() || !selectedTicketId) return;

    setIsAnswering(true);
    await onAddTicketReply(selectedTicketId, staffReplyText, "Support");
    setStaffReplyText("");
    setIsAnswering(false);
    alert("Reply dispatched successfully! Ticket marked status: Resolved.");
    setSelectedTicketId(null);
  };

  const handleAddFaqSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) {
      alert("Please fill out complete question and answers.");
      return;
    }

    await onAddFaq({
      question: newQuestion,
      answer: newAnswer,
      category: faqCategory
    });

    setFaqSuccess(true);
    setNewQuestion("");
    setNewAnswer("");
    setTimeout(() => setFaqSuccess(false), 4000);
    alert("New FAQ successfully deployed inside customers support panel database!");
  };

  const pendingTicketsCount = tickets.filter(t => t.status === "Open").length;

  return (
    <div className="space-y-6" id="support-team-pane">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-150 p-4 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase font-mono block">Support Inbox Load</span>
            <span className="text-xl font-extrabold text-gray-900">{tickets.length} Registered</span>
          </div>
          <div className="bg-rose-50 text-rose-600 p-2 rounded-xl">
            <Inbox className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-rose-500 uppercase font-mono block">Pending Complaints</span>
            <span className="text-xl font-extrabold text-rose-800">{pendingTicketsCount} Tickets Open</span>
          </div>
          <div className="bg-rose-100 text-rose-500 p-2.5 rounded-full">
            <AlertCircle className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-emerald-500 uppercase font-mono block">FAQ Knowledge base</span>
            <span className="text-xl font-extrabold text-emerald-800">{faqs.length} Articles Live</span>
          </div>
          <div className="bg-emerald-100 text-emerald-500 p-2.5 rounded-xl">
            <HelpCircle className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: Ticket answer queue & replies */}
        <div className="lg:col-span-7 bg-white border border-gray-150 p-5 rounded-3xl shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Unresolved Inquiries Queue</h3>
          
          <div className="space-y-3">
            {tickets.map((t) => {
              const isOpen = t.status === "Open";
              return (
                <div key={t.id} className={`border p-4 rounded-2xl transition cursor-pointer ${
                  selectedTicketId === t.id 
                    ? "border-rose-500 bg-rose-50/15" 
                    : isOpen ? "border-rose-100 bg-rose-50/5 hover:border-rose-200" : "border-gray-150 bg-white"
                }`} id={`ticket-row-${t.id}`} onClick={() => setSelectedTicketId(t.id)}>
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="text-[9px] font-mono text-gray-400 block">ID: {t.id} | Email: {t.email}</span>
                      <h4 className="text-xs font-bold text-gray-900">{t.subject}</h4>
                      <p className="text-[10px] text-gray-600 line-clamp-2 mt-1">"Query: {t.message}"</p>
                    </div>

                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full capitalize ${
                      isOpen ? "bg-red-100 text-red-800" : "bg-gray-100 text-gray-700"
                    }`}>
                      {t.status}
                    </span>
                  </div>

                  {t.replies.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-gray-50 text-[10px] text-gray-500">
                      Last replied on {new Date(t.replies[t.replies.length-1].timestamp).toLocaleDateString()}
                    </div>
                  )}
                </div>
              );
            })}

            {tickets.length === 0 && (
              <p className="text-xs text-gray-400 py-6 text-center">Excellent! Zero customer queries logged.</p>
            )}
          </div>

          {/* Reply drawer panel if selected */}
          {selectedTicketId && activeTicket && (
            <div className="mt-4 border-2 border-rose-100 p-5 rounded-2xl bg-rose-50/10 space-y-4 animate-fade-in" id="ticket-reply-panel">
              <div className="flex justify-between items-start border-b border-gray-100 pb-2">
                <div>
                  <h4 className="text-xs font-bold text-gray-900 font-mono">Reply To Ticket Subject: "{activeTicket.subject}"</h4>
                  <p className="text-[10px] text-gray-500">Raised by: {activeTicket.customerName} ({activeTicket.email})</p>
                </div>
                <button onClick={() => setSelectedTicketId(null)} className="text-[10px] text-gray-400 font-bold hover:text-gray-600">Close Panel</button>
              </div>

              {/* Chat history stream inside Support workspace */}
              <div className="space-y-3 max-h-[200px] overflow-y-auto p-1 text-xs">
                {/* original query */}
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-150">
                  <span className="font-bold text-gray-800 block mb-1">User Original Request:</span>
                  <p className="italic text-gray-700">"{activeTicket.message}"</p>
                </div>

                {activeTicket.replies.map((rep, idx) => (
                  <div key={idx} className={`p-2.5 rounded-lg border ${
                    rep.sender === "Support" ? "bg-purple-50 border-purple-150 text-purple-900 ml-6" : "bg-white border-gray-200"
                  }`}>
                    <span className="font-bold text-[9px] block mb-1">{rep.sender === "Support" ? "Your previous Answer:" : "User comments:"}</span>
                    <p className="italic">"{rep.text}"</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleStaffReplySubmit} className="space-y-2">
                <textarea
                  required
                  placeholder="Explain standard shelf-life guarantees or confirm custom invoice tracking parameters here..."
                  rows={3}
                  value={staffReplyText}
                  onChange={(e) => setStaffReplyText(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
                
                <div className="flex justify-between items-center">
                  <p className="text-[10px] text-rose-700">Writing this reply automatically marks ticket state as solved.</p>
                  <button
                    type="submit"
                    disabled={isAnswering}
                    className="bg-rose-600 hover:bg-rose-700 text-white rounded-lg px-4 py-1.5 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Send Staff Answer</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Right column: FAQ deployment portal */}
        <div className="lg:col-span-5 bg-white border border-gray-150 p-5 rounded-3xl shadow-sm space-y-4">
          <div className="border-b border-gray-100 pb-2">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">FAQ Article Deployer</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">Quickly publish answers to satisfy common buyer questions.</p>
          </div>

          <form onSubmit={handleAddFaqSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 block">Question Title</label>
              <input
                type="text"
                required
                placeholder="Can we request corporate branding on diyas?"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 block">Deploy Classification Theme</label>
              <select
                value={faqCategory}
                onChange={(e) => setFaqCategory(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl p-1.5 text-xs focus:outline-none"
              >
                <option value="Customization">Pack Customizations</option>
                <option value="Corporate Buying">Corporate B2B logistics</option>
                <option value="Logistics and Deliveries">Logistics and Same-day deliverables</option>
                <option value="Quality Control">Pure desi ghee hygiene audits</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 block">Answer Statement</label>
              <textarea
                required
                rows={3}
                placeholder="Yes, absolutely! We configure personalized stickers and laser emboss corporate logos on heavy brass Peacock diyas for quotes larger than 100 sets."
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-1.5 rounded-lg text-xs transition cursor-pointer"
            >
              Deploy Article Live
            </button>
          </form>

          {/* Short scrollable view of all current FAQs */}
          <div className="pt-2 border-t border-gray-100 space-y-2">
            <span className="text-[10px] font-bold text-gray-500 uppercase font-mono block">Published FAQ Articles ({faqs.length}):</span>
            <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1">
              {faqs.map(f => (
                <div key={f.id} className="p-2 border border-gray-150 rounded-xl bg-gray-50/50 text-[10px] space-y-1">
                  <p className="font-bold text-gray-850">Q: {f.question}</p>
                  <p className="text-gray-500 line-clamp-1">A: {f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
