import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let errorInfo = null;
      try {
        if (this.state.error?.message) {
          errorInfo = JSON.parse(this.state.error.message);
        }
      } catch (e) {
        // Not a JSON error
      }

      return (
        <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#E4E3E0] p-8 text-center">
          <div className="max-w-md w-full bg-white p-12 border border-red-500 shadow-2xl space-y-6">
            <AlertTriangle className="mx-auto text-red-500" size={48} />
            <h2 className="font-serif italic text-2xl">System Exception</h2>
            <div className="p-4 bg-red-50 rounded text-left overflow-auto max-h-60">
              {errorInfo ? (
                <div className="space-y-2">
                  <p className="text-[10px] font-mono font-bold text-red-800 uppercase tracking-widest">Firestore Permission Error</p>
                  <div className="grid grid-cols-2 gap-2 text-[8px] font-mono text-red-700">
                    <div>Operation: {errorInfo.operationType}</div>
                    <div>Path: {errorInfo.path}</div>
                    <div className="col-span-2">User ID: {errorInfo.authInfo?.userId || 'Not Logged In'}</div>
                    <div className="col-span-2">Email: {errorInfo.authInfo?.email || 'N/A'}</div>
                  </div>
                  <pre className="text-[8px] font-mono text-red-800 whitespace-pre-wrap border-t border-red-200 pt-2 mt-2">
                    {errorInfo.error}
                  </pre>
                </div>
              ) : (
                <pre className="text-[10px] font-mono text-red-800 whitespace-pre-wrap">
                  {this.state.error?.message}
                </pre>
              )}
            </div>
            <p className="text-sm text-[#141414]/60">
              A critical error occurred in the governance engine. Please check your connection or contact the system administrator.
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="w-full p-4 bg-[#141414] text-[#E4E3E0] font-mono text-sm uppercase tracking-widest hover:bg-[#141414]/90 transition-all flex items-center justify-center gap-3"
            >
              <RefreshCw size={16} />
              Re-initialize System
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
