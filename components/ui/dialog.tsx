'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { Button } from './button'

interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: React.ReactNode
  confirmLabel: string
  onConfirm: () => void
  tone?: 'primary' | 'danger'
}

/** A small confirmation sheet. Focus is trapped, Escape closes it, and focus returns to the trigger. */
export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel, onConfirm, tone = 'primary' }: ConfirmDialogProps) {
  // These dialogs are opened by buttons elsewhere, so remember the one that was focused and give focus back to it.
  const opener = useRef<HTMLElement | null>(null)
  useLayoutEffect(() => {
    if (open) opener.current = document.activeElement as HTMLElement | null
  }, [open])

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="anim-fade fixed inset-0 z-50 bg-ink/40" />
        <Dialog.Content
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            opener.current?.focus()
          }}
          className="anim-sheet fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-strong bg-surface p-6 shadow-[0_24px_60px_-20px_hsl(var(--ink)/0.45)]">
          <Dialog.Title className="font-display text-2xl leading-tight">{title}</Dialog.Title>
          <Dialog.Description className="mt-3 text-sm leading-relaxed text-soft">{description}</Dialog.Description>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Dialog.Close asChild>
              <Button variant="outline">Cancel</Button>
            </Dialog.Close>
            <Button
              variant={tone === 'danger' ? 'danger' : 'primary'}
              onClick={() => {
                onConfirm()
                onOpenChange(false)
              }}
            >
              {confirmLabel}
            </Button>
          </div>
          <Dialog.Close className="absolute right-3 top-3 rounded p-2 text-mute hover:bg-sunken hover:text-ink" aria-label="Close">
            <X className="size-4" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
