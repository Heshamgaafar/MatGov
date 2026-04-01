import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { MaterialRequest, Factory, Category, UserProfile } from "../types";
import { 
  Send, 
  Save, 
  AlertTriangle, 
  Info,
  Loader2,
  Sparkles,
  Clock
} from "lucide-react";
import { cn } from "../lib/utils";
import { useLanguage } from "../contexts/LanguageContext";

interface RequestFormProps {
  user: UserProfile;
  onSuccess: () => void;
}

export default function RequestForm({ user, onSuccess }: RequestFormProps) {
  const { t, isRTL } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [factories, setFactories] = useState<Factory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: "",
    unit: "PCS",
    basePrice: 0,
    factoryId: user.factoryId || "",
  });

  const [aiAnalysis, setAiAnalysis] = useState<{
    riskScore: number;
    predictedDelay: number;
    bottlenecks: string[];
  } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const [f, c] = await Promise.all([api.getFactories(), api.getCategories()]);
      setFactories(f);
      setCategories(c);
    };
    loadData();
  }, []);

  const handleAiAnalyze = async () => {
    if (!formData.name || !formData.categoryId) return;
    setAnalyzing(true);
    try {
      const result = await api.analyzeRequest({
        materialData: formData,
        requesterRole: user.role,
        factoryId: formData.factoryId
      });
      setAiAnalysis(result);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (status: "Draft" | "Submitted") => {
    setLoading(true);
    try {
      const request: Partial<MaterialRequest> = {
        type: "New",
        materialData: formData,
        status: status,
        currentStep: status === "Submitted" ? "Technical Review" : "Draft",
        requesterId: user.id,
        factoryId: formData.factoryId,
        cost: formData.basePrice,
        riskScore: aiAnalysis?.riskScore,
        predictedDelay: aiAnalysis?.predictedDelay,
        bottlenecks: aiAnalysis?.bottlenecks,
        history: [{
          step: "Creation",
          user: user.name,
          action: status === "Submitted" ? "Submitted for Review" : "Saved as Draft",
          timestamp: new Date().toISOString()
        }]
      };
      await api.createRequest(request);
      onSuccess();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className={cn("grid grid-cols-1 lg:grid-cols-3 gap-8", isRTL && "lg:flex lg:flex-row-reverse")}>
        {/* Form Section */}
        <div className="lg:col-span-2 bg-white p-8 border border-[#141414]/10 rounded shadow-sm space-y-6">
          <h3 className={cn("font-serif italic text-xl border-b border-[#141414]/10 pb-2", isRTL && "text-right")}>{t("materialDefinition")}</h3>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className={cn("text-[10px] font-mono uppercase tracking-widest opacity-50 block", isRTL && "text-right")}>{t("materialName")}</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className={cn("w-full p-2 border border-[#141414]/20 rounded font-mono text-sm focus:outline-none focus:border-[#141414]", isRTL && "text-right")}
                  placeholder={isRTL ? "مثال: برغي عالي الشد M12" : "e.g. High-Tensile Bolt M12"}
                />
              </div>
              <div className="space-y-1">
                <label className={cn("text-[10px] font-mono uppercase tracking-widest opacity-50 block", isRTL && "text-right")}>{t("category")}</label>
                <select 
                  value={formData.categoryId}
                  onChange={e => setFormData({...formData, categoryId: e.target.value})}
                  className={cn("w-full p-2 border border-[#141414]/20 rounded font-mono text-sm focus:outline-none focus:border-[#141414]", isRTL && "text-right")}
                >
                  <option value="">{t("selectCategory")}</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className={cn("text-[10px] font-mono uppercase tracking-widest opacity-50 block", isRTL && "text-right")}>{t("description")}</label>
              <textarea 
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                className={cn("w-full p-2 border border-[#141414]/20 rounded font-mono text-sm focus:outline-none focus:border-[#141414] h-24", isRTL && "text-right")}
                placeholder={isRTL ? "المواصفات الفنية، الاستخدام، ومتطلبات السلامة..." : "Technical specifications, usage, and safety requirements..."}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className={cn("text-[10px] font-mono uppercase tracking-widest opacity-50 block", isRTL && "text-right")}>{t("unit")}</label>
                <input 
                  type="text" 
                  value={formData.unit}
                  onChange={e => setFormData({...formData, unit: e.target.value})}
                  className={cn("w-full p-2 border border-[#141414]/20 rounded font-mono text-sm", isRTL && "text-right")}
                />
              </div>
              <div className="space-y-1">
                <label className={cn("text-[10px] font-mono uppercase tracking-widest opacity-50 block", isRTL && "text-right")}>{t("basePrice")}</label>
                <input 
                  type="number" 
                  value={formData.basePrice}
                  onChange={e => setFormData({...formData, basePrice: parseFloat(e.target.value)})}
                  className={cn("w-full p-2 border border-[#141414]/20 rounded font-mono text-sm", isRTL && "text-right")}
                />
              </div>
              <div className="space-y-1">
                <label className={cn("text-[10px] font-mono uppercase tracking-widest opacity-50 block", isRTL && "text-right")}>{t("targetFactory")}</label>
                <select 
                  value={formData.factoryId}
                  onChange={e => setFormData({...formData, factoryId: e.target.value})}
                  className={cn("w-full p-2 border border-[#141414]/20 rounded font-mono text-sm", isRTL && "text-right")}
                >
                  <option value="">{t("selectFactory")}</option>
                  {factories.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className={cn("flex gap-4 pt-6 border-t border-[#141414]/10", isRTL && "flex-row-reverse")}>
            <button 
              onClick={() => handleSubmit("Draft")}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 p-3 border border-[#141414] hover:bg-[#141414] hover:text-[#E4E3E0] transition-all font-mono text-xs uppercase tracking-widest"
            >
              <Save size={16} />
              {t("saveDraft")}
            </button>
            <button 
              onClick={() => handleSubmit("Submitted")}
              disabled={loading || !formData.name || !formData.categoryId}
              className="flex-1 flex items-center justify-center gap-2 p-3 bg-[#141414] text-[#E4E3E0] hover:bg-[#141414]/90 transition-all font-mono text-xs uppercase tracking-widest disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
              {t("submitRequest")}
            </button>
          </div>
        </div>

        {/* AI Analysis Sidebar */}
        <div className="space-y-6 lg:w-80">
          <div className="bg-[#141414] text-[#E4E3E0] p-6 rounded shadow-lg space-y-4">
            <div className={cn("flex items-center justify-between", isRTL && "flex-row-reverse")}>
              <h4 className={cn("font-serif italic text-lg flex items-center gap-2", isRTL && "flex-row-reverse")}>
                <Sparkles size={18} className="text-blue-400" />
                {t("aiGovernanceCheck")}
              </h4>
              <button 
                onClick={handleAiAnalyze}
                disabled={analyzing || !formData.name}
                className="text-[10px] uppercase tracking-widest border border-white/20 px-2 py-1 rounded hover:bg-white/10 disabled:opacity-30"
              >
                {analyzing ? t("analyzing") : t("runAnalysis")}
              </button>
            </div>

            {aiAnalysis ? (
              <div className="space-y-6 animate-in fade-in duration-500">
                <div className="space-y-2">
                  <div className={cn("flex justify-between text-[10px] font-mono uppercase opacity-50", isRTL && "flex-row-reverse")}>
                    <span>{t("riskScore")}</span>
                    <span>{aiAnalysis.riskScore}%</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full transition-all duration-1000",
                        aiAnalysis.riskScore > 70 ? "bg-red-500" : aiAnalysis.riskScore > 30 ? "bg-orange-500" : "bg-green-500"
                      )}
                      style={{ width: `${aiAnalysis.riskScore}%` }}
                    ></div>
                  </div>
                </div>

                <div className={cn("flex items-center justify-between p-3 bg-white/5 rounded border border-white/10", isRTL && "flex-row-reverse")}>
                  <div className={cn("flex items-center gap-2", isRTL && "flex-row-reverse")}>
                    <Clock size={16} className="text-blue-400" />
                    <span className="text-xs font-mono">{t("estDelay")}</span>
                  </div>
                  <span className="text-lg font-bold font-mono">{aiAnalysis.predictedDelay}d</span>
                </div>

                <div className="space-y-2">
                  <span className={cn("text-[10px] font-mono uppercase opacity-50 flex items-center gap-2", isRTL && "flex-row-reverse")}>
                    <AlertTriangle size={12} />
                    {t("bottlenecks")}
                  </span>
                  <ul className="space-y-1">
                    {aiAnalysis.bottlenecks.map((b, i) => (
                      <li key={i} className={cn("text-[10px] font-mono p-2 bg-white/5 rounded border-l-2 border-orange-500", isRTL && "text-right border-l-0 border-r-2")}>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                <Info size={32} />
                <p className="text-xs font-mono">{t("fillDetails")}</p>
              </div>
            )}
          </div>

          <div className="bg-white p-6 border border-[#141414]/10 rounded shadow-sm">
            <h4 className={cn("font-serif italic text-sm mb-4", isRTL && "text-right")}>{t("governanceRules")}</h4>
            <ul className="space-y-3">
              {[
                t("rule1"),
                t("rule2"),
                t("rule3"),
              ].map((rule, i) => (
                <li key={i} className={cn("flex items-start gap-2 text-[10px] font-mono opacity-60", isRTL && "flex-row-reverse text-right")}>
                  <div className="w-1 h-1 rounded-full bg-[#141414] mt-1.5" />
                  {rule}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
