import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useShell } from '@/contexts/ShellContext'

export function AskAiModal() {
  const { askAiOpen, setAskAiOpen } = useShell()
  const [question, setQuestion] = useState('')

  function handleClose(open: boolean) {
    if (!open) setQuestion('')
    setAskAiOpen(open)
  }

  return (
    <Dialog open={askAiOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100">
              <Sparkles className="h-4 w-4 text-blue-600" />
            </div>
            <DialogTitle>Ask the wiki</DialogTitle>
          </div>
          <DialogDescription>
            Ask a question and AI will answer using only published wiki content.
          </DialogDescription>
        </DialogHeader>

        {/* Question input */}
        <div className="mt-2">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="What is our PTO policy? How do I set up the dev environment?…"
            rows={3}
            className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Answer region */}
        <div className="min-h-24 rounded-lg border border-dashed border-border bg-muted/40 p-4">
          <p className="text-center text-sm text-muted-foreground">
            Answer will appear here after you ask a question.
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => handleClose(false)}>
            Close
          </Button>
          <Button disabled={question.trim().length === 0}>
            <Sparkles className="h-4 w-4" />
            Ask
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
