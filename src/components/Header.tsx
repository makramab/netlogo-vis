import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Home, Menu, Activity } from 'lucide-react'
import { Button } from '#/components/ui/button'
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '#/components/ui/sheet'

export default function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="p-4 flex items-center shadow-lg bg-card text-card-foreground border-b border-border">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Open menu">
            <Menu size={24} />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" showCloseButton>
          <SheetHeader>
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>
          <nav className="flex-1 p-4 overflow-y-auto">
            <Button variant="ghost" asChild className="w-full justify-start gap-3 mb-2">
              <Link to="/" onClick={() => setOpen(false)}>
                <Home size={20} />
                <span className="font-medium">Home</span>
              </Link>
            </Button>
            <Button variant="ghost" asChild className="w-full justify-start gap-3 mb-2">
              <Link to="/simulation" onClick={() => setOpen(false)}>
                <Activity size={20} />
                <span className="font-medium">Simulation</span>
              </Link>
            </Button>
          </nav>
        </SheetContent>
      </Sheet>
      <h1 className="ml-4 text-xl font-semibold">
        <Link to="/">Manhattan Stress ABM</Link>
      </h1>
    </header>
  )
}
