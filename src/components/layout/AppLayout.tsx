import { Sidebar } from "./Sidebar"
import { ReactNode } from "react"
import { getUserProfile, getDashboardStats } from "@/lib/actions"

export async function AppLayout({ children }: { children: ReactNode }) {
    const user = await getUserProfile()
    const stats = await getDashboardStats()

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            <Sidebar user={user} stats={stats} />
            <main className="flex-1 overflow-y-auto">
                <div className="h-full">
                    {children}
                </div>
            </main>
        </div>
    )
}
