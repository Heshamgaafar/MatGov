import React, { useState, useEffect } from "react";
import { collection, query, onSnapshot, orderBy, where } from "firebase/firestore";
import { db } from "../firebase";
import { MaterialRequest, UserProfile } from "../types";
import { 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  ArrowRight,
  User,
  Calendar,
  Inbox
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "../lib/utils";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

interface RequestInboxProps {
  user: UserProfile;
}

export default function RequestInbox({ user }: RequestInboxProps) {
  const { t, isRTL } = useLanguage();
  const [requests, setRequests] = useState<MaterialRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<MaterialRequest | null>(null);

  useEffect(() => {
    // Management sees everything, others see what's relevant to their role/factory
    let q = query(collection(db, "requests"), orderBy("createdAt", "desc"));
    
    if (user.role === "Requestor") {
      q = query(collection(db, "requests"), where("requesterId", "==", user.id), orderBy("createdAt", "desc"));
    } else if (user.role === "Technical") {
      q = query(collection(db, "requests"), where("status", "==", "Technical Review"), orderBy("createdAt", "desc"));
    } else if (user.role === "Finance") {
      q = query(collection(db, "requests"), where("status", "==", "Financial Review"), orderBy("createdAt", "desc"));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRequests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MaterialRequest)));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleAction = async (action: "Approve" | "Reject") => {
    if (!selectedRequest) return;
    
    const { nextStatus } = await api.getNextStep({
      currentStatus: selectedRequest.status,
      cost: selectedRequest.cost,
      categoryId: selectedRequest.materialData.categoryId || ""
    });

    const finalStatus = action === "Reject" ? "Rejected" : nextStatus;
    
    await api.updateRequest(selectedRequest.id, {
      status: finalStatus as any,
      history: [
        ...selectedRequest.history,
        {
          step: selectedRequest.status,
          user: user.name,
          action: action === "Approve" ? "Approved" : "Rejected",
          timestamp: new Date().toISOString(),
          comment: "Processed via Inbox"
        }
      ]
    });
    
    setSelectedRequest(null);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Approved": return <CheckCircle2 className="text-green-500" size={16} />;
      case "Rejected": return <XCircle className="text-red-500" size={16} />;
      case "Draft": return <Clock className="text-gray-400" size={16} />;
      default: return <AlertCircle className="text-orange-500" size={16} />;
    }
  };

  return (
    <div className={cn("grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-500", isRTL && "lg:flex lg:flex-row-reverse")}>
      {/* List Section */}
      <div className="lg:col-span-2 space-y-4 flex-1">
        {loading ? (
          <div className="p-12 flex justify-center"><Clock className="animate-spin opacity-20" size={48} /></div>
        ) : requests.length === 0 ? (
          <div className="bg-white p-12 border border-[#141414]/10 rounded text-center opacity-50">
            <Inbox size={48} className="mx-auto mb-4" />
            <p className="font-serif italic">{t("noRequests")}</p>
          </div>
        ) : (
          requests.map((req) => (
            <div 
              key={req.id}
              onClick={() => setSelectedRequest(req)}
              className={cn(
                "bg-white p-6 border rounded shadow-sm cursor-pointer transition-all hover:border-[#141414]",
                selectedRequest?.id === req.id ? "border-[#141414] ring-1 ring-[#141414]" : "border-[#141414]/10"
              )}
            >
              <div className={cn("flex justify-between items-start mb-4", isRTL && "flex-row-reverse")}>
                <div className={cn("space-y-1", isRTL && "text-right")}>
                  <div className={cn("flex items-center gap-2", isRTL && "flex-row-reverse")}>
                    <span className="font-mono text-[10px] bg-[#141414] text-white px-2 py-0.5 rounded">
                      {req.type}
                    </span>
                    <span className="font-serif italic text-lg">{req.materialData.name}</span>
                  </div>
                  <p className="text-xs text-[#141414]/60 line-clamp-1">{req.materialData.description}</p>
                </div>
                <div className={cn("flex flex-col items-end gap-2", isRTL && "items-start")}>
                  <span className="text-sm font-mono font-bold">${req.cost.toLocaleString()}</span>
                  <div className={cn("flex items-center gap-1 px-2 py-1 bg-[#141414]/5 rounded text-[10px] font-bold uppercase tracking-wider", isRTL && "flex-row-reverse")}>
                    {getStatusIcon(req.status)}
                    {t(req.status.toLowerCase())}
                  </div>
                </div>
              </div>
              <div className={cn("flex items-center justify-between pt-4 border-t border-[#141414]/5 text-[10px] font-mono opacity-50", isRTL && "flex-row-reverse")}>
                <div className={cn("flex items-center gap-4", isRTL && "flex-row-reverse")}>
                  <span className={cn("flex items-center gap-1", isRTL && "flex-row-reverse")}><User size={12} /> {req.requesterId.slice(0,8)}</span>
                  <span className={cn("flex items-center gap-1", isRTL && "flex-row-reverse")}><Calendar size={12} /> {format(new Date(req.createdAt), "MMM dd, yyyy")}</span>
                </div>
                <div className={cn("flex items-center gap-1", isRTL && "flex-row-reverse")}>
                  {t("riskScore")}: <span className={cn(req.riskScore && req.riskScore > 50 ? "text-red-500" : "text-green-500")}>{req.riskScore || 0}%</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detail Section */}
      <div className="lg:col-span-1 lg:w-96">
        {selectedRequest ? (
          <div className="bg-white border border-[#141414] rounded shadow-xl sticky top-8 overflow-hidden animate-in slide-in-from-right-4 duration-300">
            <div className={cn("bg-[#141414] text-[#E4E3E0] p-6", isRTL && "text-right")}>
              <h3 className="font-serif italic text-xl mb-1">{t("requestDetails")}</h3>
              <p className="text-[10px] font-mono opacity-50 uppercase tracking-widest">ID: {selectedRequest.id}</p>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="space-y-4">
                <div className={cn("grid grid-cols-2 gap-4", isRTL && "flex flex-row-reverse")}>
                  <div className={cn("space-y-1", isRTL && "text-right")}>
                    <label className="text-[10px] font-mono uppercase opacity-40">{t("category")}</label>
                    <p className="text-sm font-medium">{selectedRequest.materialData.categoryId}</p>
                  </div>
                  <div className={cn("space-y-1", isRTL && "text-right")}>
                    <label className="text-[10px] font-mono uppercase opacity-40">{t("unit")}</label>
                    <p className="text-sm font-medium">{selectedRequest.materialData.unit}</p>
                  </div>
                </div>
                <div className={cn("space-y-1", isRTL && "text-right")}>
                  <label className="text-[10px] font-mono uppercase opacity-40">{t("targetFactory")}</label>
                  <p className="text-sm font-medium">{selectedRequest.factoryId}</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className={cn("text-[10px] font-mono uppercase opacity-40 border-b border-[#141414]/10 pb-1", isRTL && "text-right")}>{t("timeline")}</h4>
                <div className="space-y-4">
                  {selectedRequest.history.map((h, i) => (
                    <div key={i} className={cn("flex gap-3", isRTL && "flex-row-reverse")}>
                      <div className="flex flex-col items-center">
                        <div className="w-2 h-2 rounded-full bg-[#141414]" />
                        {i !== selectedRequest.history.length - 1 && <div className="w-px flex-1 bg-[#141414]/20 my-1" />}
                      </div>
                      <div className={cn("space-y-1 pb-2", isRTL && "text-right")}>
                        <div className={cn("flex items-center gap-2", isRTL && "flex-row-reverse")}>
                          <span className="text-[10px] font-bold">{t(h.step.toLowerCase().replace(/\s+/g, '')) || h.step}</span>
                          <span className="text-[8px] font-mono opacity-50">{format(new Date(h.timestamp), "HH:mm")}</span>
                        </div>
                        <p className="text-[10px] opacity-70">{t(h.action.toLowerCase().replace(/\s+/g, '')) || h.action} {t("by")} {h.user}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedRequest.status !== "Approved" && selectedRequest.status !== "Rejected" && (
                <div className={cn("flex gap-3 pt-6 border-t border-[#141414]/10", isRTL && "flex-row-reverse")}>
                  <button 
                    onClick={() => handleAction("Reject")}
                    className="flex-1 p-3 border border-red-500 text-red-500 hover:bg-red-50 transition-all font-mono text-[10px] uppercase tracking-widest"
                  >
                    {t("reject")}
                  </button>
                  <button 
                    onClick={() => handleAction("Approve")}
                    className="flex-1 p-3 bg-[#141414] text-[#E4E3E0] hover:bg-[#141414]/90 transition-all font-mono text-[10px] uppercase tracking-widest"
                  >
                    {t("approve")}
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-[#141414]/5 border border-dashed border-[#141414]/20 rounded-lg p-12 flex flex-col items-center justify-center text-center opacity-40 h-[400px]">
            <ArrowRight size={32} className={cn("mb-4", isRTL && "rotate-180")} />
            <p className="font-serif italic text-sm">{t("selectRequest")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
