import { useCallback, useState } from "react"

interface ToastOptions {
  duration?: number
  type?: "success" | "error" | "info"
}

interface Toast {
  id: string
  message: string
  type: "success" | "error" | "info"
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = useCallback(
    (message: string, options?: ToastOptions) => {
      const id = Math.random().toString(36).substr(2, 9)
      const type = options?.type || "info"
      const duration = options?.duration || 3000

      setToasts((prev) => [...prev, { id, message, type }])

      setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id))
      }, duration)
    },
    []
  )

  const success = useCallback(
    (message: string) => showToast(message, { type: "success" }),
    [showToast]
  )

  const error = useCallback(
    (message: string) => showToast(message, { type: "error" }),
    [showToast]
  )

  const info = useCallback(
    (message: string) => showToast(message, { type: "info" }),
    [showToast]
  )

  return { toasts, showToast, success, error, info }
}
