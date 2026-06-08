import React, { useState } from "react";
import { Order, CorporateBulkRequest, Product, ComboPack } from "../types";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from "recharts";
import { 
  TrendingUp, ShoppingBag, Gift, Building2, AlertTriangle, ShieldCheck, 
  ArrowUpRight, Users, CheckCircle, RefreshCw, Send, DollarSign, Sparkles 
} from "lucide-react";

interface AdminDashboardProps {
  orders: Order[];
  bulkRequests: CorporateBulkRequest[];
  products: Product[];
  combos: ComboPack[];
  onUpdateBulkRequest: (id: string, updates: Partial<CorporateBulkRequest>) => Promise<any>;
}

export default function AdminDashboard({
  orders,
  bulkRequests,
  products,
  combos,
  onUpdateBulkRequest
}: AdminDashboardProps) {
  // State for quote creator
  const [activeQuoteId, setActiveQuoteId] = useState<string | null>(null);
  const [offeredAmount, setOfferedAmount] = useState<number>(0);
  const [notes, setNotes] = useState("");
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);

  // Analytical Calculations
  const totalRevenue = orders.reduce((acc, curr) => {
    if (curr.status !== "Returned") return acc + curr.totalAmount;
    return acc;
  }, 0) + bulkRequests.reduce((acc, curr) => {
    if (curr.status === "Approved") return acc + (curr.offeredQuoteAmount || 0);
    return acc;
  }, 0);

  const totalComboPacksSalesCount = orders.reduce((acc, curr) => {
    return acc + curr.items.filter(it => it.type === "combo").reduce((sum, item) => sum + item.quantity, 0);
  }, 0);

  const pendingBulkRequestsCount = bulkRequests.filter(b => b.status === "Pending").length;
  const lowStockCount = products.filter(p => p.stock <= p.thresholdStock).length;

  // Chart 1 Data: Recent Sales Breakdown (Individual vs B2B)
  const salesChartData = [
    { name: "01 Jun", Individual: 2399, Corporate: 0 },
    { name: "02 Jun", Individual: 0, Corporate: 0 },
    { name: "03 Jun", Individual: 1500, Corporate: 0 },
    { name: "04 Jun", Individual: 949, Corporate: 125000 }, // Simulated corporate approval
    { name: "05 Jun", Individual: 1850, Corporate: 0 },
    { name: "06 Jun", Individual: 1898, Corporate: 0 },
    { name: "07 Jun", Individual: orders.filter(o => o.createdAt.startsWith("2026-06-07")).reduce((sum, o) => sum + o.totalAmount, 0), Corporate: bulkRequests.filter(b => b.status === "Approved").reduce((sum, b) => sum + (b.offeredQuoteAmount || 0), 0) }
  ];

  // Chart 2 Data: Theme popularity distribution
  const themeCounts: { [theme: string]: number } = {};
  combos.forEach(c => {
    themeCounts[c.theme] = (themeCounts[c.theme] || 0) + 1;
  });
  const themeChartData = Object.keys(themeCounts).map(theme => ({
    name: theme,
    value: themeCounts[theme] * 15 + Math.floor(Math.random() * 8) // add some weighted values for beauty plot
  }));

  const COLORS = ["#4f46e5", "#f59e0b", "#7c3aed", "#10b981", "#f43f5e"];

  const handleCreateQuotation = async (e: React.FormEvent, req: CorporateBulkRequest) => {
    e.preventDefault();
    if (offeredAmount <= 0) {
      alert("Please enter a valid positive quotation value.");
      return;
    }

    setIsSubmittingQuote(true);
    await onUpdateBulkRequest(req.id, {
      status: "Quoted",
      offeredQuoteAmount: Number(offeredAmount),
      internalNotes: notes || `Special wholesale discount of Rs. ${Math.round(req.budgetPerPack * req.expectedPackCount - offeredAmount)} offered.`
    });

    setIsSubmittingQuote(false);
    setActiveQuoteId(null);
    setNotes("");
    setOfferedAmount(0);
    alert(`Quotation of Rs. ${offeredAmount} successfully dispatched to the corporate client and logged in their pipeline.`);
  };

  return (
    <div className="space-y-6" id="admin-dashboard-pane">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="admin-kpis">
        {/* KPI 1 */}
        <div className="bg-white border border-gray-150 p-5 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase font-mono block">Estimated Revenue (INR)</span>
            <span className="text-2xl font-extrabold text-orange-600 font-mono">Rs. {totalRevenue.toLocaleString()}</span>
          </div>
          <div className="bg-orange-50 text-orange-600 p-3 rounded-2xl">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white border border-gray-150 p-5 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase font-mono block">Curated Combo Orders</span>
            <span className="text-2xl font-extrabold text-gray-900 font-mono">{totalComboPacksSalesCount} Chests</span>
          </div>
          <div className="bg-amber-50 text-amber-500 p-3 rounded-2xl">
            <Gift className="h-6 w-6" />
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white border border-gray-150 p-5 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase font-mono block">B2B Pending Inquiries</span>
            <span className="text-2xl font-extrabold text-purple-850 font-mono">{pendingBulkRequestsCount} Quotes</span>
          </div>
          <div className="bg-purple-50 text-purple-600 p-3 rounded-2xl">
            <Building2 className="h-6 w-6" />
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white border border-red-150 p-5 rounded-3xl shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 uppercase font-mono block">Safety Stock Alerts</span>
            <span className="text-2xl font-extrabold text-red-700 font-mono">{lowStockCount} SKUs</span>
          </div>
          <div className="bg-red-50 text-red-500 p-3 rounded-2xl">
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Analytical Plots Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="dashboard-plots">
        {/* Plot 1: Cumulative Sales Trends */}
        <div className="lg:col-span-8 bg-white border border-gray-150 p-5 rounded-3xl shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-gray-100">
            <div>
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Daily Gifting Sales Pattern</h3>
              <p className="text-[11px] text-gray-400">Total individual checkouts vs bulk corporate orders</p>
            </div>
            <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-1 rounded-lg">Realtime Sync</span>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIndividual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCorporate" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value) => [`Rs. ${value}`, ""]} />
                <Legend iconType="circle" />
                <Area type="monotone" dataKey="Individual" stroke="#4f46e5" fillOpacity={1} fill="url(#colorIndividual)" />
                <Area type="monotone" dataKey="Corporate" stroke="#7c3aed" fillOpacity={1} fill="url(#colorCorporate)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Plot 2: Selected Theme Popularity distribution */}
        <div className="lg:col-span-4 bg-white border border-gray-150 p-5 rounded-3xl shadow-sm space-y-4 flex flex-col justify-between">
          <div className="border-b border-gray-100 pb-2">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Theme Popularity Share</h3>
            <p className="text-[11px] text-gray-400">Custom theme preference distribution among buyers</p>
          </div>

          <div className="h-[180px] w-full flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={themeChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {themeChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} Preferences`, "Theme Popularity"]} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Theme Legend indicator block */}
          <div className="grid grid-cols-2 gap-2 text-[10px] pt-2 border-t border-gray-50">
            {themeChartData.slice(0, 4).map((entry, idx) => (
              <div key={idx} className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                <span className="text-gray-650 truncate">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Admin actions: Corporate Bulk Orders quotation and approval stream */}
      <div className="bg-white border border-gray-150 p-5 rounded-3xl shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Corporate Pipeline Audit & Quotation Generator</h3>
        
        <div className="space-y-4">
          {bulkRequests.map((req) => (
            <div key={req.id} className="border border-gray-150 rounded-2xl p-4 hover:border-orange-400 transition bg-white space-y-3" id={`admin-bulk-card-${req.id}`}>
              <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
                <div>
                  <span className="text-[9px] font-mono text-gray-400 block border border-gray-105 inline-block px-1.5 rounded uppercase">B2B ID: {req.id}</span>
                  <h4 className="text-xs font-bold text-gray-900 mt-1">{req.companyName} <span className="text-[10px] text-gray-400 font-normal">({req.contactPerson})</span></h4>
                  <p className="text-[10px] text-gray-500 font-medium font-sans">Contact email: {req.email} | Mobile: {req.phone}</p>
                </div>

                <div className="text-right">
                  <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full inline-block ${
                    req.status === "Approved" ? "bg-emerald-100 text-emerald-800" :
                    req.status === "Quoted" ? "bg-purple-100 text-purple-800" : "bg-amber-100 text-amber-800"
                  }`}>
                    {req.status}
                  </span>
                  <div className="text-[10px] text-gray-400 font-mono mt-1">Budget Target: Rs. {req.budgetPerPack}/pack</div>
                </div>
              </div>

              {/* Inquiry specification */}
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-xs text-gray-700 space-y-1.5">
                <p><span className="font-semibold text-gray-800">Interested Commodities:</span> {req.items[0]?.name || "Traditional Festive combo hampers"}</p>
                <p><span className="font-semibold text-gray-800">Packs Requested:</span> {req.expectedPackCount} units | <span className="font-semibold text-gray-800">Target Delivery Date:</span> {req.eventDate}</p>
                <p><span className="font-semibold text-gray-800">Requirements Detail:</span> {req.customRequirements || "No logo stickers needed."}</p>
              </div>

              {/* Actions details */}
              <div className="pt-2 flex flex-wrap gap-2 justify-end border-t border-gray-50">
                {req.status === "Pending" && activeQuoteId !== req.id && (
                  <button
                    onClick={() => {
                      setActiveQuoteId(req.id);
                      setOfferedAmount(req.budgetPerPack * req.expectedPackCount * 0.95); // default suggested quote (5% discount)
                    }}
                    className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Orchestrate Custom Quotation</span>
                  </button>
                )}

                {req.status === "Quoted" && (
                  <div className="text-[11px] text-purple-900 italic font-mono flex items-center gap-1 font-semibold">
                    <Sparkles className="h-4 w-4 text-purple-600 animate-spin-slow" />
                    <span>Quotation Rs. {req.offeredQuoteAmount} successfully delivered. Waiting for Client approval approval.</span>
                  </div>
                )}

                {req.status === "Approved" && (
                  <div className="text-[11px] text-emerald-900 border border-emerald-100 bg-emerald-50 px-3 py-1 rounded-xl flex items-center gap-1.5 font-bold">
                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                    <span>Order approved! Gifting production initiated in Store Kitchen. Invoice Rs. {req.offeredQuoteAmount} logged.</span>
                  </div>
                )}
              </div>

              {/* Quotation generator mini form in-place */}
              {activeQuoteId === req.id && (
                <form onSubmit={(e) => handleCreateQuotation(e, req)} className="mt-3 bg-orange-50/40 p-4 rounded-xl border border-orange-200 shadow-inner space-y-3 animate-fade-in">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-650 block">Proposed Global Wholesale Price Quotation (Rs.)</label>
                      <input
                        type="number"
                        required
                        value={offeredAmount}
                        onChange={(e) => setOfferedAmount(Number(e.target.value))}
                        className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1 text-xs focus:outline-none"
                      />
                      <span className="text-[9px] text-gray-450 italic">Requested budget target sum is {req.budgetPerPack * req.expectedPackCount}</span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-650 block">Internal notes or wholesale breakdown discount description</label>
                      <input
                        type="text"
                        placeholder="Offer 10% volume discount on organic dry fruit cases, keeping Ganesha clay price flat."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1 text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setActiveQuoteId(null)}
                      className="bg-white border border-gray-200 text-gray-600 text-xs px-3 py-1 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      Dismiss
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingQuote}
                      className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs px-4 py-1 rounded-lg cursor-pointer flex items-center gap-1"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{isSubmittingQuote ? "Sending..." : "Submit official Offer"}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
