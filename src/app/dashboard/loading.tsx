import { Skeleton } from "@/components/ui/skeleton"

export default function DashboardLoading() {
    return (
        <div className="container mx-auto py-10 px-4">
            <Skeleton className="h-12 w-64 mb-8 bg-card/60" />

            <div className="grid gap-6 md:grid-cols-3 mb-10">
                {[1, 2, 3].map(i => (
                    <div key={i} className="rounded-xl border border-white/10 p-6 flex flex-col gap-4 bg-card/40 backdrop-blur-xl">
                        <div className="flex justify-between items-center">
                            <Skeleton className="h-4 w-24 bg-card/80" />
                            <Skeleton className="h-4 w-4 rounded-full bg-card/80" />
                        </div>
                        <div>
                            <Skeleton className="h-8 w-16 mb-2 bg-card/80" />
                            <Skeleton className="h-3 w-32 bg-card/80" />
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex gap-4 mb-8">
                <Skeleton className="h-10 w-32 rounded-lg bg-card/60" />
                <Skeleton className="h-10 w-32 rounded-lg bg-card/60" />
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} className="rounded-xl border border-white/10 p-6 flex flex-col gap-4 bg-card/40 backdrop-blur-xl h-[250px]">
                        <div className="flex justify-between items-start">
                            <Skeleton className="h-6 w-3/4 bg-card/80" />
                            <Skeleton className="h-6 w-16 rounded-full bg-card/80" />
                        </div>
                        <Skeleton className="h-4 w-1/2 bg-card/80" />
                        <div className="space-y-2 mt-4 flex-1">
                            <Skeleton className="h-4 w-full bg-card/80" />
                            <Skeleton className="h-4 w-full bg-card/80" />
                            <Skeleton className="h-4 w-3/4 bg-card/80" />
                        </div>
                        <div className="flex gap-2.5 mt-auto border-t border-white/5 pt-4 justify-between">
                            <Skeleton className="h-4 w-24 bg-card/80" />
                        </div>
                        <Skeleton className="h-10 w-full rounded-lg bg-card/80 mt-4" />
                    </div>
                ))}
            </div>
        </div>
    )
}
