import React, { useState, useEffect } from "react";
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider 
} from "firebase/auth";
import { auth, db } from "./firebase";
import { doc, getDoc, setDoc, getDocFromServer } from "firebase/firestore";
import { UserProfile } from "./types";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import MaterialMaster from "./components/MaterialMaster";
import RequestForm from "./components/RequestForm";
import RequestInbox from "./components/RequestInbox";
import { Shield, Loader2 } from "lucide-react";
import { useLanguage } from "./contexts/LanguageContext";
import { cn } from "./lib/utils";
import { seedData } from "./seed";

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const { t, isRTL } = useLanguage();

  useEffect(() => {
    // Validate Connection to Firestore
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
        // Skip logging for other errors, as this is simply a connection test.
      }
    }
    testConnection();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        let currentUser: UserProfile;
        
        if (userDoc.exists()) {
          currentUser = userDoc.data() as UserProfile;
        } else {
          // New user - default to Requestor
          currentUser = {
            id: firebaseUser.uid,
            email: firebaseUser.email || "",
            name: firebaseUser.displayName || "New User",
            role: "Requestor",
            factoryId: "F-001" // Default factory
          };
          await setDoc(doc(db, "users", firebaseUser.uid), currentUser);
        }
        
        setUser(currentUser);

        // Seed data if admin
        if (currentUser.role === "Management" || firebaseUser.email === "hga341@gmail.com") {
          seedData().catch(console.error);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login Error:", error);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#E4E3E0]">
        <Loader2 className="animate-spin text-[#141414]" size={48} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className={cn("h-screen w-screen flex flex-col items-center justify-center bg-[#E4E3E0] p-8", isRTL ? "font-arabic" : "font-sans")}>
        <div className="max-w-md w-full bg-white p-12 border border-[#141414] shadow-2xl space-y-8 text-center animate-in zoom-in-95 duration-500">
          <div className="flex justify-center">
            <div className="p-4 bg-[#141414] text-[#E4E3E0] rounded-full">
              <Shield size={48} />
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="font-serif italic text-4xl tracking-tight">MatGov</h1>
            <p className="text-xs font-mono uppercase tracking-widest opacity-50">{t("recentActivity")}</p>
          </div>
          <p className="text-sm text-[#141414]/60">
            {t("secureAccess")}
          </p>
          <button 
            onClick={handleLogin}
            className={cn(
              "w-full p-4 bg-[#141414] text-[#E4E3E0] font-mono text-sm uppercase tracking-widest hover:bg-[#141414]/90 transition-all flex items-center justify-center gap-3",
              isRTL && "flex-row-reverse"
            )}
          >
            <img src="https://www.google.com/favicon.ico" className="w-4 h-4 invert" alt="Google" />
            {t("signInGoogle")}
          </button>
          <div className={cn("pt-8 border-t border-[#141414]/10 flex justify-between text-[10px] font-mono opacity-30", isRTL && "flex-row-reverse")}>
            <span>v1.0.0-STABLE</span>
            <span>INDUSTRIAL_SYSTEM_A1</span>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard": return <Dashboard />;
      case "materials": return <MaterialMaster />;
      case "new-request": return <RequestForm user={user} onSuccess={() => setActiveTab("inbox")} />;
      case "inbox": return <RequestInbox user={user} />;
      default: return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} user={user}>
      {renderContent()}
    </Layout>
  );
}
