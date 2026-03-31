import { Component, type ReactNode } from 'react';
import { Result, Button } from 'antd';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 48, display: 'flex', justifyContent: 'center' }}>
          <Result
            status="error"
            title="Application Error"
            subTitle={this.state.error?.message || 'An unexpected error occurred'}
            extra={[
              <Button key="retry" type="primary" onClick={this.handleReset}>
                Retry
              </Button>,
              <Button key="reload" onClick={this.handleReload}>
                Reload Page
              </Button>,
            ]}
          >
            {import.meta.env.DEV && this.state.errorInfo && (
              <pre
                style={{
                  textAlign: 'left',
                  fontSize: 12,
                  maxHeight: 300,
                  overflow: 'auto',
                }}
              >
                {this.state.errorInfo.componentStack}
              </pre>
            )}
          </Result>
        </div>
      );
    }

    return this.props.children;
  }
}
