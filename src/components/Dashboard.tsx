import React from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from "recharts";
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  TrendingUp,
  Activity
} from "lucide-react";
import { cn } from "../lib/utils";
import { useLanguage } from "../contexts/LanguageContext";

const data = [
  { name: "Jan", requests: 40, approved: 24 },
  { name: "Feb", requests: 30, approved: 13 },
  { name: "Mar", requests: 20, approved: 98 },
  { name: "Apr", requests: 27, approved: 39 },
  { name: "May", requests: 18, approved: 48 },
  { name: "Jun", requests: 23, approved: 38 },
];

export default function Dashboard() {
  const { t, isRTL } = useLanguage();
  
  const stats = [
    { label: t("pendingApprovals"), value: "12", icon: Clock, color: "text-orange-500", bg: "bg-orange-50" },
    { label: t("approvedMTD"), value: "48", icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50" },
    { label: t("riskAlerts"), value: "3", icon: AlertCircle, color: "text-red-500", bg: "bg-red-50" },
    { label: t("avgCycleTime"), value: "4.2d", icon: Activity, color: "text-blue-500", bg: "bg-blue-50" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 border border-[#141414]/10 rounded shadow-sm hover:shadow-md transition-shadow group">
            <div className={cn("flex items-center justify-between mb-4", isRTL && "flex-row-reverse")}>
              <div className={cn("p-2 rounded", stat.bg)}>
                <stat.icon className={stat.color} size={24} />
              </div>
              <TrendingUp size={16} className={cn("text-green-500 opacity-0 group-hover:opacity-100 transition-opacity", isRTL && "rotate-180")} />
            </div>
            <div className={cn("font-serif italic text-xs uppercase tracking-widest text-[#141414]/40 mb-1", isRTL && "text-right")}>
              {stat.label}
            </div>
            <div className={cn("text-3xl font-mono font-bold tracking-tighter", isRTL && "text-right")}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 border border-[#141414]/10 rounded shadow-sm">
          <h3 className={cn("font-serif italic text-lg mb-6 border-b border-[#141414]/10 pb-2", isRTL && "text-right")}>{t("volumeVsApprovals")}</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#14141410" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontFamily: 'monospace'}} reversed={isRTL} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fontFamily: 'monospace'}} orientation={isRTL ? "right" : "left"} />
                <Tooltip 
                  contentStyle={{backgroundColor: '#141414', color: '#E4E3E0', border: 'none', borderRadius: '4px'}}
                  itemStyle={{fontFamily: 'monospace'}}
                />
                <Bar dataKey="requests" fill="#141414" radius={[4, 4, 0, 0]} />
                <Bar dataKey="approved" fill="#14141440" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 border border-[#141414]/10 rounded shadow-sm">
          <h3 className={cn("font-serif italic text-lg mb-6 border-b border-[#141414]/10 pb-2", isRTL && "text-right")}>{t("riskIndex")}</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#14141410" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontFamily: 'monospace'}} reversed={isRTL} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fontFamily: 'monospace'}} orientation={isRTL ? "right" : "left"} />
                <Tooltip 
                  contentStyle={{backgroundColor: '#141414', color: '#E4E3E0', border: 'none', borderRadius: '4px'}}
                  itemStyle={{fontFamily: 'monospace'}}
                />
                <Line type="monotone" dataKey="requests" stroke="#141414" strokeWidth={2} dot={{fill: '#141414'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white border border-[#141414]/10 rounded shadow-sm overflow-hidden">
        <div className={cn("p-6 border-b border-[#141414]/10 flex justify-between items-center", isRTL && "flex-row-reverse")}>
          <h3 className="font-serif italic text-lg">{t("recentActivity")}</h3>
          <button className="text-xs font-mono uppercase tracking-widest hover:underline">{t("viewAllLogs")}</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" dir={isRTL ? "rtl" : "ltr"}>
            <thead>
              <tr className="bg-[#141414]/5">
                <th className={cn("p-4 font-serif italic text-xs uppercase tracking-widest opacity-50", isRTL && "text-right")}>ID</th>
                <th className={cn("p-4 font-serif italic text-xs uppercase tracking-widest opacity-50", isRTL && "text-right")}>{t("materials")}</th>
                <th className={cn("p-4 font-serif italic text-xs uppercase tracking-widest opacity-50", isRTL && "text-right")}>{t("status")}</th>
                <th className={cn("p-4 font-serif italic text-xs uppercase tracking-widest opacity-50", isRTL && "text-right")}>{t("riskScore")}</th>
                <th className={cn("p-4 font-serif italic text-xs uppercase tracking-widest opacity-50", isRTL && "text-right")}>{t("date")}</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5].map((_, i) => (
                <tr key={i} className="border-b border-[#141414]/5 hover:bg-[#141414]/5 transition-colors cursor-pointer group">
                  <td className="p-4 font-mono text-xs">REQ-00{i+1}</td>
                  <td className="p-4 font-medium">{isRTL ? `لوح فولاذي صناعي - النوع ${i+1}` : `Industrial Grade Steel Plate - Type ${i+1}`}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded text-[10px] font-bold uppercase tracking-wider">
                      {t("technicalReview")}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className={cn("flex items-center gap-2", isRTL && "flex-row-reverse")}>
                      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-orange-500" style={{width: `${(i+1)*15}%`}}></div>
                      </div>
                      <span className="text-[10px] font-mono">{(i+1)*15}%</span>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-xs opacity-50">2026-03-31 14:00</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
