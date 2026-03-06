"use server"

import { revalidatePath } from 'next/cache'
import prisma from './prisma'
import { getOrCreateTestUser } from './actions'

// Helper to get current user ID (mocked for now)
// In a real app, this would come from auth session
async function getCurrentUser() {
    // For demo, we assume the user is the freelancer by default if no sessions exist
    return getOrCreateTestUser('FREELANCER');
}

export async function getConversations() {
    const currentUser = await getCurrentUser();

    // Find all users the current user has messaged or received messages from
    const users = await prisma.user.findMany({
        where: {
            OR: [
                { messagesSent: { some: { receiverId: currentUser.id } } },
                { messagesReceived: { some: { senderId: currentUser.id } } }
            ]
        },
        include: {
            messagesSent: {
                where: { receiverId: currentUser.id },
                orderBy: { createdAt: 'desc' },
                take: 1
            },
            messagesReceived: {
                where: { senderId: currentUser.id },
                orderBy: { createdAt: 'desc' },
                take: 1
            }
        }
    });

    return users.map(u => {
        // Find latest message between currentUser and u
        const latestMsgs = [...u.messagesSent, ...u.messagesReceived].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        return {
            ...u,
            latestMessage: latestMsgs.length > 0 ? latestMsgs[0] : null
        };
    }).sort((a, b) => {
        if (!a.latestMessage) return 1;
        if (!b.latestMessage) return -1;
        return b.latestMessage.createdAt.getTime() - a.latestMessage.createdAt.getTime();
    });
}

export async function getMessages(otherUserId: string) {
    const currentUser = await getCurrentUser();

    return prisma.message.findMany({
        where: {
            OR: [
                { senderId: currentUser.id, receiverId: otherUserId },
                { senderId: otherUserId, receiverId: currentUser.id }
            ]
        },
        orderBy: {
            createdAt: 'asc'
        }
    });
}

export async function sendMessage(receiverId: string, content: string) {
    const currentUser = await getCurrentUser();

    const message = await prisma.message.create({
        data: {
            content,
            senderId: currentUser.id,
            receiverId
        }
    });

    revalidatePath('/messages');
    return message;
}
