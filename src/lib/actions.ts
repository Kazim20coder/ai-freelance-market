"use server"

import { revalidatePath } from 'next/cache'
import prisma from './prisma'
import { extractSkills } from '@/utils/ai'

// Helper to get or create a default user of a specific role
export async function getOrCreateTestUser(role: 'CLIENT' | 'FREELANCER') {
    let user = await prisma.user.findFirst({ where: { role } })
    if (!user) {
        user = await prisma.user.create({
            data: {
                email: `${role.toLowerCase()}@test.com`,
                name: `Test ${role}`,
                role
            }
        })
    }
    return user
}

export async function createJob(formData: FormData) {
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const budget = parseFloat(formData.get('budget') as string)
    let skills = formData.get('skills') as string || null

    if (!title || !description || isNaN(budget)) {
        throw new Error('Missing required fields')
    }

    if (!skills) {
        skills = extractSkills(description);
        if (skills === '') skills = null;
    }

    const client = await getOrCreateTestUser('CLIENT')

    await prisma.project.create({
        data: {
            title,
            description,
            budget,
            skills,
            clientId: client.id
        }
    })

    revalidatePath('/dashboard')
}

export async function getJobs() {
    return prisma.project.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
            client: true,
            _count: {
                select: { proposals: true }
            }
        }
    })
}

export async function createProposal(projectId: string, formData: FormData) {
    const price = parseFloat(formData.get('price') as string)
    const coverLetter = formData.get('coverLetter') as string

    if (!coverLetter || isNaN(price)) {
        throw new Error('Missing required fields')
    }

    const freelancer = await getOrCreateTestUser('FREELANCER')

    const project = await prisma.project.findUnique({
        where: { id: projectId },
        select: { clientId: true, title: true }
    })

    if (!project) throw new Error("Project not found")

    await prisma.$transaction([
        prisma.proposal.create({
            data: {
                price,
                coverLetter,
                projectId,
                freelancerId: freelancer.id
            }
        }),
        prisma.message.create({
            data: {
                content: `Hi, I submitted a proposal for "${project.title}".\n\n${coverLetter}`,
                senderId: freelancer.id,
                receiverId: project.clientId
            }
        })
    ])

    revalidatePath('/dashboard')
}

export async function getUserProfile() {
    const user = await getOrCreateTestUser('FREELANCER') // Using FREELANCER as default persona for now
    return user
}

export async function getDashboardStats() {
    const user = await getOrCreateTestUser('FREELANCER')

    // Total projects available (open)
    const totalProjects = await prisma.project.count()

    // Active Bids for this freelancer
    const activeBids = await prisma.proposal.count({
        where: { freelancerId: user.id }
    })

    // Total earnings (Mock data, normally calculate from ACCEPTED/COMPLETED proposals)
    // For now we'll aggregate proposed prices as "Potential Earnings" just to show data
    const proposals = await prisma.proposal.findMany({
        where: { freelancerId: user.id },
        select: { price: true }
    })

    const potentialEarnings = proposals.reduce((acc, curr) => acc + curr.price, 0)

    return {
        totalProjects,
        activeBids,
        potentialEarnings
    }
}

export async function getClientProjects() {
    const client = await getOrCreateTestUser('CLIENT')
    return prisma.project.findMany({
        where: { clientId: client.id },
        orderBy: { createdAt: 'desc' },
        include: {
            proposals: {
                include: { freelancer: true }
            }
        }
    })
}

export async function updateJobStatus(projectId: string, status: string) {
    const project = await prisma.project.update({
        where: { id: projectId },
        data: { status },
        include: { proposals: true }
    })

    if (status === 'COMPLETED' && project.proposals.length > 0) {
        // Find accepted proposal or first proposal for mock purposes
        const acceptedProposal = project.proposals.find(p => p.status === 'ACCEPTED') || project.proposals[0];

        if (acceptedProposal) {
            await prisma.message.create({
                data: {
                    content: `Your project "${project.title}" has been marked as COMPLETED by the client! Great job! 🎉`,
                    senderId: project.clientId,
                    receiverId: acceptedProposal.freelancerId
                }
            })
            // Update Freelancer stats
            await prisma.user.update({
                where: { id: acceptedProposal.freelancerId },
                data: { completedJobs: { increment: 1 } }
            })
        }
    }

    revalidatePath('/projects')
    revalidatePath('/dashboard')
}
