import { Component, Suspense, type ReactNode } from 'react'
import { hasWebGL } from '../lib/env'

/** Cảnh 3D lỗi hoặc máy không có WebGL thì thiệp vẫn đọc được bình thường. */
export default class Safe extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    const fallback = this.props.fallback ?? null
    if (!hasWebGL || this.state.failed) return fallback
    return <Suspense fallback={null}>{this.props.children}</Suspense>
  }
}
