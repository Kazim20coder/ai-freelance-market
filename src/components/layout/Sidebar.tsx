"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, MessageCircle, FolderKanban, Settings, LogOut, Wallet } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function Sidebar({ user, stats }: { user: any, stats: any }) {
    const pathname = usePathname()

    const navItems = [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "Messages", href: "/messages", icon: MessageCircle },
        { name: "My Projects", href: "/projects", icon: FolderKanban },
        { name: "Settings", href: "/settings", icon: Settings },
    ]

    return (
        <aside className="w-64 h-screen max-h-screen sticky top-0 bg-card/40 backdrop-blur-xl border-r border-white/5 flex flex-col p-4 shadow-2xl z-50">
            <div className="mb-10 px-4 pt-4">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">Freelance<span className="text-foreground">AI</span></h2>
            </div>

            <nav className="flex-1 space-y-2">
                {navItems.map((item) => {
                    const isActive = pathname.startsWith(item.href)
                    const Icon = item.icon

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${isActive
                                ? "bg-primary/20 text-primary font-medium shadow-[0_0_15px_rgba(168,85,247,0.15)]"
                                : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                                }`}
                        >
                            <Icon className={`h-5 w-5 ${isActive ? "text-primary" : "opacity-70"}`} />
                            <span>{item.name}</span>
                        </Link>
                    )
                })}
            </nav>

            <div className="mt-auto pt-6 border-t border-white/10">
                <div className="flex items-center gap-3 px-4 mb-6">
                    <Avatar className="h-10 w-10 border border-primary/20">
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`} />
                        <AvatarFallback className="bg-primary/20 text-primary">
                            {user?.name?.charAt(0) || "U"}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col overflow-hidden">
                        <span className="text-sm font-semibold truncate text-foreground">{user?.name || "User"}</span>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Wallet className="w-3 h-3 text-green-400" />
                            <span className="font-medium text-green-400">${stats?.potentialEarnings?.toLocaleString() || "0"}</span>
                        </div>
                    </div>
                </div>

                <button className="flex items-center gap-3 text-muted-foreground hover:text-destructive transition-colors w-full px-4 py-3 rounded-xl hover:bg-destructive/10">
                    <LogOut className="h-5 w-5 opacity-70" />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    )
}
