import React, { useState } from "react";
import { 
  LayoutDashboard, 
  Package, 
  FilePlus, 
  Inbox, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Factory,
  ShieldCheck,
  Languages
} from "lucide-react";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { cn } from "../lib/utils";
import { useLanguage } from "../contexts/LanguageContext";

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: any;
}

export default function Layout({ children, activeTab, setActiveTab, user }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { t, language, setLanguage, isRTL } = useLanguage();

  const navItems = [
    { id: "dashboard", label: t("dashboard"), icon: LayoutDashboard },
    { id: "materials", label: t("materials"), icon: Package },
    { id: "new-request", label: t("newRequest"), icon: FilePlus },
    { id: "inbox", label: t("inbox"), icon: Inbox },
    { id: "admin", label: t("admin"), icon: Settings, role: "Management" },
  ];

  const filteredNav = navItems.filter(item => !item.role || item.role === user?.role);

  return (
    <div className={cn("flex h-screen bg-[#E4E3E0] text-[#141414]", isRTL ? "font-arabic" : "font-sans")}>
      {/* Sidebar */}
      <aside 
        className={cn(
          "bg-[#141414] text-[#E4E3E0] transition-all duration-300 flex flex-col",
          isSidebarOpen ? "w-64" : "w-20"
        )}
      >
        <div className="p-6 flex items-center justify-between border-b border-[#E4E3E0]/10">
          {isSidebarOpen && <span className="font-serif italic text-xl tracking-tight">MatGov</span>}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-white/10 rounded">
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2">
          {filteredNav.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-4 p-3 rounded transition-colors",
                activeTab === item.id 
                  ? "bg-[#E4E3E0] text-[#141414]" 
                  : "hover:bg-white/5 text-[#E4E3E0]/60 hover:text-[#E4E3E0]",
                isRTL && "flex-row-reverse"
              )}
            >
              <item.icon size={20} />
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[#E4E3E0]/10">
          <button 
            onClick={() => setLanguage(language === "en" ? "ar" : "en")}
            className={cn("w-full flex items-center gap-4 p-3 mb-2 text-[#E4E3E0]/60 hover:text-[#E4E3E0] hover:bg-white/5 rounded transition-colors", isRTL && "flex-row-reverse")}
          >
            <Languages size={20} />
            {isSidebarOpen && <span className="font-medium">{language === "en" ? "العربية" : "English"}</span>}
          </button>

          <div className={cn("flex items-center gap-3 p-2 mb-4", isRTL && "flex-row-reverse")}>
            <div className="w-8 h-8 rounded-full bg-[#E4E3E0] flex items-center justify-center text-[#141414] font-bold">
              {user?.name?.[0] || user?.email?.[0]?.toUpperCase()}
            </div>
            {isSidebarOpen && (
              <div className={cn("flex flex-col overflow-hidden", isRTL ? "text-right" : "text-left")}>
                <span className="text-sm font-medium truncate">{user?.name || "User"}</span>
                <span className="text-xs opacity-50 truncate">{user?.role}</span>
              </div>
            )}
          </div>
          <button 
            onClick={() => signOut(auth)}
            className={cn("w-full flex items-center gap-4 p-3 text-red-400 hover:bg-red-400/10 rounded transition-colors", isRTL && "flex-row-reverse")}
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-medium">{t("signOut")}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto flex flex-col">
        <header className={cn("h-16 bg-white border-b border-[#141414]/10 flex items-center justify-between px-8", isRTL && "flex-row-reverse")}>
          <h1 className="font-serif italic text-2xl">
            {navItems.find(i => i.id === activeTab)?.label}
          </h1>
          <div className={cn("flex items-center gap-4", isRTL && "flex-row-reverse")}>
            <div className={cn("flex items-center gap-2 px-3 py-1 bg-[#141414]/5 rounded-full text-xs font-mono", isRTL && "flex-row-reverse")}>
              <Factory size={14} />
              <span>FACTORY_ID: {user?.factoryId || "N/A"}</span>
            </div>
            <div className={cn("flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-mono", isRTL && "flex-row-reverse")}>
              <ShieldCheck size={14} />
              <span>SECURE_SESSION</span>
            </div>
          </div>
        </header>

        <div className="p-8 flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}
