"use client";

import { Component, useEffect, useState, type ReactNode } from "react";

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    // swallow: the fallback is the product
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * The 3D card is an enhancement, never a requirement.
 * If WebGL is unavailable or the renderer throws, the caller's 2D card shows.
 */
export function WebGLGuard({
  children,
  fallback,
  placeholder,
}: {
  children: ReactNode;
  fallback: ReactNode;
  placeholder?: ReactNode;
}) {
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      setSupported(Boolean(gl));
    } catch {
      setSupported(false);
    }
  }, []);

  if (supported === null) return <>{placeholder ?? fallback}</>;
  if (!supported) return <>{fallback}</>;
  return <Boundary fallback={fallback}>{children}</Boundary>;
}
