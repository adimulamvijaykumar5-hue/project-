import { NotificationLog } from "../types";
import { Mail, MessageSquare, X, Clock, RefreshCw } from "lucide-react";

interface NotificationsSimulatorProps {
  logs: NotificationLog[];
  onClose: () => void;
  onClearLogs?: () => void;
}

export default function NotificationsSimulator({
  logs,
  onClose,
  onClearLogs
}: NotificationsSimulatorProps) {
  return (
    <div className="bg-white border-l border-gray-200 w-full md:w-[420px] h-full flex flex-col justify-between shadow-2xl relative z-40" id="comms-simulator-drawer">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
        <div>
          <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-widest font-mono flex items-center gap-1.5">
            <RefreshCw className="h-4 w-4 text-orange-500 animate-spin-slow" />
            <span>Communications Simulator Log</span>
          </h3>
          <p className="text-[10px] text-gray-500 font-sans">Simulates actual Email & WhatsApp triggers.</p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main logs list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {logs.length === 0 ? (
          <div className="text-center py-20 text-gray-450 text-xs">
            No notification logs generated yet. Perform store checkouts or logistics updates to trigger automatic alerts!
          </div>
        ) : (
          logs.map((log) => {
            const isWhatsApp = log.type === "WhatsApp";
            return (
              <div 
                key={log.id} 
                className={`border p-3.5 rounded-2xl space-y-2 text-xs transition duration-200 hover:shadow-sm ${
                  isWhatsApp 
                    ? "border-emerald-100 bg-emerald-50/15" 
                    : "border-sky-100 bg-sky-50/15"
                }`}
                id={`notification-log-card-${log.id}`}
              >
                {/* Meta header */}
                <div className="flex justify-between items-center text-[10px] pb-1 border-b border-gray-100">
                  <span className={`font-bold uppercase tracking-wider flex items-center gap-1 ${
                    isWhatsApp ? "text-emerald-800" : "text-sky-800"
                  }`}>
                    {isWhatsApp ? (
                      <MessageSquare className="h-3 w-3 text-emerald-600" />
                    ) : (
                      <Mail className="h-3 w-3 text-sky-600" />
                    )}
                    {log.type} Triggered
                  </span>

                  <span className="text-gray-400 font-mono text-[9px] flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(log.sentAt).toLocaleTimeString()}
                  </span>
                </div>

                {/* Recipient */}
                <div className="text-[10.5px] font-sans font-semibold text-gray-700">
                  <span>To: </span>
                  <span className="text-gray-900 underline">{log.recipient}</span>
                </div>

                {/* Content */}
                <div className="space-y-1">
                  <h4 className={`font-extrabold text-[11px] ${
                    isWhatsApp ? "text-emerald-950" : "text-sky-950"
                  }`}>
                    {log.title}
                  </h4>
                  <p className="text-gray-650 leading-relaxed italic text-[11px] bg-white p-2 rounded-xl border border-gray-100">
                    "{log.body}"
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Control Footer */}
      <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
        <span className="text-[10px] text-gray-400 font-mono">Total Triggers: {logs.length} logged</span>
        {logs.length > 0 && onClearLogs && (
          <button
            onClick={onClearLogs}
            className="text-[10px] font-bold text-red-500 hover:text-red-700 hover:underline cursor-pointer"
          >
            Clear logs history
          </button>
        )}
      </div>
    </div>
  );
}
