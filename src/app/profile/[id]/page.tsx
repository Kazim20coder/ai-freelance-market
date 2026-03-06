import { notFound } from "next/navigation"
import prisma from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Star, Briefcase, Mail, MapPin, Calendar, ExternalLink, Sparkles } from "lucide-react"

async function getUser(id: string) {
    const user = await prisma.user.findUnique({
        where: { id },
        include: {
            projects: true,
            proposals: true,
        }
    })
    return user
}

export default async function ProfilePage({ params }: { params: { id: string } }) {
    const user = await getUser(params.id)

    if (!user) {
        notFound()
    }

    const joinedDate = new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

    // Mock portfolio images for the gallery
    const portfolioImages = [
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=600",
        "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=600",
        "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=600",
        "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&q=80&w=600"
    ]

    return (
        <div className="container mx-auto py-10 px-4 max-w-5xl">
            {/* Header Profile Section */}
            <div className="relative rounded-3xl overflow-hidden mb-8 shadow-2xl border border-white/10">
                <div className="h-48 bg-gradient-to-r from-primary/40 via-blue-500/40 to-purple-600/40 backdrop-blur-3xl absolute inset-0 z-0"></div>
                <div className="relative z-10 pt-20 px-8 pb-8 flex flex-col md:flex-row gap-8 items-start md:items-end bg-card/60 backdrop-blur-sm mt-12">
                    <Avatar className="w-32 h-32 border-4 border-background shadow-xl rounded-2xl">
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} />
                        <AvatarFallback className="text-4xl rounded-2xl bg-primary/20 text-primary">{user.name?.charAt(0) || "U"}</AvatarFallback>
                    </Avatar>

                    <div className="flex-1 space-y-2">
                        <h1 className="text-4xl font-extrabold text-foreground">{user.name || "Anonymous User"}</h1>
                        <div className="flex items-center gap-4 text-muted-foreground font-medium flex-wrap">
                            <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> {user.role === 'FREELANCER' ? 'Professional Freelancer' : 'Client'}</span>
                            <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> Global</span>
                            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Joined {joinedDate}</span>
                        </div>
                    </div>

                    <div className="flex flex-col items-center justify-center bg-black/40 backdrop-blur-md rounded-2xl p-4 border border-white/5 min-w-[140px]">
                        <div className="flex items-center gap-1 text-yellow-400 mb-1">
                            <Star className="w-6 h-6 fill-current" />
                            <span className="text-3xl font-bold">{user.rating.toFixed(1)}</span>
                        </div>
                        <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Rating</span>
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Left Column - Details */}
                <div className="space-y-8 md:col-span-1">
                    <Card className="bg-card/40 backdrop-blur-xl border-white/10">
                        <CardHeader>
                            <CardTitle className="text-lg">About Me</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground leading-relaxed text-sm">
                                {user.bio || "This user hasn't written a biography yet. They prefer to let their work speak for itself."}
                            </p>

                            <div className="mt-6 pt-6 border-t border-white/5 space-y-4">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-muted-foreground">Completed Jobs</span>
                                    <span className="font-bold text-foreground">{user.completedJobs}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-muted-foreground">Active Proposals</span>
                                    <span className="font-bold text-foreground">{user.proposals.length}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-card/40 backdrop-blur-xl border-white/10">
                        <CardHeader>
                            <CardTitle className="text-lg">Contact & Links</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <a href={`mailto:${user.email}`} className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors">
                                <span className="bg-primary/10 p-2 rounded-lg text-primary"><Mail className="w-4 h-4" /></span>
                                {user.email}
                            </a>
                            {user.portfolio && (
                                <a href={user.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-muted-foreground hover:text-blue-400 transition-colors">
                                    <span className="bg-blue-500/10 p-2 rounded-lg text-blue-400"><ExternalLink className="w-4 h-4" /></span>
                                    Portfolio Website
                                </a>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column - Portfolio Gallery & Activity */}
                <div className="md:col-span-2 space-y-8">
                    {user.role === 'FREELANCER' && (
                        <Card className="bg-card/40 backdrop-blur-xl border-white/10 overflow-hidden">
                            <CardHeader>
                                <CardTitle className="text-2xl font-bold flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-primary" />
                                    Portfolio Gallery
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 gap-4">
                                    {portfolioImages.map((src, idx) => (
                                        <div key={idx} className="group overflow-hidden rounded-xl border border-white/5 relative aspect-video bg-black/20">
                                            <img
                                                src={src}
                                                alt={`Portfolio item ${idx + 1}`}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                                                <span className="text-white font-medium text-sm">Project Showcase {idx + 1}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    )
}
