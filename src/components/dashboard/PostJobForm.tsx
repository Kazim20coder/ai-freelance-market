"use client"

import { useState } from 'react'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"

import { createJob } from "@/lib/actions"
import { toast } from "sonner"

const formSchema = z.object({
    title: z.string().min(5, { message: "Title must be at least 5 characters." }),
    description: z.string().min(20, { message: "Description must be at least 20 characters." }),
    budget: z.string().min(1, { message: "Budget is required." }).refine(val => {
        const num = parseFloat(val);
        return !isNaN(num) && num >= 10;
    }, { message: "Budget must be a valid number and at least $10." }),
    skills: z.string().optional(),
})

export function PostJobForm() {
    const [isSubmitting, setIsSubmitting] = useState(false)

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            description: "",
            budget: "",
            skills: "",
        },
    })

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setIsSubmitting(true)
        try {
            const budgetNum = parseFloat(values.budget)

            const formData = new FormData()
            formData.append("title", values.title)
            formData.append("description", values.description)
            formData.append("budget", budgetNum.toString())
            if (values.skills) formData.append("skills", values.skills)

            await createJob(formData)
            toast.success('Job posted successfully!')
            form.reset()
        } catch (error) {
            toast.error('Failed to post the job.')
            console.error(error)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Card className="max-w-2xl mx-auto shadow-md">
            <CardHeader>
                <CardTitle className="text-2xl">Post a New AI Job</CardTitle>
                <CardDescription>Find top 1% AI talent for your next big project.</CardDescription>
            </CardHeader>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <CardContent className="space-y-6">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Job Title</FormLabel>
                                    <FormControl>
                                        <Input placeholder="e.g. Build a Generative AI Application" className="bg-muted/50" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="Describe your project requirements, scope, and timeline..."
                                            className="min-h-[150px] bg-muted/50"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="budget"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Budget ($)</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="5000" className="bg-muted/50" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="skills"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Required Skills (Optional)</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g. Next.js, OpenAI API" className="bg-muted/50" {...field} />
                                        </FormControl>
                                        <FormDescription>Comma separated</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" size="lg" className="w-full text-md" disabled={isSubmitting}>
                            {isSubmitting ? "Publishing..." : "Publish Job Post"}
                        </Button>
                    </CardFooter>
                </form>
            </Form>
        </Card>
    )
}
