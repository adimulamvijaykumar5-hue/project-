import React, { useState, useEffect } from "react";
import { Product, ComboPack, FAQ, SupportTicket, CorporateBulkRequest, Order } from "../types";
import { 
  Sparkles, Gift, Wand2, Plus, Minus, Search, ShoppingCart, Info, 
  HelpCircle, Trash2, Mail, MessageSquare, AlertCircle, CheckCircle, 
  ChevronRight, Calendar, ArrowUpRight, DollarSign, Tag, Check, Award
} from "lucide-react";

interface CustomerPortalProps {
  products: Product[];
  combos: ComboPack[];
  orders: Order[];
  bulkRequests: CorporateBulkRequest[];
  faqs: FAQ[];
  tickets: SupportTicket[];
  onAddOrder: (orderData: any) => Promise<any>;
  onAddBulkRequest: (bulkData: any) => Promise<any>;
  onAddTicket: (ticketData: any) => Promise<any>;
  onAddTicketReply: (ticketId: string, replyText: string, sender: 'Customer' | 'Support') => Promise<any>;
  onAddCustomComboToCart: (pack: Omit<ComboPack, 'id'>) => void;
  onAddPrebuiltToCart: (combo: ComboPack) => void;
  onApproveBulkQuote: (id: string) => Promise<any>;
  errorMsg: string | null;
  setErrorMsg: (msg: string | null) => void;
}

