import React, { useState } from "react";
import { Order } from "../types";
import { 
  Truck, CheckCircle, Clock, Undo2, MapPin, Navigation, 
  Send, ShieldAlert, Sparkles, AlertCircle 
} from "lucide-react";

interface DispatchTeamProps {
  orders: Order[];
  onUpdateOrderStatus: (id: string, updates: Partial<Order>) => Promise<any>;
}

export default function DispatchTeam({
  orders,
  onUpdateOrderStatus
}: DispatchTeamProps) {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [trackingNo, setTrackingNo] = useState("");
  const [estDelivery, setEstDelivery] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const activeOrder = orders.find(o => o.id === selectedOrderId);

  // Trigger ship status
  const handleShipOrder = async (id: string) => {
    setIsUpdating(true);
    const trackingCode = "TRK-" + Math.floor(10000 + Math.random() * 90000);
    const delDate = new Date(Date.now() + 48 * 3600 * 1000).toISOString().split("T")[0]; // +2 days
    
    await onUpdateOrderStatus(id, {
      status: "Shipped",
      trackingNumber: trackingCode,
      estimatedDelivery: delDate
    });
    alert(`Order has been marked as shipped! Assigned logistics code: ${trackingCode}. Estimated Delivery set to: ${delDate}`);
    setIsUpdating(false);
  };

  // Trigger Delivered status
  const handleDeliverOrder = async (id: string) => {
    setIsUpdating(true);
    await onUpdateOrderStatus(id, {
      status: "Delivered"
    });
    alert(`Order has been successfully marked as delivered! Customer notified via simulated coordinates.`);
    setIsUpdating(false);
  };

  // Trigger Return status
  const handleReturnOrder = async (id: string) => {
    setIsUpdating(true);
    await onUpdateOrderStatus(id, {
      status: "Returned"
    });
    alert(`Order marked as returned. Stocks inventory will be processed automatically.`);
    setIsUpdating(false);
  };

  return (
    <div className="space-y-6" id="dispatch-team-pane">
      <div className="bg-white border border-gray-150 p-5 rounded-3xl shadow-sm space-y-2">
        <h2 className="text-base font-extrabold text-gray-900 tracking-tight flex items-center gap-1.5">
          <Truck className="h-5 w-5 text-indigo-600 animate-pulse" />
          <span>Dispatch & Delivery Status Control Console</span>
        </h2>
        <p className="text-xs text-gray-500">Track and update logistics, assign customized tracking numbers, set delivery targets, or trigger return procedures.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Orders Queue */}
        <div className="lg:col-span-8 bg-white border border-gray-150 p-5 rounded-3xl shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Logistics Dispatch Queue ({orders.length} orders)</h3>
          
          <div className="space-y-4">
            {orders.map((ord) => {
              const statusColors = {
                Pending: "bg-amber-100 text-amber-800 border-amber-200",
                Shipped: "bg-indigo-100 text-indigo-800 border-indigo-200",
                Delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
                Returned: "bg-rose-100 text-rose-800 border-rose-200"
              };

              return (
                <div key={ord.id} className="border border-gray-150 rounded-2xl p-4 hover:border-indigo-400 transition bg-white space-y-3" id={`dispatch-order-card-${ord.id}`}>
                  <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-3">
                    <div>
                      <span className="text-[9px] font-mono text-gray-400 block">ORDER ID: {ord.id} ({ord.orderType})</span>
                      <h4 className="text-xs font-bold text-gray-900">Buyer: {ord.customerName}</h4>
                      <p className="text-[10px] text-gray-500 font-medium">To: {ord.shippingAddress}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusColors[ord.status]}`}>
                        ● {ord.status}
                      </span>
                      <span className="text-xs font-mono font-bold text-indigo-900 bg-indigo-50 px-2 py-1 rounded">Rs. {ord.totalAmount}</span>
                    </div>
                  </div>

                  {/* Items list */}
                  <div className="bg-gray-50 p-2.5 rounded-lg text-xs space-y-1 border border-gray-100">
                    {ord.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between items-center text-gray-600">
                        <span>{it.quantity}x {it.name} ({it.type})</span>
                        <span className="font-semibold text-gray-900">Rs. {it.price * it.quantity}</span>
                      </div>
                    ))}
                  </div>

                  {/* Control actions */}
                  <div className="pt-2 flex flex-wrap gap-2 justify-end border-t border-gray-50">
                    {ord.status === "Pending" && (
                      <button
                        onClick={() => handleShipOrder(ord.id)}
                        disabled={isUpdating}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition flex items-center gap-1 cursor-pointer"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        <span>Ship Order (Assign Logistics)</span>
                      </button>
                    )}

                    {ord.status === "Shipped" && (
                      <button
                        onClick={() => handleDeliverOrder(ord.id)}
                        disabled={isUpdating}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle className="h-3.5 w-3.5" />
                        <span>Mark Delivered</span>
                      </button>
                    )}

                    {ord.status !== "Returned" && ord.status !== "Pending" && (
                      <button
                        onClick={() => handleReturnOrder(ord.id)}
                        disabled={isUpdating}
                        className="bg-rose-50 text-rose-700 border border-rose-250 hover:bg-rose-100 font-bold px-3 py-1.5 rounded-lg text-xs transition flex items-center gap-1 cursor-pointer"
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                        <span>Process Return</span>
                      </button>
                    )}

                    {ord.trackingNumber && (
                      <div className="text-[10px] text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded w-full flex justify-between items-center mt-1">
                        <span>LOGISTICS NO: {ord.trackingNumber}</span>
                        <span>TARGET DELIVERY: {ord.estimatedDelivery}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Info pane: Map/Delivery guidelines */}
        <div className="lg:col-span-4 bg-white border border-gray-150 p-5 rounded-3xl shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider font-mono">Store Delivery Rules</h3>
          
          <div className="text-xs text-gray-600 space-y-3 leading-relaxed">
            <p>Our traditional sweets are freshly made without chemical preservatives. Keep the following delivery safety measures in mind:</p>
            
            <ul className="list-disc pl-4 space-y-1.5 text-[11px] text-gray-500">
              <li>Check kaju katli box shelf life (approx 15 days) before sorting.</li>
              <li>Always prioritize morning deliveries for perishable garlands.</li>
              <li>Ensure corporate gift note customized labels are firmly printed.</li>
              <li>For returned items, inspect food boxes thoroughly before re-stocking or disposing.</li>
            </ul>

            <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100 border-dashed flex gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600 mt-0.5 shrink-0" />
              <p className="text-[10px] text-indigo-900 leading-normal">
                Updating an order status will automatically simulate sending a WhatsApp SMS and email notification alert directly to the logged customer records.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
