import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { Material, Category, Factory } from "../types";
import { 
  Search, 
  Filter, 
  Download, 
  MoreVertical,
  ChevronRight,
  Package
} from "lucide-react";
import { cn } from "../lib/utils";
import { useLanguage } from "../contexts/LanguageContext";

export default function MaterialMaster() {
  const { t, isRTL } = useLanguage();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const load = async () => {
      const data = await api.getMaterials();
      setMaterials(data);
      setLoading(false);
    };
    load();
  }, []);

  const filtered = materials.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Controls */}
      <div className={cn("flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 border border-[#141414]/10 rounded shadow-sm", isRTL && "flex-row-reverse")}>
        <div className="relative w-full md:w-96">
          <Search className={cn("absolute top-1/2 -translate-y-1/2 text-[#141414]/40", isRTL ? "right-3" : "left-3")} size={18} />
          <input 
            type="text" 
            placeholder={t("searchPlaceholder")}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className={cn("w-full py-2 bg-[#141414]/5 border-none rounded font-mono text-sm focus:ring-1 focus:ring-[#141414]", isRTL ? "pr-10 pl-4 text-right" : "pl-10 pr-4")}
          />
        </div>
        <div className={cn("flex items-center gap-2 w-full md:w-auto", isRTL && "flex-row-reverse")}>
          <button className={cn("flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-[#141414]/10 rounded hover:bg-[#141414]/5 transition-colors text-xs font-mono uppercase tracking-widest", isRTL && "flex-row-reverse")}>
            <Filter size={16} />
            {t("filter")}
          </button>
          <button className={cn("flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-[#141414] text-[#E4E3E0] rounded hover:bg-[#141414]/90 transition-colors text-xs font-mono uppercase tracking-widest", isRTL && "flex-row-reverse")}>
            <Download size={16} />
            {t("export")}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#141414]/10 rounded shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" dir={isRTL ? "rtl" : "ltr"}>
            <thead>
              <tr className="bg-[#141414]/5 border-b border-[#141414]/10">
                <th className={cn("p-4 font-serif italic text-xs uppercase tracking-widest opacity-50", isRTL && "text-right")}>{t("code")}</th>
                <th className={cn("p-4 font-serif italic text-xs uppercase tracking-widest opacity-50", isRTL && "text-right")}>{t("materialName")}</th>
                <th className={cn("p-4 font-serif italic text-xs uppercase tracking-widest opacity-50", isRTL && "text-right")}>{t("category")}</th>
                <th className={cn("p-4 font-serif italic text-xs uppercase tracking-widest opacity-50", isRTL && "text-right")}>{t("unit")}</th>
                <th className={cn("p-4 font-serif italic text-xs uppercase tracking-widest opacity-50", isRTL && "text-right")}>{t("price")}</th>
                <th className={cn("p-4 font-serif italic text-xs uppercase tracking-widest opacity-50", isRTL && "text-right")}>{t("status")}</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center opacity-20"><Package className="animate-bounce mx-auto" size={48} /></td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center opacity-50 font-serif italic">{t("noMaterials")}</td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr key={m.id} className="border-b border-[#141414]/5 hover:bg-[#141414]/5 transition-colors group">
                    <td className="p-4 font-mono text-xs font-bold">{m.code}</td>
                    <td className="p-4">
                      <div className={cn("flex flex-col", isRTL && "text-right")}>
                        <span className="font-medium">{m.name}</span>
                        <span className="text-[10px] opacity-50 line-clamp-1">{m.description}</span>
                      </div>
                    </td>
                    <td className="p-4 text-xs font-mono">{m.categoryId}</td>
                    <td className="p-4 text-xs font-mono">{m.unit}</td>
                    <td className="p-4 text-xs font-mono">${m.basePrice.toLocaleString()}</td>
                    <td className="p-4">
                      <span className={cn(
                        "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider",
                        m.status === "Active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                      )}>
                        {t(m.status.toLowerCase())}
                      </span>
                    </td>
                    <td className="p-4">
                      <button className="p-1 hover:bg-[#141414]/10 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreVertical size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
