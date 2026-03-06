"use client"

import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, DollarSign, Sparkles, Search, Filter, Percent } from 'lucide-react'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { createProposal } from "@/lib/actions"
import { calculateMatchScore } from "@/utils/ai"
import { toast } from "sonner"

type Job = {
    id: string
    title: string
    description: string
    skills: string | null
    budget: number
    createdAt: Date
    client: { name: string | null }
    _count: { proposals: number }
}

const proposalSchema = z.object({
    price: z.string().min(1, { message: "Price is required." }).refine(val => {
        const num = parseFloat(val);
        return !isNaN(num) && num > 0;
    }, { message: "Price must be a valid number greater than 0." }),
    coverLetter: z.string().min(10, { message: "Cover letter must be at least 10 characters." }),
})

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

export function JobBoard({ jobs }: { jobs: Job[] }) {
    const [selectedJob, setSelectedJob] = useState<Job | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [budgetFilter, setBudgetFilter] = useState('')

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300)
        return () => clearTimeout(timer)
    }, [searchQuery])

    const freelancerSkills = ['React', 'Next.js', 'Node.js', 'TypeScript', 'AI', 'Python'];

    const form = useForm<z.infer<typeof proposalSchema>>({
        resolver: zodResolver(proposalSchema),
        defaultValues: { price: "", coverLetter: "" },
    })

    const filteredJobs = useMemo(() => {
        return jobs.filter(job => {
            const matchesSearch = job.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
                job.description.toLowerCase().includes(debouncedSearch.toLowerCase())
            const matchesBudget = budgetFilter ? job.budget >= parseInt(budgetFilter) : true
            return matchesSearch && matchesBudget
        })
    }, [jobs, debouncedSearch, budgetFilter])

    const recommendedJobs = filteredJobs.filter(job => {
        if (!job.skills) return false;
        const jobSkills = job.skills.split(',').map(s => s.trim().toLowerCase());
        return freelancerSkills.some(fs => jobSkills.includes(fs.toLowerCase()));
    });

    const otherJobs = filteredJobs.filter(job => !recommendedJobs.includes(job));

    const handleSelectJob = (job: Job) => {
        form.reset({
            price: job.budget.toString(),
            coverLetter: "",
        })
        setSelectedJob(job)
    }

    async function onSubmit(values: z.infer<typeof proposalSchema>) {
        if (!selectedJob) return
        setIsSubmitting(true)
        try {
            const priceNum = parseFloat(values.price)

            const formData = new FormData()
            formData.append("price", priceNum.toString())
            formData.append("coverLetter", values.coverLetter)

            await createProposal(selectedJob.id, formData)
            toast.success('Proposal submitted successfully! Client has been messaged.')
            setSelectedJob(null)
        } catch (error) {
            toast.error('Failed to submit proposal.')
            console.error(error)
        } finally {
            setIsSubmitting(false)
        }
    }

    const JobCard = ({ job, isRecommended }: { job: Job, isRecommended?: boolean }) => (
        <motion.div variants={itemVariants as any} className="h-full">
            <Card className={`h-full border-white/10 bg-card/40 backdrop-blur-xl transition-all flex flex-col group hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(168,85,247,0.15)] ${isRecommended ? 'border-primary/30 bg-primary/5' : ''}`}>
                <CardHeader>
                    <div className="flex justify-between items-start gap-4">
                        <div className="flex flex-col gap-2">
                            <CardTitle className="leading-tight text-lg group-hover:text-primary transition-colors">{job.title}</CardTitle>
                            <Badge variant="outline" className={`w-fit font-semibold bg-black/40 ${calculateMatchScore(freelancerSkills, job.skills) >= 50 ? 'border-green-500/30 text-green-400' : 'border-blue-500/30 text-blue-400'}`}>
                                <Percent className="w-3 h-3 mr-1" /> AI Match: {calculateMatchScore(freelancerSkills, job.skills)}%
                            </Badge>
                        </div>
                        <Badge variant="outline" className="whitespace-nowrap bg-green-500/10 text-green-400 border-green-500/20 font-bold px-3 py-1 text-sm shadow-[0_0_10px_rgba(34,197,94,0.1)]">
                            <DollarSign className="w-3.5 h-3.5 mr-0.5" />
                            {job.budget}
                        </Badge>
                    </div>
                    <CardDescription className="pt-2 text-xs">
                        Posted {new Date(job.createdAt).toLocaleDateString()} by <span className="text-foreground/80">{job.client.name || 'Anonymous client'}</span>
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                        {job.description}
                    </p>
                    {job.skills && (
                        <div className="flex flex-wrap gap-2 mb-4">
                            {job.skills.split(',').map((skill, index) => {
                                const s = skill.trim();
                                const isMatch = freelancerSkills.some(fs => fs.toLowerCase() === s.toLowerCase());
                                return (
                                    <Badge key={index} variant={isMatch ? "default" : "secondary"} className={`text-xs ${isMatch ? 'bg-primary/20 text-primary hover:bg-primary/30' : 'bg-white/5 text-muted-foreground'}`}>
                                        {s}
                                    </Badge>
                                )
                            })}
                        </div>
                    )}
                    <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between mt-auto">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                            <Users className="w-4 h-4 text-blue-400" />
                            <span>{job._count.proposals} Proposals</span>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="pt-4 border-t border-white/5">
                    <Button className="w-full bg-primary/90 hover:bg-primary shadow-lg shadow-primary/20 transition-all font-semibold" onClick={() => handleSelectJob(job)}>
                        Submit Proposal
                    </Button>
                </CardFooter>
            </Card>
        </motion.div>
    )

    return (
        <div className="space-y-10">
            {/* Search and Filter Section */}
            <div className="flex flex-col md:flex-row gap-4 bg-card/40 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-lg">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search jobs by title or description..."
                        className="pl-9 bg-black/20 border-white/10 focus-visible:ring-primary h-11"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="relative w-full md:w-48 shrink-0">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        type="number"
                        placeholder="Min Budget ($)"
                        className="pl-9 bg-black/20 border-white/10 focus-visible:ring-primary h-11"
                        value={budgetFilter}
                        onChange={(e) => setBudgetFilter(e.target.value)}
                    />
                </div>
            </div>

            <AnimatePresence mode="popLayout">
                {recommendedJobs.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8"
                    >
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                            <Sparkles className="w-6 h-6 text-primary" />
                            <span className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">Recommended for You</span>
                        </h2>
                        <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {recommendedJobs.map((job) => <JobCard key={job.id} job={job} isRecommended />)}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
            >
                <h2 className="text-2xl font-bold mb-6">Explore Jobs</h2>

                <motion.div layout variants={containerVariants} initial="hidden" animate="show" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <AnimatePresence>
                        {otherJobs.length === 0 && recommendedJobs.length === 0 ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="col-span-full flex flex-col items-center justify-center py-20 bg-card/20 backdrop-blur-sm border border-white/5 rounded-2xl text-center">
                                <Sparkles className="w-12 h-12 text-muted-foreground/30 mb-4" />
                                <p className="text-muted-foreground text-lg">No jobs found matching your criteria.</p>
                            </motion.div>
                        ) : (
                            otherJobs.map((job) => <JobCard key={job.id} job={job} />)
                        )}
                    </AnimatePresence>
                </motion.div>
            </motion.div>

            <Dialog open={!!selectedJob} onOpenChange={(open) => !open && setSelectedJob(null)}>
                <DialogContent className="sm:max-w-[500px] bg-card/80 backdrop-blur-2xl border-white/10 shadow-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-2xl">Submit Proposal</DialogTitle>
                        <DialogDescription className="text-base pt-2">
                            Offer your services for: <strong className="text-primary font-semibold">{selectedJob?.title}</strong>
                        </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
                            <FormField
                                control={form.control}
                                name="price"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-foreground/90">Your Bid Price ($)</FormLabel>
                                        <FormControl>
                                            <Input type="number" className="bg-black/20 border-white/10 focus-visible:ring-primary backdrop-blur-sm" placeholder="e.g. 500" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="coverLetter"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-foreground/90">Cover Letter</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="Why are you the best fit for this project? Include your relevant experience."
                                                className="min-h-[150px] bg-black/20 border-white/10 focus-visible:ring-primary backdrop-blur-sm resize-none"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <DialogFooter className="pt-2">
                                <Button type="button" variant="ghost" className="hover:bg-white/5" onClick={() => setSelectedJob(null)}>Cancel</Button>
                                <Button type="submit" className="bg-primary hover:bg-primary/90" disabled={isSubmitting}>
                                    {isSubmitting ? 'Submitting...' : 'Send Proposal'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
