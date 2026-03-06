import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getJobs, getDashboardStats } from "@/lib/actions"
import { JobBoard } from "@/components/dashboard/JobBoard"
import { PostJobForm } from "@/components/dashboard/PostJobForm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Briefcase, DollarSign, Activity } from "lucide-react"

export default async function DashboardPage() {
  const jobs = await getJobs()
  const stats = await getDashboardStats()

  return (
    <div className="container mx-auto py-10 px-4">
      <h1 className="text-4xl font-extrabold tracking-tight mb-8 text-foreground/90">AI Freelance Dashboard</h1>

      <div className="grid gap-6 md:grid-cols-3 mb-10">
        <Card className="bg-card/40 backdrop-blur-xl border-white/10 shadow-lg hover:bg-card/60 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground/80">Total Projects</CardTitle>
            <Briefcase className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalProjects}</div>
            <p className="text-xs text-muted-foreground mt-1">Available on platform</p>
          </CardContent>
        </Card>
        <Card className="bg-card/40 backdrop-blur-xl border-white/10 shadow-lg hover:bg-card/60 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground/80">Potential Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-400">${stats.potentialEarnings.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">From submitted proposals</p>
          </CardContent>
        </Card>
        <Card className="bg-card/40 backdrop-blur-xl border-white/10 shadow-lg hover:bg-card/60 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground/80">Active Bids</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{stats.activeBids}</div>
            <p className="text-xs text-muted-foreground mt-1">Proposals you've sent</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="job-board" className="w-full">
        <TabsList className="mb-8 w-full max-w-md grid grid-cols-2 bg-black/20 border border-white/5 rounded-xl p-1 h-auto">
          <TabsTrigger value="job-board" className="rounded-lg py-2.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:shadow-none transition-all">Job Board</TabsTrigger>
          <TabsTrigger value="post-job" className="rounded-lg py-2.5 data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:shadow-none transition-all">Post a Job</TabsTrigger>
        </TabsList>

        <TabsContent value="job-board" className="mt-0 outline-none">
          <JobBoard jobs={jobs} />
        </TabsContent>

        <TabsContent value="post-job" className="mt-0 outline-none">
          <PostJobForm />
        </TabsContent>
      </Tabs>
    </div>
  )
}
