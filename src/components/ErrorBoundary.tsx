import { Component, type ErrorInfo, type ReactNode } from "react";
import { BUSINESS, mailtoLink, whatsappLink } from "../data/business";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Catches render errors anywhere in the tree below it so a bug in one
 * section (e.g. a bad date, an unexpected null) can't blank the entire
 * page. The fallback still gives visitors a working way to reach Andre
 * directly, rather than leaving them stranded on a dead page.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Fit Wit Weir site error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg px-6 text-center text-ink">
          <h1 className="text-2xl font-bold">Something went wrong loading this page.</h1>
          <p className="max-w-md text-mute">
            Sorry about that — you can still reach {BUSINESS.coach} directly while this gets
            fixed.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              className="btn btn-pri"
              href={whatsappLink("Hi Andre, I had trouble loading your website.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              Message on WhatsApp
            </a>
            <a className="btn btn-sec" href={mailtoLink()}>
              Email {BUSINESS.email}
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
