"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { FilePen, FileText, LayoutTemplate, LogIn, LogOut, Menu, Settings, UserRound, Wand2, type LucideIcon } from "lucide-react"
import { Brand } from "@/components/Brand"
import { useSession } from "@/lib/backend/useSession"
import { ThemeSwitch } from "@/components/ThemeToggle"

interface SidebarProps {
    children: React.ReactNode
}

interface NavItem {
    title: string
    href: string
    /** Path prefix that marks the item active, for items with sub-pages. */
    match?: string
    icon: LucideIcon
}

const WORK: NavItem[] = [
    { title: "Optimize resume", href: "/dashboard", icon: Wand2 },
    { title: "Build resume", href: "/dashboard/builder/new", match: "/dashboard/builder", icon: FilePen },
    { title: "My resumes", href: "/dashboard/resumes", icon: FileText },
    { title: "Templates", href: "/dashboard/templates", icon: LayoutTemplate },
]

const ACCOUNT: NavItem[] = [
    { title: "Profile", href: "/dashboard/profile", icon: UserRound },
    { title: "Settings", href: "/dashboard/settings", icon: Settings },
]

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
    const active = item.match ? pathname.startsWith(item.match) : pathname === item.href
    const Icon = item.icon
    return (
        <Link
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors ${active
                ? "bg-accent font-medium text-foreground shadow-[inset_0_0_0_1px_var(--border)]"
                : "text-muted-foreground hover:bg-accent/70 hover:text-foreground"
                }`}
        >
            <Icon className={`size-[18px] shrink-0 ${active ? "text-foreground" : ""}`} strokeWidth={1.5} />
            {item.title}
        </Link>
    )
}

function SidebarContent() {
    const pathname = usePathname()

    return (
        <div className="flex h-full flex-col">
            <div className="flex h-16 items-center px-5">
                <Brand />
            </div>

            <nav className="flex-1 px-3 pt-2">
                <div className="space-y-0.5">
                    {WORK.map((item) => <NavLink key={item.href} item={item} pathname={pathname} />)}
                </div>
                <p className="mt-6 mb-2 px-2.5 text-xs text-muted-foreground">Account</p>
                <div className="space-y-0.5">
                    {ACCOUNT.map((item) => <NavLink key={item.href} item={item} pathname={pathname} />)}
                </div>
            </nav>

            <div className="space-y-3 border-t px-3 py-4">
                <div className="rounded-lg border bg-background px-3 py-3">
                    <p className="text-sm font-medium">Pro plan</p>
                    <p className="mt-1 text-xs leading-[1.5] text-muted-foreground">
                        Unlimited optimizations and every template
                    </p>
                    <Button asChild variant="outline" size="sm" className="mt-3 w-full">
                        <Link href="/pricing">See pricing</Link>
                    </Button>
                </div>
                <AccountBox />
                <div className="flex items-center justify-between px-2.5">
                    <span className="text-xs text-muted-foreground">Theme</span>
                    <ThemeSwitch size="sm" />
                </div>
            </div>
        </div>
    )
}

function AccountBox() {
    const session = useSession()
    if (session.status === "loading" || session.status === "unavailable") return null
    if (session.status === "signed-out") {
        return (
            <Button asChild variant="ghost" size="sm" className="w-full justify-start gap-2.5 px-2.5 text-muted-foreground">
                <Link href="/login"><LogIn className="size-[18px]" strokeWidth={1.5} /> Sign in to save resumes</Link>
            </Button>
        )
    }
    const label = session.user.name || session.user.email || "Account"
    return (
        <div className="flex items-center gap-1">
            <Link
                href="/dashboard/profile"
                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-accent"
            >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-medium text-foreground shadow-[inset_0_0_0_1px_var(--border)]">
                    {label.slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0">
                    <span className="block truncate text-sm">{session.user.name || "Your account"}</span>
                    {session.user.email && (
                        <span className="block truncate text-xs text-muted-foreground">{session.user.email}</span>
                    )}
                </span>
            </Link>
            <Button variant="ghost" size="icon-sm" aria-label="Sign out" title="Sign out" onClick={session.signOut} className="text-muted-foreground">
                <LogOut className="size-4" strokeWidth={1.5} />
            </Button>
        </div>
    )
}

export function DashboardLayout({ children }: SidebarProps) {
    const [sidebarOpen, setSidebarOpen] = React.useState(false)

    return (
        <div className="min-h-screen bg-background">
            {/* Desktop sidebar */}
            <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-50 lg:block lg:w-64 lg:border-r lg:bg-sidebar">
                <SidebarContent />
            </aside>

            {/* Mobile header */}
            <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b bg-background px-4 lg:hidden">
                <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="-ml-2" aria-label="Open menu">
                            <Menu className="size-5" strokeWidth={1.5} />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-64 p-0">
                        <SheetTitle className="sr-only">Menu</SheetTitle>
                        <SidebarContent />
                    </SheetContent>
                </Sheet>
                <Brand />
            </header>

            <main className="lg:pl-64">
                <div className="min-h-screen">{children}</div>
            </main>
        </div>
    )
}
