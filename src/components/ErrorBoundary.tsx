import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unexpected error occurred.' };
  }

  componentDidCatch(error: Error) {
    console.error('Application boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#EAEEF5] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#CBD5E1] rounded-xl p-8 shadow-sm">
            <div className="h-1 w-16 rounded-full bg-[#C89B2B] mb-4" />
            <h1 className="font-display text-2xl font-bold text-[#071A38]">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm text-[#334155] leading-relaxed">
              We hit an unexpected issue while loading English Journey — Student Book 1A (CEFR A1).
              Please reload to continue learning.
            </p>
            <p className="mt-3 font-mono text-xs text-[#475569] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md p-3 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 text-sm font-semibold text-[#ECD078] bg-[#071A38] rounded-lg hover:bg-[#0F2D5E] transition-colors cursor-pointer"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
