import { Link, useRouterState } from '@tanstack/react-router'
import { useState, useEffect, useCallback } from 'react'
import { Home, Activity, MapPin, PanelLeftClose, PanelLeft, Menu, Sun, Moon } from 'lucide-react'
import { useTheme } from '#/hooks/simulation/useTheme'
import { Button } from '#/components/ui/button'
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '#/components/ui/sheet'
import { cn } from '#/lib/utils'

const STORAGE_KEY = 'sidebar-collapsed'

const NAV_ITEMS = [
  { to: '/' as const, label: 'Home', icon: Home },
  { to: '/simulation' as const, label: 'Simulation', icon: Activity },
]

function useCollapsed() {
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return true
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored === null ? true : stored === 'true'
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(collapsed))
  }, [collapsed])

  return [collapsed, setCollapsed] as const
}

/** Desktop persistent sidebar */
function DesktopSidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = useRouterState({ select: s => s.location.pathname })
  const { isDark, toggleTheme } = useTheme()
  const [logoHovered, setLogoHovered] = useState(false)

  return (
    <aside
      className={cn(
        'hidden lg:flex fixed inset-y-0 left-0 z-30 flex-col border-r bg-card transition-[width] duration-200',
        collapsed ? 'w-[60px]' : 'w-[200px]',
      )}
    >
      {/* Logo + collapse toggle */}
      {collapsed ? (
        <button
          className="flex items-center justify-center border-b h-14 shrink-0 w-full hover:bg-accent transition-colors cursor-pointer"
          onClick={onToggle}
          onMouseEnter={() => setLogoHovered(true)}
          onMouseLeave={() => setLogoHovered(false)}
          title="Expand sidebar"
        >
          {logoHovered
            ? <PanelLeft size={20} className="text-muted-foreground" />
            : <MapPin size={20} className="text-primary" />
          }
        </button>
      ) : (
        <div className="flex items-center border-b h-14 shrink-0 px-3 justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin size={20} className="text-primary shrink-0" />
            <span className="font-semibold text-sm truncate">Manhattan ABM</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 size-8"
            onClick={onToggle}
            title="Collapse sidebar"
          >
            <PanelLeftClose size={16} />
          </Button>
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 flex flex-col gap-1 p-2">
        {NAV_ITEMS.map(item => {
          const isActive = pathname === item.to
          return (
            <Link key={item.to} to={item.to}>
              <Button
                variant={isActive ? 'secondary' : 'ghost'}
                className={cn(
                  'w-full gap-3',
                  collapsed ? 'justify-center px-0' : 'justify-start',
                )}
                title={collapsed ? item.label : undefined}
              >
                <item.icon size={18} className="shrink-0" />
                {!collapsed && <span className="text-sm">{item.label}</span>}
              </Button>
            </Link>
          )
        })}
      </nav>

      {/* Theme toggle at bottom */}
      <div className="border-t p-2">
        <Button
          variant="ghost"
          className={cn(
            'w-full gap-3',
            collapsed ? 'justify-center px-0' : 'justify-start',
          )}
          onClick={toggleTheme}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun size={18} className="shrink-0" /> : <Moon size={18} className="shrink-0" />}
          {!collapsed && <span className="text-sm">{isDark ? 'Light mode' : 'Dark mode'}</span>}
        </Button>
      </div>
    </aside>
  )
}

/** Mobile sheet sidebar */
function MobileSidebar() {
  const [open, setOpen] = useState(false)

  return (
    <div className="lg:hidden fixed top-0 left-0 z-30 p-2">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Open menu" className="bg-card border shadow-sm">
            <Menu size={20} />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" showCloseButton>
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <MapPin size={20} className="text-primary" />
              Manhattan ABM
            </SheetTitle>
          </SheetHeader>
          <nav className="flex-1 p-4 overflow-y-auto">
            {NAV_ITEMS.map(item => (
              <Button key={item.to} variant="ghost" asChild className="w-full justify-start gap-3 mb-2">
                <Link to={item.to} onClick={() => setOpen(false)}>
                  <item.icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              </Button>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default function Sidebar() {
  const [collapsed, setCollapsed] = useCollapsed()

  return (
    <>
      <DesktopSidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <MobileSidebar />
      {/* Spacer div to push main content right on desktop */}
      <div
        className={cn(
          'hidden lg:block shrink-0 transition-[width] duration-200',
          collapsed ? 'w-[60px]' : 'w-[200px]',
        )}
        onTransitionEnd={() => window.dispatchEvent(new Event('resize'))}
      />
    </>
  )
}
