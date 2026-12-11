import { Component, type ReactNode } from 'react'

/** Si una escena 3D falla al iniciar, muestra su versión estática en lugar de tumbar la página. */
export default class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFailure()
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
