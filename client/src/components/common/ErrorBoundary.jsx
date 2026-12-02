"use client";
import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF7F1] dark:bg-[#0B0D13] text-[#1D1D20] dark:text-[#F4F5F8] p-4">
          <div className="text-center max-w-md w-full bg-white dark:bg-[#131620] border border-[#E5EAF1] dark:border-[#222736] p-8 rounded-2xl shadow-xs">
            <div className="w-14 h-14 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-red-200/80 dark:border-red-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            </div>
            <h2 className="text-xl font-heading font-bold mb-2">Something went wrong</h2>
            <p className="text-xs sm:text-sm text-[#777B87] dark:text-[#949AA8] mb-6 leading-relaxed">
              An unexpected error occurred. Reload the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full bg-[#FF4D0A] hover:bg-[#E04307] text-white font-semibold text-xs py-3 px-6 rounded-xl transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
