import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-white px-6 py-16">
          <div className="max-w-md w-full border border-slate-200 p-8 text-center">
            <h1 className="font-display text-xl font-bold text-[#0B1221]">
              Une erreur inattendue est survenue
            </h1>
            <p className="mt-3 text-sm text-slate-600">
              Veuillez actualiser la page pour reprendre votre navigation sur StrongTechConsulting.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#0066FF] hover:bg-[#0052CC] transition-colors"
            >
              Actualiser la page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