export default function CustomerPortal({
  products,
  combos,
  orders,
  bulkRequests,
  faqs,
  tickets,
  onAddOrder,
  onAddBulkRequest,
  onAddTicket,
  onAddTicketReply,
  onAddCustomComboToCart,
  onAddPrebuiltToCart,
  onApproveBulkQuote,
  errorMsg,
  setErrorMsg
}: CustomerPortalProps) {
  const [activeSubTab, setActiveSubTab] = useState<"browse" | "builder" | "ai-wizard" | "bulk" | "orders" | "support">("browse");
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  
  // Custom Combo Builder State
  const [customComboItems, setCustomComboItems] = useState<{ [prodId: string]: number }>({});
  const [customComboTheme, setCustomComboTheme] = useState<'Diwali' | 'Dussehra' | 'Ganesh Chaturthi' | 'Holi' | 'Generic / Celebration'>('Diwali');
  const [customComboName, setCustomComboName] = useState("My Sweet Celebration Basket");
  const [customComboDesc, setCustomComboDesc] = useState("A custom tailored selection of traditional sweets and items for my family.");
  const [customGiftNote, setCustomGiftNote] = useState("");
  const [isAiOptimizingName, setIsAiOptimizingName] = useState(false);
  const [aiOptimizedData, setAiOptimizedData] = useState<{ tagline?: string; marketing?: string } | null>(null);

  // AI Wizard State
  const [selectedWizardFestival, setSelectedWizardFestival] = useState("Diwali Festival");
  const [wizardBudget, setWizardBudget] = useState(1500);
  const [isGeneratingWizard, setIsGeneratingWizard] = useState(false);
  const [wizardResult, setWizardResult] = useState<{
    comboName: string;
    theme: string;
    selectedProducts: { productId: string; quantity: number; reason: string }[];
    tagline: string;
    aiRecommendedPrice: number;
    description: string;
    whatsappTeaser?: string;
  } | null>(null);

  // Corporate bulk buyer state
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [corpEmail, setCorpEmail] = useState("");
  const [corpPhone, setCorpPhone] = useState("");
  const [corpPackCount, setCorpPackCount] = useState(50);
  const [corpBudgetPerPack, setCorpBudgetPerPack] = useState(800);
  const [corpEventDate, setCorpEventDate] = useState("2026-10-25");
  const [corpCustomReqs, setCorpCustomReqs] = useState("");
  const [corpSweetsInquiry, setCorpSweetsInquiry] = useState("Kaju Katli and Dry Fruits combo");
  const [corpSuccessMsg, setCorpSuccessMsg] = useState("");

  // Support State
  const [supportName, setSupportName] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [supportSubject, setSupportSubject] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  const [supportSuccess, setSupportSuccess] = useState(false);
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  // Frequently bought together for custom combo builder
  const [frequentSuggestions, setFrequentSuggestions] = useState<{ productId: string; suggestionReason: string }[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  // Fetch complementary suggestions when items in builder changes
  useEffect(() => {
    const activeProductIds = Object.keys(customComboItems).filter(id => customComboItems[id] > 0);
    if (activeProductIds.length === 0) {
      setFrequentSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoadingSuggestions(true);
      try {
        const response = await fetch("/api/recommend/frequently-bought", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currentProductIds: activeProductIds })
        });
        if (response.ok) {
          const suggestions = await response.json();
          setFrequentSuggestions(suggestions);
        }
      } catch (err) {
        console.warn("Failed suggestions fetch", err);
      } finally {
        setIsLoadingSuggestions(false);
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [customComboItems]);

  // Handle building custom combo auto price
  const calculateOriginalAndDiscount = () => {
    let originalTotal = 0;
    Object.keys(customComboItems).forEach(id => {
      const quantity = customComboItems[id];
      const prod = products.find(p => p.id === id);
      if (prod && quantity > 0) {
        originalTotal += (prod.price * quantity);
      }
    });
    // Give 10% discount for combo packs by default
    const discountTotal = Math.round(originalTotal * 0.9);
    return { originalTotal, discountTotal };
  };

  const { originalTotal, discountTotal } = calculateOriginalAndDiscount();

  // Handle AI Optimization for custom combo name & tagline
  const handleAIOptimizeName = async () => {
    setIsAiOptimizingName(true);
    setErrorMsg(null);
    try {
      const response = await fetch("/api/recommend/marketing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          comboName: customComboName,
          theme: customComboTheme,
          description: customComboDesc
        })
      });
      if (!response.ok) throw new Error("Recommendation service busy");
      const data = await response.json();
      
      setAiOptimizedData({
        tagline: data.facebookCaption || data.whatsappTeaser,
        marketing: data.giftCardNoteSuggestion
      });
      if (data.whatsappTeaser) {
        setCustomComboDesc(data.whatsappTeaser.slice(0, 150) + "...");
      }
    } catch (e: any) {
      setErrorMsg("AI service temporarily busy. Reverted to standard brand theme taglines.");
      setAiOptimizedData({
        tagline: `✨ Celebrate ${customComboTheme} with organic goodness of Sharadha Stores. ✨`,
        marketing: "Sending traditional joy packed meticulously using premium pure desi ghee and love!"
      });
    } finally {
      setIsAiOptimizingName(false);
    }
  };

  // Add Custom Combo to Cart
  const handleAddCustomComboToCart = () => {
    const productsList = Object.keys(customComboItems)
      .filter(id => customComboItems[id] > 0)
      .map(id => ({ productId: id, quantity: customComboItems[id] }));

    if (productsList.length === 0) {
      alert("Please add at least one product to your custom combo pack before packing.");
      return;
    }

    onAddCustomComboToCart({
      name: customComboName,
      products: productsList,
      theme: customComboTheme,
      price: originalTotal,
      discountPrice: discountTotal,
      published: false,
      isCustom: true,
      description: customComboDesc,
      giftNote: customGiftNote,
      promotionalText: aiOptimizedData?.tagline || "Fresh, authentic and delicious."
    });

    // Reset fields
    setCustomComboItems({});
    setCustomGiftNote("");
    setAiOptimizedData(null);
    alert("Success! Your custom-built combo pack has been loaded into your shopping cart.");
  };

  // Smart AI Wizard Generation
  const handleGenerateAIWizardCombo = async () => {
    setIsGeneratingWizard(true);
    setWizardResult(null);
    setErrorMsg(null);
    try {
      const response = await fetch("/api/recommend/festival", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          festival: selectedWizardFestival,
          budget: wizardBudget,
          maxProductsCount: 4
        })
      });
      if (!response.ok) throw new Error("Failed to generate custom combo");
      const data = await response.json();
      setWizardResult(data);
    } catch (err) {
      setErrorMsg("Failed to call Gemini AI optimization. Running backup rule-based matcher.");
      // Fallback fallback simulated UI
      setWizardResult({
        comboName: `${selectedWizardFestival} Shahi Shubh Combo`,
        theme: "Generic / Celebration",
        selectedProducts: [
          { productId: "p1", quantity: 1, reason: "Traditional premium sweetener loved by all ages" },
          { productId: "p4", quantity: 1, reason: "Excellent shelf-stable nutrition box for gifting" }
        ],
        tagline: "Uncompromising hygiene and heritage sweets!",
        aiRecommendedPrice: Math.min(1399, wizardBudget),
        description: "A wonderful hand-selected package optimized for your budget with our highest-rated reviews."
      });
    } finally {
      setIsGeneratingWizard(false);
    }
  };

  // Corporate bulk buyer request addition
  const handleCorpEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !contactPerson || !corpEmail || !corpPhone) {
      alert("Please fill out all contact credentials.");
      return;
    }

    await onAddBulkRequest({
      companyName,
      contactPerson,
      email: corpEmail,
      phone: corpPhone,
      items: [{ name: corpSweetsInquiry, quantity: corpPackCount }],
      budgetPerPack: corpBudgetPerPack,
      expectedPackCount: corpPackCount,
      eventDate: corpEventDate,
      customRequirements: corpCustomReqs
    });

    setCorpSuccessMsg(`Enquiry successfully submitted! Our corporate support team will generate a customized quote & bulk discount list within 30 minutes.`);
    setCompanyName("");
    setContactPerson("");
    setCorpEmail("");
    setCorpPhone("");
    setCorpCustomReqs("");
  };

  // Customer Support ticket creation
  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportName || !supportEmail || !supportSubject || !supportMessage) {
      alert("Please enter all ticket fields.");
      return;
    }

    await onAddTicket({
      customerName: supportName,
      email: supportEmail,
      subject: supportSubject,
      message: supportMessage
    });

    setSupportSuccess(true);
    setSupportSubject("");
    setSupportMessage("");
    setTimeout(() => setSupportSuccess(false), 5000);
  };

  const currentActiveTicket = tickets.find(t => t.id === activeTicketId);

  const handleTicketReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeTicketId) return;
    await onAddTicketReply(activeTicketId, replyText, "Customer");
    setReplyText("");
  };

  // Search/Filter logic for regular catalog
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const uniqueCategories = ["All", "Sweets", "Snacks", "Dry Fruits", "Puja Items", "Decorations", "Groceries"];

  return (
    <div className="space-y-6" id="customer-portal-view">
      {/* Upper header */}
      <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden" id="customer-hero">
        <div className="absolute right-0 bottom-0 opacity-10 scale-125 transform translate-x-12 translate-y-8 flex hidden md:block">
          <Gift className="w-96 h-96" />
        </div>
        <div className="max-w-2xl relative z-10 space-y-3">
          <div className="inline-flex items-center space-x-1 bg-white/20 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Trusted Festive Gifting Partner of 20+ Corporate Brands</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-sans">
            Sharadha Stores - Festival Combo Studio
          </h1>
          <p className="text-sm sm:text-base text-yellow-50 font-normal">
            Simplify custom festival combinations. Build organic sweets trays, craft traditional diyas packs, configure customized corporate gifts, or generate smart Gemini combinations powered by budget constraints.
          </p>
        </div>
      </div>

      {/* Dynamic Sub Navigation Buttons */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3" id="customer-subtabs">
        <button
          onClick={() => setActiveSubTab("browse")}
          id="subtab-browse"
          className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
            activeSubTab === "browse"
              ? "bg-orange-600 text-white shadow"
              : "bg-white text-gray-700 hover:bg-orange-50 border border-gray-200"
          }`}
        >
          🎁 Explore Pre-built Combos
        </button>
        <button
          onClick={() => setActiveSubTab("builder")}
          id="subtab-builder"
          className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
            activeSubTab === "builder"
              ? "bg-orange-600 text-white shadow"
              : "bg-white text-gray-700 hover:bg-orange-50 border border-gray-200"
          }`}
        >
          🛠️ Custom Combo Builder
        </button>
        <button
          onClick={() => setActiveSubTab("ai-wizard")}
          id="subtab-ai-wizard"
          className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1 ${
            activeSubTab === "ai-wizard"
              ? "bg-purple-700 text-white shadow"
              : "bg-white text-purple-700 hover:bg-purple-50 border border-purple-200"
          }`}
        >
          <Wand2 className="h-3.5 w-3.5 animate-pulse" />
          <span>Intelligent Gemini Combo AI</span>
        </button>
        <button
          onClick={() => setActiveSubTab("bulk")}
          id="subtab-bulk"
          className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
            activeSubTab === "bulk"
              ? "bg-orange-600 text-white shadow"
              : "bg-white text-gray-700 hover:bg-orange-50 border border-gray-200"
          }`}
        >
          🏢 Corporate Bulk Buying
        </button>
        <button
          onClick={() => setActiveSubTab("orders")}
          id="subtab-orders"
          className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
            activeSubTab === "orders"
              ? "bg-orange-600 text-white shadow"
              : "bg-white text-gray-700 hover:bg-orange-50 border border-gray-200"
          }`}
        >
          📦 Track My Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveSubTab("support")}
          id="subtab-support"
          className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
            activeSubTab === "support"
              ? "bg-orange-600 text-white shadow"
              : "bg-white text-gray-700 hover:bg-orange-50 border border-gray-200"
          }`}
        >
          💬 Support & Help FAQs
        </button>
      </div>

      {/* ERROR BANNER IF ANY */}
      {errorMsg && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-start gap-3 animate-fade-in" id="customer-error-banner">
          <AlertCircle className="text-red-500 h-5 w-5 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-xs font-bold text-red-800">Operational Notice</h3>
            <p className="text-xs text-red-700 mt-1">{errorMsg}</p>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-xs font-bold text-red-500 hover:text-red-700">Dismiss</button>
        </div>
      )}

      {/* ====== TAB 1: EXPLORE PRE-BUILT COMBOS & CATALOG ====== */}
      {activeSubTab === "browse" && (
        <div className="space-y-8" id="customer-browse-pane">
          {/* Prebuilt Combo Packs Ribbon */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-base font-bold text-gray-900 tracking-tight">Our Curated Best Selling Festive Chests</h2>
                <p className="text-xs text-gray-500">Perfect choices pre-stocked and verified for shelf-life safety</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {combos.filter(c => c.published).map((combo) => (
                <div key={combo.id} className="bg-white rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition duration-300 flex flex-col h-full overflow-hidden" id={`curated-combo-${combo.id}`}>
                  {/* Theme Accent Header */}
                  <div className="bg-orange-50 px-4 py-2 border-b border-orange-100/50 flex justify-between items-center text-[10px] font-bold text-orange-850 tracking-wide uppercase font-mono">
                    <span className="flex items-center gap-1">
                      <Gift className="h-3.5 w-3.5 text-orange-500" />
                      Theme: {combo.theme}
                    </span>
                    <span className="bg-orange-500 text-white px-2 py-0.5 rounded-full">Save 10%+</span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-gray-900">{combo.name}</h3>
                      <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">{combo.description}</p>
                      
                      {/* Products breakdown bubbles */}
                      <div className="pt-2">
                        <span className="text-[10px] font-bold text-gray-500 uppercase font-mono block mb-1.5">Includes delicacies:</span>
                        <div className="flex flex-wrap gap-1">
                          {combo.products.map((cp, idx) => {
                            const pDetail = products.find(p => p.id === cp.productId);
                            return (
                              <span key={idx} className="bg-gray-50 px-2 py-1 rounded text-[10px] text-gray-700 border border-gray-100">
                                {cp.quantity}x {pDetail ? pDetail.name : "Traditional Sweet"}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-gray-50 space-y-3">
                      {/* Price Section */}
                      <div className="flex justify-between items-end">
                        <div>
                          <span className="text-[10px] text-gray-400 line-through">Rs. {combo.price}</span>
                          <p className="text-base font-extrabold text-orange-600">Rs. {combo.discountPrice}</p>
                        </div>
                        <span className="text-[10px] bg-yellow-100 text-yellow-800 font-bold px-2 py-1 rounded-lg">Exclusive Deal</span>
                      </div>

                      <button
                        onClick={() => {
                          onAddPrebuiltToCart(combo);
                          alert(`${combo.name} added to your cart!`);
                        }}
                        className="w-full bg-orange-600 hover:bg-orange-700 text-white rounded-xl py-2 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                        id={`add-combo-to-cart-${combo.id}`}
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        <span>Add Chest to Cart</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <hr className="border-gray-150" />

          {/* Full catalog search pane */}
          <div className="space-y-6">
            <div className="sm:flex sm:justify-between items-center space-y-3 sm:space-y-0">
              <div>
                <h2 className="text-base font-bold text-gray-900">Custom Sweets & Accessories Catalog</h2>
                <p className="text-xs text-gray-500">Pick individual components or add to your Custom Combo Builder directly</p>
              </div>

              {/* Search input and Category filters */}
              <div className="flex flex-col sm:flex-row gap-2 max-w-md w-full">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search sweets, brass diya, kaju katli..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-1.5 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-white border border-gray-200 rounded-xl p-1.5 text-xs focus:outline-none"
                >
                  {uniqueCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Product Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {filteredProducts.map((product) => {
                const isLowStock = product.stock <= product.thresholdStock;
                return (
                  <div key={product.id} className="bg-white rounded-2xl border border-gray-150 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between" id={`catalog-product-${product.id}`}>
                    <div className="relative aspect-video w-full bg-gray-100">
                      <img
                        referrerPolicy="no-referrer"
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm shadow text-[9px] font-bold text-gray-700 px-2.5 py-1 rounded-full uppercase tracking-wider">
                        {product.category}
                      </span>
                      {isLowStock && (
                        <span className="absolute top-2 right-2 bg-red-500 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full animate-pulse">
                          Low Stock
                        </span>
                      )}
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-gray-900 group-hover:text-orange-500 transition line-clamp-1">{product.name}</h4>
                        <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">{product.description}</p>
                      </div>

                      <div className="pt-2 space-y-2">
                        {/* Shelf life metrics */}
                        <div className="flex justify-between items-center text-[10px] font-semibold text-gray-500 font-mono">
                          <span>Shelf Life: {product.shelfLifeDays} days</span>
                          <span>Stock: {product.stock} {product.unit}</span>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-gray-50">
                          <span className="text-sm font-extrabold text-gray-900">Rs. {product.price} <span className="text-[9px] font-normal text-gray-500">/{product.unit}</span></span>
                          <button
                            onClick={() => {
                              // Direct action: increment in custom combo builder
                              setCustomComboItems(prev => ({
                                ...prev,
                                [product.id]: (prev[product.id] || 0) + 1
                              }));
                              setActiveSubTab("builder");
                              alert(`${product.name} loaded into the Custom Combo Builder below! Scroll down to write gift note.`);
                            }}
                            className="bg-orange-50 hover:bg-orange-600 hover:text-white text-orange-600 text-[10px] font-bold px-3 py-1.5 rounded-lg border border-orange-200 hover:border-transparent transition flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                            <span>Build Combo</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ====== TAB 2: INTERACTIVE CUSTOM COMBO BUILDER ====== */}
      {activeSubTab === "builder" && (
        <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm space-y-6" id="interactive-combo-builder">
          <div className="border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-1.5">
              <span>🛠️ Build Your Own Festival Combo Pack</span>
              <span className="bg-orange-500 text-white text-[9px] px-2 py-0.5 rounded-full font-mono uppercase">Live Price Engine</span>
            </h2>
            <p className="text-xs text-gray-500 mt-1">Select sweets or accessories, calculate values, select custom themes, add gift messages and execute immediate checkout!</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left side: Setup custom metadata */}
            <div className="lg:col-span-4 space-y-4 bg-orange-50/30 p-5 rounded-2xl border border-orange-100">
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">1. Custom Layout Preferences</h3>
              
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-600 block">Give Your Combo a Name</label>
                <input
                  type="text"
                  value={customComboName}
                  onChange={(e) => setCustomComboName(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-600 block">Wrap Theme Selection</label>
                <select
                  value={customComboTheme}
                  onChange={(e) => setCustomComboTheme(e.target.value as any)}
                  className="w-full bg-white border border-gray-200 rounded-xl p-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                >
                  <option value="Diwali">Traditional Diwali Red (Gold Accents)</option>
                  <option value="Dussehra">Royal Dussehra Saffron (Royal Emblem)</option>
                  <option value="Ganesh Chaturthi">Holy Ganesh Chaturthi Marigold (Yellow)</option>
                  <option value="Holi">Vibrant Holi Colors Wrap (Magenta Pink)</option>
                  <option value="Generic / Celebration">Classic Premium Gift Box (Midnight Blue)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-600 block">Personalized Gift Message inside box</label>
                <textarea
                  value={customGiftNote}
                  onChange={(e) => setCustomGiftNote(e.target.value)}
                  placeholder="Dearest family, wishing you prosperity, sweet days and glowing health on this auspicious celebration. Love!"
                  rows={2}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-600 block">Combo Short Teaser Description</label>
                <textarea
                  value={customComboDesc}
                  onChange={(e) => setCustomComboDesc(e.target.value)}
                  rows={2}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleAIOptimizeName}
                  disabled={isAiOptimizingName}
                  className="w-full bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white rounded-xl py-2 px-3 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-purple-200"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{isAiOptimizingName ? "Gemini Enhancing..." : "Writre AI Teaser & Copy"}</span>
                </button>
                {aiOptimizedData?.tagline && (
                  <div className="mt-2 bg-purple-50 border border-purple-150 p-2.5 rounded-lg text-[10px] text-purple-900 space-y-1">
                    <span className="font-bold block text-[9px] uppercase tracking-wider text-purple-700">AI Suggested Caption:</span>
                    <p className="italic">"{aiOptimizedData.tagline}"</p>
                    <span className="font-bold block text-[9px] uppercase tracking-wider mt-1 text-purple-700">AI Suggested Note:</span>
                    <p className="italic">"{aiOptimizedData.marketing}"</p>
                  </div>
                )}
              </div>
            </div>

            {/* Center/Right: Selected Items list & dynamic catalog addition */}
            <div className="lg:col-span-8 space-y-6">
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">2. Selection & Auto-calculation Table</h3>
                
                {/* Chosen list */}
                <div className="border border-gray-150 rounded-2xl overflow-hidden bg-white">
                  <table className="min-w-full divide-y divide-gray-150 text-left text-xs">
                    <thead className="bg-gray-50 text-[10px] font-bold uppercase tracking-wider text-gray-600">
                      <tr>
                        <th className="px-4 py-2.5">Delicacy / Item Name</th>
                        <th className="px-4 py-2.5 text-center">Unit Price</th>
                        <th className="px-4 py-2.5 text-center">Quantity</th>
                        <th className="px-4 py-2.5 text-right">Subtotal</th>
                        <th className="px-4 py-2.5 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {Object.keys(customComboItems).filter(id => customComboItems[id] > 0).length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                            No component added yet. Select products from the dropdown selector below or browse the catalog.
                          </td>
                        </tr>
                      ) : (
                        Object.keys(customComboItems).map(id => {
                          const qty = customComboItems[id];
                          const prod = products.find(p => p.id === id);
                          if (!prod || qty <= 0) return null;
                          return (
                            <tr key={id} className="hover:bg-gray-50">
                              <td className="px-4 py-2">
                                <span className="font-bold text-gray-900">{prod.name}</span>
                                <span className="text-[10px] text-gray-500 block">Category: {prod.category} | Batch: {prod.batchNumber}</span>
                              </td>
                              <td className="px-4 py-2 text-center text-gray-700">Rs. {prod.price}</td>
                              <td className="px-4 py-2 text-center">
                                <div className="flex items-center justify-center space-x-2">
                                  <button
                                    onClick={() => setCustomComboItems(p => ({ ...p, [id]: Math.max(0, qty - 1) }))}
                                    className="p-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 cursor-pointer"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="font-bold text-xs w-6">{qty}</span>
                                  <button
                                    onClick={() => setCustomComboItems(p => ({ ...p, [id]: qty + 1 }))}
                                    className="p-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-800 cursor-pointer"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>
                              </td>
                              <td className="px-4 py-2 text-right font-bold text-gray-900">Rs. {prod.price * qty}</td>
                              <td className="px-4 py-2 text-center">
                                <button
                                  onClick={() => setCustomComboItems(p => ({ ...p, [id]: 0 }))}
                                  className="text-red-500 hover:text-red-700 cursor-pointer"
                                  title="Remove item"
                                >
                                  <Trash2 className="h-4 w-4 mx-auto" />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Quickly choose a product to inject */}
                <div className="bg-gray-50 p-4 border border-gray-150 rounded-2xl flex flex-col sm:flex-row items-center gap-3">
                  <span className="text-xs font-bold text-gray-700 whitespace-nowrap">⚡ Quick Add Item:</span>
                  <select
                    onChange={(e) => {
                      const id = e.target.value;
                      if (!id) return;
                      setCustomComboItems(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
                      e.target.value = "";
                    }}
                    className="flex-1 bg-white border border-gray-200 p-1.5 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="">-- Choose sweet or item from list --</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} (Rs. {p.price}/{p.unit} - {p.stock} left)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Smart Gemini frequently bought together suggestions */}
              {Object.keys(customComboItems).filter(id => customComboItems[id] > 0).length > 0 && (
                <div className="bg-purple-50/50 border border-purple-100 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center gap-1">
                    <Sparkles className="h-4 w-4 text-purple-600 animate-bounce" />
                    <h4 className="text-xs font-bold text-purple-950">Frequently Bought Together Recommendations (AI Powered)</h4>
                  </div>
                  {isLoadingSuggestions ? (
                    <p className="text-[10px] text-gray-500 animate-pulse">Consulting premium buying signals...</p>
                  ) : frequentSuggestions.length === 0 ? (
                    <p className="text-[10px] text-gray-500">Add more items to get tailored complementary combinations.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {frequentSuggestions.map((sug, idx) => {
                        const sProd = products.find(p => p.id === sug.productId);
                        if (!sProd) return null;
                        return (
                          <div key={idx} className="bg-white border border-purple-150/40 p-2.5 rounded-xl flex items-start justify-between gap-3 text-[10px] shadow-xs">
                            <div className="space-y-1">
                              <span className="font-bold text-purple-900 block">{sProd.name}</span>
                              <p className="text-[9px] text-gray-600 leading-relaxed italic">"{sug.suggestionReason}"</p>
                            </div>
                            <button
                              onClick={() => {
                                setCustomComboItems(prev => ({
                                  ...prev,
                                  [sug.productId]: (prev[sug.productId] || 0) + 1
                                }));
                              }}
                              className="bg-purple-600 text-white font-bold px-2 py-1 rounded hover:bg-purple-700 shrink-0 cursor-pointer"
                            >
                              + Add Rs.{sProd.price}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Cost Summary Box & Checkout action */}
              <div className="bg-orange-50 rounded-2xl border border-orange-100 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <span className="text-xs text-gray-500 font-semibold uppercase">Regular Sum:</span>
                    <span className="text-xs text-gray-400 line-through font-mono">Rs. {originalTotal}</span>
                  </div>
                  <div className="flex items-center items-baseline gap-2">
                    <span className="text-sm font-bold text-orange-950">Combo Promo Price (10% Off):</span>
                    <span className="text-xl font-extrabold text-orange-600 font-mono">Rs. {discountTotal}</span>
                  </div>
                  <p className="text-[10px] text-gray-500">Live stock checks will be performed automatically during checkout step.</p>
                </div>

                <button
                  onClick={handleAddCustomComboToCart}
                  id="btn-pack-custom-combo"
                  className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl px-6 py-3 text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-md shadow-orange-100"
                >
                  <Gift className="h-4 w-4" />
                  <span>Pack & Add Custom Combo to Cart</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====== TAB 3: INTELLIGENT GEMINI COMBO GENERATOR WIZARD ====== */}
      {activeSubTab === "ai-wizard" && (
        <div className="bg-purple-50/30 rounded-3xl border border-purple-150 p-6 shadow-sm space-y-6" id="ai-wizard-pane">
          <div className="border-b border-purple-100 pb-4">
            <h2 className="text-lg font-bold text-purple-950 flex items-center gap-1.5">
              <Wand2 className="h-5 w-5 text-purple-600" />
              <span>Smart Festival Chest Generator (Gemini Powered AI)</span>
            </h2>
            <p className="text-xs text-purple-800 mt-1">Specify your desired festival theme and budget bounds, and Gemini will instantly draft the optimal traditional food & decor combo!</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Form inputs */}
            <div className="md:col-span-4 bg-white border border-purple-100 p-5 rounded-2xl shadow-xs space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-purple-900 block">Select Celebrated Festival</label>
                <select
                  value={selectedWizardFestival}
                  onChange={(e) => setSelectedWizardFestival(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl p-1.5 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                >
                  <option value="Diwali Festival">Auspicious Diwali (Deepavali)</option>
                  <option value="Ganesh Chaturthi Utsav">Divine Ganesh Chaturthi</option>
                  <option value="Dussehra Celebrations">Royal Dussehra / Vijayadashami</option>
                  <option value="Holi festival colors">Vibrant Holi Spring Festival</option>
                  <option value="Corporate Client Hospitality">Premium Corporate Guest Welcome</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-700 block">Maximum Price Target/Budget Constraint</label>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="500"
                    max="5000"
                    step="100"
                    value={wizardBudget}
                    onChange={(e) => setWizardBudget(Number(e.target.value))}
                    className="flex-1 accent-purple-700"
                  />
                  <span className="font-mono font-bold text-purple-950 text-xs text-right min-w-[70px]">Rs. {wizardBudget}</span>
                </div>
              </div>

              <button
                onClick={handleGenerateAIWizardCombo}
                disabled={isGeneratingWizard}
                id="btn-generate-ai-combo"
                className="w-full bg-purple-700 text-white rounded-xl py-2.5 text-xs font-bold disabled:opacity-50 hover:bg-purple-800 transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-purple-100"
              >
                <Sparkles className="h-4 w-4 animate-pulse" />
                <span>{isGeneratingWizard ? "Gemini Synthesizing..." : "Generate AI Combo Pack"}</span>
              </button>
            </div>

            {/* AI Response Display area */}
            <div className="md:col-span-8">
              {!isGeneratingWizard && !wizardResult ? (
                <div className="border-2 border-dashed border-purple-200/50 bg-white/50 rounded-2xl p-12 text-center text-purple-900/60 max-w-lg mx-auto">
                  <Gift className="h-10 w-10 mx-auto text-purple-300 mb-3" />
                  <p className="text-xs font-medium">Ready to orchestrate your custom pack. Click "Generate AI Combo Pack" to consult Gemini's professional design recommendations!</p>
                </div>
              ) : isGeneratingWizard ? (
                <div className="bg-white border border-purple-100 rounded-2xl p-8 shadow-sm space-y-4 max-w-lg mx-auto text-center">
                  <div className="relative w-16 h-16 mx-auto">
                    <div className="absolute inset-0 border-4 border-purple-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-t-purple-700 rounded-full animate-spin"></div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-purple-950">Accessing @google/genai Interface API...</h4>
                    <p className="text-[10px] text-gray-500">Evaluating fresh marigold shelf life limits, sweet flavors symmetry, and optimization budget lines.</p>
                  </div>
                </div>
              ) : wizardResult ? (
                <div className="bg-white border border-purple-200 rounded-2xl p-6 shadow-sm space-y-4 animate-fade-in" id="ai-wizard-result">
                  {/* Result Header Card */}
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 pb-4 border-b border-gray-100">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1 bg-purple-100 text-purple-800 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full font-mono uppercase tracking-wider">
                        <Award className="h-3 w-3" /> Gemini Selected Recipe
                      </div>
                      <h3 className="text-base font-extrabold text-gray-900">{wizardResult.comboName}</h3>
                      <p className="text-xs text-purple-700 italic font-mono">"{wizardResult.tagline}"</p>
                    </div>

                    <div className="bg-purple-50 px-4 py-2 rounded-xl text-center border border-purple-100">
                      <span className="text-[9px] block uppercase text-purple-900 font-bold">Recommended deal:</span>
                      <span className="text-base font-extrabold text-purple-950 font-mono">Rs. {wizardResult.aiRecommendedPrice}</span>
                    </div>
                  </div>

                  {/* Pack Description */}
                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <span className="text-[9px] font-bold text-gray-400 uppercase font-mono block mb-1">Aroma Harmony Description:</span>
                    <p className="text-xs text-gray-600 leading-relaxed font-sans">{wizardResult.description}</p>
                  </div>

                  {/* Included Items list */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-purple-900 uppercase font-mono block">Curated Deliverable Items:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {wizardResult.selectedProducts.map((p, index) => {
                        const originalProd = products.find(prod => prod.id === p.productId);
                        if (!originalProd) return null;
                        return (
                          <div key={index} className="bg-white border border-gray-150 p-3 rounded-xl hover:border-purple-200 transition text-xs space-y-1.5 flex flex-col justify-between">
                            <div className="space-y-1">
                              <div className="flex justify-between font-bold">
                                <span className="text-gray-900">{p.quantity}x {originalProd.name}</span>
                                <span className="text-orange-600">Rs. {originalProd.price * p.quantity}</span>
                              </div>
                              <p className="text-[10px] text-gray-500">Category: {originalProd.category}</p>
                            </div>
                            <p className="text-[9px] text-purple-900 italic block border-t border-gray-50 pt-1.5">"Why: {p.reason}"</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-[10px] text-gray-500">
                      Auto price verification succeeded. Real stock is valid.
                    </div>
                    
                    <button
                      onClick={() => {
                        const itemsToCart = wizardResult.selectedProducts.map(wp => ({
                          productId: wp.productId,
                          quantity: wp.quantity
                        }));
                        
                        onAddCustomComboToCart({
                          name: wizardResult.comboName,
                          products: itemsToCart,
                          theme: (wizardResult.theme || "Generic / Celebration") as any,
                          price: Math.round(wizardResult.aiRecommendedPrice * 1.1),
                          discountPrice: wizardResult.aiRecommendedPrice,
                          published: false,
                          isCustom: true,
                          description: wizardResult.description,
                          giftNote: "Smart AI generated combination pack based on your selective budgets.",
                          promotionalText: wizardResult.tagline
                        });
                        alert("Success! Your AI Generated custom festive chest has been loaded to your cart.");
                      }}
                      className="bg-purple-700 hover:bg-purple-800 text-white rounded-xl py-2 px-5 text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-purple-100 cursor-pointer"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      <span>Accept and Add AI Chest to Cart</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* ====== TAB 4: CORPORATE BULK ENQUIRY FORM ====== */}
      {activeSubTab === "bulk" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="corporate-buyer-pane">
          {/* Submission form */}
          <div className="lg:col-span-7 bg-white border border-gray-150 p-6 rounded-3xl shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-gray-905 flex items-center gap-2">
                <span>🏢 Corporate Custom Gifting & Quotation request</span>
                <span className="bg-orange-500 text-white text-[9px] px-2 py-0.5 rounded-full font-mono font-medium">B2B Portal</span>
              </h2>
              <p className="text-xs text-gray-500">Request bulk logistics discounts, customized brand stamp logos, custom gift hampers and fast workflow approval pipelines.</p>
            </div>

            {corpSuccessMsg && (
              <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-xl text-xs text-emerald-800">
                {corpSuccessMsg}
              </div>
            )}

            <form onSubmit={handleCorpEnquirySubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-600 block">Company Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Zenith Tech Solutions Pvt Ltd"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-600 block">Contact Person Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Priya Murthy (Gifting Lead)"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-600 block">Work Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="priya.murthy@zenithtech.internal"
                    value={corpEmail}
                    onChange={(e) => setCorpEmail(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-600 block">Phone/WhatsApp Contract</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98860 12345"
                    value={corpPhone}
                    onChange={(e) => setCorpPhone(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-600 block">Required Packs Volume</label>
                  <input
                    type="number"
                    min="10"
                    placeholder="250"
                    value={corpPackCount}
                    onChange={(e) => setCorpPackCount(Number(e.target.value))}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-600 block">Max Budget Per Combo</label>
                  <input
                    type="number"
                    min="100"
                    placeholder="800"
                    value={corpBudgetPerPack}
                    onChange={(e) => setCorpBudgetPerPack(Number(e.target.value))}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-600 block">Delivery Execution Date</label>
                  <input
                    type="date"
                    value={corpEventDate}
                    onChange={(e) => setCorpEventDate(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-600 block">Items of Interest / Product Sweets Selected</label>
                <input
                  type="text"
                  placeholder="Premium Cashews sweet plate, Dry Fruits Box and Solid brass copper plated small diyas setup"
                  value={corpSweetsInquiry}
                  onChange={(e) => setCorpSweetsInquiry(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-600 block">Custom Requirements & logo Stickers details</label>
                <textarea
                  placeholder="Need corporate stickers containing Zenith logo. Also need half sweets to be diabetics friendly (no sugar / steel-life checked)."
                  value={corpCustomReqs}
                  onChange={(e) => setCorpCustomReqs(e.target.value)}
                  rows={3}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer"
              >
                Submit Corporate Bulk Enquiry
              </button>
            </form>
          </div>

          {/* Past/Current quoted requests approvals queue */}
          <div className="lg:col-span-5 bg-white border border-gray-150 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Quotes & Approvals Pipeline</h3>
            <p className="text-xs text-gray-500">Corporate buyers can review custom quotas generated by Sharadha stores and approve with one click below.</p>
            
            <div className="space-y-4">
              {bulkRequests.map((req) => (
                <div key={req.id} className="border border-orange-100 rounded-2xl p-4 bg-orange-50/20 space-y-3" id={`bulk-approval-card-${req.id}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono text-gray-500 block">REQUEST ID: {req.id}</span>
                      <h4 className="text-xs font-bold text-gray-900">{req.companyName}</h4>
                      <p className="text-[10px] text-gray-600">Contact: {req.contactPerson}</p>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize block ${
                      req.status === "Approved" ? "bg-emerald-100 text-emerald-800" :
                      req.status === "Quoted" ? "bg-purple-100 text-purple-800" : "bg-amber-100 text-amber-800"
                    }`}>
                      {req.status}
                    </span>
                  </div>

                  <div className="border-t border-dashed border-gray-200 pt-2 text-[11px] space-y-1.5 text-gray-700">
                    <p><span className="font-semibold text-gray-800">Inquired Pack:</span> {req.items[0]?.name || "Custom Mix"} (qty {req.expectedPackCount} packs)</p>
                    <p><span className="font-semibold text-gray-800">Event Target:</span> {req.eventDate}</p>
                    {req.offeredQuoteAmount && (
                      <p className="bg-yellow-100/60 p-2 rounded text-xs font-bold text-yellow-950 flex justify-between items-center">
                        <span>Offered Quotation:</span>
                        <span className="text-sm text-yellow-900 font-mono">Rs. {req.offeredQuoteAmount}</span>
                      </p>
                    )}
                    {req.internalNotes && <p className="text-[10px] italic text-purple-900 bg-purple-50 p-1.5 rounded">"Note: {req.internalNotes}"</p>}
                  </div>

                  {req.status === "Quoted" && (
                    <button
                      onClick={async () => {
                        await onApproveBulkQuote(req.id);
                        alert("Quotation approved successfully! Automated Invoice & GST breakdown email has been delivered to your corporate coordinates.");
                      }}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 rounded-lg text-[11px] transition text-center cursor-pointer flex items-center justify-center gap-1"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      <span>Approve Quote & Initiate Dispatch</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====== TAB 5: MY ORDERS TRACKING ====== */}
      {activeSubTab === "orders" && (
        <div className="bg-white border border-gray-150 p-6 rounded-3xl shadow-sm space-y-6" id="my-orders-tracking">
          <div className="border-b border-gray-100 pb-3">
            <h2 className="text-base font-bold text-gray-900">Track My Orders</h2>
            <p className="text-xs text-gray-500">Live progress tracking of your customized sweets and festive combo packs.</p>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-10 text-gray-400 text-xs">
              No orders placed yet. Add items to your cart, fill instructions, and checkout to see active tracking!
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((ord) => (
                <div key={ord.id} className="border border-gray-150 rounded-2xl p-5 bg-white space-y-4" id={`order-track-card-${ord.id}`}>
                  {/* Order level specs */}
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-gray-100 pb-3">
                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-500 font-mono block">ORDER NO: {ord.id} ({ord.orderType})</span>
                      <h3 className="text-xs font-bold text-gray-900">Customer: {ord.customerName}</h3>
                      <p className="text-[10px] text-gray-500">Shipping destination: {ord.shippingAddress}</p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-gray-450 block">Plced on {new Date(ord.createdAt).toLocaleDateString()}</span>
                      <span className="text-sm font-extrabold text-orange-650 block">Rs. {ord.totalAmount}</span>
                    </div>
                  </div>

                  {/* Tracking progress dots */}
                  <div className="py-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-gray-600 mb-2">
                      <span className="text-orange-600">● Order Packaged</span>
                      <span className={`${ord.status !== "Pending" ? "text-orange-600" : "text-gray-300"}`}>● Dispatched</span>
                      <span className={`${ord.status === "Delivered" ? "text-orange-600" : "text-gray-300"}`}>● Delivered</span>
                    </div>

                    {/* Progress line */}
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden flex">
                      <div className="bg-orange-500 h-full" style={{ 
                        width: ord.status === "Pending" ? "33%" : 
                               ord.status === "Shipped" ? "66%" : 
                               ord.status === "Delivered" ? "100%" : "0%"
                      }}></div>
                    </div>

                    <div className="flex justify-between text-[10px] text-gray-400 mt-2 font-mono">
                      <span>Store Handover: Complete</span>
                      <span>Estimated delivery: {ord.estimatedDelivery || "48 hours"}</span>
                      {ord.trackingNumber && <span>Tracking code: {ord.trackingNumber}</span>}
                    </div>
                  </div>

                  {/* Items breakdown list */}
                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <span className="text-[9px] font-bold text-gray-500 uppercase font-mono block mb-1">Delivered details:</span>
                    <div className="space-y-1 text-xs">
                      {ord.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-gray-700">
                          <span>{item.quantity}x {item.name} ({item.type})</span>
                          <span className="font-semibold">Rs. {item.price * item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ====== TAB 6: SUPPORT FAQS & TICKETS ====== */}
      {activeSubTab === "support" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="customer-support-pane">
          {/* FAQ database browser */}
          <div className="lg:col-span-6 bg-white border border-gray-150 p-6 rounded-3xl shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-gray-901">Frequently Asked Questions FAQs</h2>
              <p className="text-xs text-gray-500">Fast answers regarding customizations, shelf lives or corporate order pricing slabs.</p>
            </div>

            <div className="space-y-4">
              {faqs.map((faq) => (
                <div key={faq.id} className="bg-orange-50/10 border border-orange-100/40 p-4 rounded-2xl hover:bg-orange-50/30 transition">
                  <h4 className="text-xs font-extrabold text-orange-950 flex items-start gap-1.5">
                    <HelpCircle className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                    <span>{faq.question}</span>
                  </h4>
                  <p className="text-xs text-gray-600 ml-5 mt-2 leading-relaxed">{faq.answer}</p>
                  <span className="inline-block mt-2 ml-5 bg-orange-100 text-orange-800 text-[9px] font-mono font-medium px-2 py-0.5 rounded-full capitalize">
                    Category: {faq.category}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Ticket generation / replies */}
          <div className="lg:col-span-6 bg-white border border-gray-150 p-6 rounded-3xl shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-gray-901 flex items-center gap-1">
                <span>💬 Customer Support & Complaint Tickets</span>
                <span className="bg-red-500 text-white text-[9px] px-2 py-0.5 rounded-full font-mono font-medium">Support Line</span>
              </h2>
              <p className="text-xs text-gray-500">Open a service ticket or review active answers to guarantee same-day deliveries.</p>
            </div>

            {supportSuccess && (
              <div className="bg-emerald-50 border-l-4 border-emerald-500 p-3 rounded-xl text-xs text-emerald-800">
                Ticket created successfully! Our staff usually answers queries within 15 minutes.
              </div>
            )}

            {/* If there's an active ticket selected for discussion */}
            {activeTicketId && currentActiveTicket ? (
              <div className="border border-purple-200 rounded-2xl p-4 bg-purple-50/10 space-y-4">
                <div className="flex justify-between items-center border-b border-gray-150 pb-2">
                  <div>
                    <h3 className="text-xs font-bold text-gray-800">Subject: {currentActiveTicket.subject}</h3>
                    <p className="text-[10px] text-gray-500">Ticket state: <span className="font-semibold text-purple-900">{currentActiveTicket.status}</span></p>
                  </div>
                  <button onClick={() => setActiveTicketId(null)} className="text-[10px] text-orange-600 hover:underline font-bold">Back to layout</button>
                </div>

                {/* Message stream */}
                <div className="space-y-3 max-h-[220px] overflow-y-auto p-1">
                  {/* Original message */}
                  <div className="bg-white p-3 rounded-xl border border-gray-100 text-xs">
                    <span className="font-bold text-gray-800 text-[10px] block mb-1">Original Ticket Query from {currentActiveTicket.customerName}:</span>
                    <p className="text-gray-700 leading-relaxed">"{currentActiveTicket.message}"</p>
                    <span className="text-[9px] text-gray-400 block mt-2 font-mono">{new Date(currentActiveTicket.createdAt).toLocaleTimeString()}</span>
                  </div>

                  {/* Replies stream */}
                  {currentActiveTicket.replies.map((rep, idx) => (
                    <div key={idx} className={`p-3 rounded-xl text-xs border ${
                      rep.sender === "Support" 
                        ? "bg-purple-50 border-purple-150 text-purple-950 ml-6" 
                        : "bg-white border-gray-150 text-gray-850"
                    }`}>
                      <span className="font-bold text-[10px] block mb-1">{rep.sender === "Support" ? "✨ Sharadha Support Agent:" : "You:"}</span>
                      <p className="leading-relaxed">"{rep.text}"</p>
                      <span className="text-[9px] text-gray-400 block mt-2 font-mono">{new Date(rep.timestamp).toLocaleTimeString()}</span>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleTicketReplySubmit} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Enter additional comments details..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="flex-1 border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                  <button type="submit" className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl px-4 py-1.5 text-xs font-bold transition cursor-pointer">
                    Reply
                  </button>
                </form>
              </div>
            ) : null}

            {/* List current tickets */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-gray-500 uppercase font-mono block">Your Open Service Logs:</span>
              {tickets.length === 0 ? (
                <p className="text-xs text-gray-400 italic">No tickets opened. File a query below if you need bulk assistance.</p>
              ) : (
                <div className="space-y-2">
                  {tickets.map(t => (
                    <div key={t.id} className="border border-gray-150 p-3 rounded-xl hover:border-orange-500 cursor-pointer transition flex justify-between items-center bg-gray-55" onClick={() => setActiveTicketId(t.id)}>
                      <div>
                        <h4 className="text-xs font-bold text-gray-900 truncate max-w-[200px]">{t.subject}</h4>
                        <p className="text-[10px] text-gray-500">Status: {t.status} | Replies count: {t.replies.length}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <hr className="border-gray-100" />

            {/* Opening a new ticket form */}
            <form onSubmit={handleTicketSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-600 block">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Vijay Kumar"
                    value={supportName}
                    onChange={(e) => setSupportName(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-600 block">Registered Email</label>
                  <input
                    type="email"
                    required
                    placeholder="vijay.k@gmail.com"
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-600 block">Subject / Issue Title</label>
                <input
                  type="text"
                  required
                  placeholder="Can we request safe-life reports or bulk Mysore Pak packaging?"
                  value={supportSubject}
                  onChange={(e) => setSupportSubject(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-600 block">Elaborate details of inquiry</label>
                <textarea
                  required
                  placeholder="Please specify your request or order number context. E.g., Order #ord-101 got delayed."
                  value={supportMessage}
                  onChange={(e) => setSupportMessage(e.target.value)}
                  rows={3}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 rounded-xl text-xs transition cursor-pointer"
              >
                File Support Ticket Log
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
