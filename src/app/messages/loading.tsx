import { Skeleton } from "@/components/ui/skeleton"

export default function MessagesLoading() {
    return (
        <div className="container mx-auto py-10 px-4 h-screen max-h-screen">
            <Skeleton className="h-10 w-48 mb-6 bg-card/60" />

            <div className="grid md:grid-cols-3 gap-6 h-[70vh]">
                {/* Conversation List Skeleton */}
                <div className="border border-white/10 rounded-xl bg-card/40 backdrop-blur-xl shadow-lg overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-white/10 bg-black/20">
                        <Skeleton className="h-6 w-32 bg-card/80" />
                    </div>
                    <div className="p-4 space-y-4 flex-1">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="flex gap-3 items-center">
                                <Skeleton className="h-10 w-10 rounded-full shrink-0 bg-card/80" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-4 w-3/4 bg-card/80" />
                                    <Skeleton className="h-3 w-1/2 bg-card/80" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Chat Area Skeleton */}
                <div className="md:col-span-2 border border-white/10 rounded-xl bg-card/40 backdrop-blur-xl shadow-lg flex flex-col h-full">
                    <div className="p-4 border-b border-white/10 bg-black/20 flex gap-3 items-center">
                        <Skeleton className="h-10 w-10 rounded-full bg-card/80" />
                        <div className="space-y-2">
                            <Skeleton className="h-5 w-32 bg-card/80" />
                            <Skeleton className="h-3 w-16 bg-card/80" />
                        </div>
                    </div>

                    <div className="flex-1 p-6 flex flex-col justify-end space-y-6">
                        <div className="flex justify-start">
                            <Skeleton className="h-16 w-64 rounded-2xl rounded-tl-sm bg-card/80" />
                        </div>
                        <div className="flex justify-end">
                            <Skeleton className="h-12 w-48 rounded-2xl rounded-tr-sm bg-primary/20" />
                        </div>
                        <div className="flex justify-start">
                            <Skeleton className="h-20 w-72 rounded-2xl rounded-tl-sm bg-card/80" />
                        </div>
                        <div className="flex justify-end">
                            <Skeleton className="h-16 w-64 rounded-2xl rounded-tr-sm bg-primary/20" />
                        </div>
                    </div>

                    <div className="p-4 border-t border-white/10 bg-black/20">
                        <div className="flex gap-2 h-14">
                            <Skeleton className="flex-1 rounded-full bg-card/80" />
                            <Skeleton className="h-14 w-14 rounded-full bg-primary/20 shrink-0" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
