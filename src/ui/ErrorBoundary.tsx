import { Component, type ReactNode } from 'react';
import { clearStored } from '../lib/store';

// 저장된 정보가 망가져 화면이 통째로 비는 일을 막는 마지막 울타리
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  reset = () => {
    clearStored();
    window.location.reload();
  };

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="app error-page" role="alert">
        <h1>화면을 그리다 문제가 생겼습니다</h1>
        <p>이 브라우저에 저장된 출생 정보가 깨졌을 수 있습니다. 저장한 정보를 지우고 다시 시작해 보세요.</p>
        <button type="button" onClick={this.reset}>저장한 정보 지우기</button>
      </div>
    );
  }
}
