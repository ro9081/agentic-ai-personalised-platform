import * as React from "react"
import { LucideIcon, X } from "lucide-react"

export interface ToastProps {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export type ToastActionElement = React.ReactElement

export function Toaster() {
  return <div id="toaster-root" className="fixed top-4 right-4 z-50 flex flex-col gap-2" />
}
