"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getClientProjects, updateJobStatus } from "@/lib/actions"
import { toast } from "sonner"
import { Briefcase, CheckCircle2, Clock, PlayCircle } from "lucide-react"

export default function ProjectsPage() {
    const [projects, setProjects] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const fetchProjects = async () => {
        try {
            const data = await getClientProjects()
            setProjects(data)
        } catch (error) {
            console.error("Failed to fetch projects")
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchProjects()
    }, [])

    const handleStatusChange = async (projectId: string, newStatus: string) => {
        try {
            await updateJobStatus(projectId, newStatus)
            toast.success(`Project status updated to ${newStatus}`)
            if (newStatus === "COMPLETED") {
                toast.success("Freelancer notified of completion!")
            }
            fetchProjects()
        } catch (error) {
            toast.error("Failed to update status")
        }
    }

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    }

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'COMPLETED': return <CheckCircle2 className="w-4 h-4 text-green-400" />
            case 'IN_PROGRESS': return <PlayCircle className="w-4 h-4 text-blue-400" />
            default: return <Clock className="w-4 h-4 text-yellow-400" />
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'COMPLETED': return 'bg-green-500/10 text-green-400 border-green-500/20'
            case 'IN_PROGRESS': return 'bg-blue-500/10 text-blue-400 border-blue-500/20'
            default: return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
        }
    }

    if (isLoading) {
        return <div className="container mx-auto py-10 px-4 h-screen max-h-screen text-center"><p className="text-muted-foreground mt-20">Loading your projects...</p></div>
    }

    return (
        <div className="container mx-auto py-10 px-4 max-w-6xl">
            <h1 className="text-4xl font-extrabold tracking-tight mb-8 flex items-center gap-3">
                <Briefcase className="w-8 h-8 text-primary" />
                <span>My Posted Projects</span>
            </h1>

            {projects.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 bg-card/20 backdrop-blur-sm border border-white/5 rounded-3xl text-center">
                    <Briefcase className="w-16 h-16 text-muted-foreground/30 mb-4" />
                    <p className="text-muted-foreground text-xl font-medium">You haven't posted any projects yet.</p>
                </div>
            ) : (
                <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid gap-6">
                    {projects.map((project) => (
                        <motion.div key={project.id} variants={itemVariants as any}>
                            <Card className="bg-card/40 backdrop-blur-xl border-white/10 hover:bg-card/60 transition-colors shadow-lg overflow-hidden group">
                                <CardHeader className="flex flex-row items-start justify-between bg-black/20 pb-4 border-b border-white/5">
                                    <div className="space-y-1">
                                        <CardTitle className="text-xl group-hover:text-primary transition-colors">{project.title}</CardTitle>
                                        <div className="text-sm text-muted-foreground flex items-center gap-2">
                                            Posted on {new Date(project.createdAt).toLocaleDateString()}
                                            <span className="w-1 h-1 rounded-full bg-white/20"></span>
                                            ${project.budget} Budget
                                        </div>
                                    </div>
                                    <Badge variant="outline" className={`capitalize px-3 py-1 flex items-center gap-2 ${getStatusColor(project.status)}`}>
                                        {getStatusIcon(project.status)}
                                        {project.status.replace('_', ' ')}
                                    </Badge>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
                                        <div className="space-y-2 flex-1">
                                            <p className="text-sm text-foreground/80 line-clamp-2">{project.description}</p>
                                            <p className="text-xs font-medium text-muted-foreground bg-white/5 w-fit px-2 py-1 rounded">
                                                {project.proposals.length} Proposals Received
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-3 w-full md:w-auto bg-black/20 p-2 rounded-xl border border-white/5">
                                            <span className="text-sm font-medium text-muted-foreground whitespace-nowrap px-2">Change Status:</span>
                                            <Select
                                                defaultValue={project.status}
                                                onValueChange={(val: string) => handleStatusChange(project.id, val)}
                                            >
                                                <SelectTrigger className="w-[160px] bg-card border-white/10">
                                                    <SelectValue placeholder="Status" />
                                                </SelectTrigger>
                                                <SelectContent className="bg-card/90 backdrop-blur-2xl border-white/10">
                                                    <SelectItem value="OPEN">Open</SelectItem>
                                                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                                    <SelectItem value="COMPLETED">Completed</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </motion.div>
            )}
        </div>
    )
}
