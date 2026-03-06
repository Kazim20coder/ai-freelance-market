import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900">
      <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
        Welcome to <span className="text-primary dark:text-primary">AI Freelance</span>
      </h1>
      <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl">
        The exclusive marketplace connecting premium AI talent with cutting-edge software projects.
      </p>
      <div className="flex gap-4">
        <Link href="/dashboard">
          <Button size="lg" className="text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-all">Launch Dashboard</Button>
        </Link>
        <Link href="/messages">
          <Button variant="outline" size="lg" className="text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-all">Messages</Button>
        </Link>
      </div>
    </div>
  )
}
