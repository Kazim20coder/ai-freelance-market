"use client"

import { useState, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { Send, User as UserIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { sendMessage } from "@/lib/chatActions"

type Message = {
    id: string
    content: string
    createdAt: Date
    senderId: string
    receiverId: string
}

type ChatProps = {
    currentUserId: string
    otherUserId: string
    otherUserName: string
    initialMessages: Message[]
}

export function ChatInterface({ currentUserId, otherUserId, otherUserName, initialMessages }: ChatProps) {
    const [messages, setMessages] = useState<Message[]>(initialMessages)
    const [newMessage, setNewMessage] = useState("")
    const [isSending, setIsSending] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" })
        }
    }, [messages])

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newMessage.trim() || isSending) return

        const content = newMessage
        setNewMessage("")
        setIsSending(true)

        // Optimistic update
        const tempId = `temp-${Date.now()}`
        const newMsg: Message = {
            id: tempId,
            content,
            createdAt: new Date(),
            senderId: currentUserId,
            receiverId: otherUserId
        }

        setMessages(prev => [...prev, newMsg])

        try {
            // Server action
            const appendedMessage = await sendMessage(otherUserId, content)

            // Re-sync with server id
            setMessages(prev => prev.map(m => m.id === tempId ? appendedMessage : m))
        } catch (error) {
            console.error("Failed to send message:", error)
            // Rollback optimistic update
            setMessages(prev => prev.filter(m => m.id !== tempId))
        } finally {
            setIsSending(false)
        }
    }

    return (
        <div className="flex flex-col h-[600px] border border-white/10 rounded-2xl bg-card/40 backdrop-blur-2xl shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-white/10 bg-black/20 flex items-center gap-3">
                <Avatar className="ring-2 ring-primary/20">
                    <AvatarFallback className="bg-primary/20 text-primary"><UserIcon className="h-5 w-5" /></AvatarFallback>
                </Avatar>
                <div>
                    <h3 className="font-semibold text-foreground/90">{otherUserName}</h3>
                    <p className="text-xs text-primary font-medium flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                        Active now
                    </p>
                </div>
            </div>

            <ScrollArea className="flex-1 p-4">
                <div className="space-y-6 flex flex-col justify-end pt-4 pb-2">
                    {messages.length === 0 ? (
                        <div className="text-center flex flex-col items-center justify-center text-muted-foreground py-10 h-full">
                            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                                <Send className="w-8 h-8 text-primary/50 ml-1" />
                            </div>
                            <p className="text-lg">No messages yet.</p>
                            <p className="text-sm opacity-70">Say hello to start the conversation!</p>
                        </div>
                    ) : (
                        messages.map((message) => {
                            const isMe = message.senderId === currentUserId
                            return (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                                    key={message.id}
                                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[80%] px-4 py-2.5 shadow-md ${isMe ? 'bg-primary text-primary-foreground rounded-2xl rounded-tr-sm' : 'bg-white/10 text-foreground border border-white/5 rounded-2xl rounded-tl-sm'
                                            }`}
                                    >
                                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                        <span className={`text-[10px] mt-1 block ${isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                                            {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </motion.div>
                            )
                        })
                    )}
                    <div ref={scrollRef} />
                </div>
            </ScrollArea>

            <div className="p-4 border-t border-white/10 bg-black/20">
                <form onSubmit={handleSend} className="flex gap-2 relative">
                    <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        className="flex-1 bg-black/40 border-white/10 focus-visible:ring-primary backdrop-blur-md rounded-full px-5 py-6"
                        disabled={isSending}
                    />
                    <Button type="submit" size="icon" className="rounded-full h-12 w-12 shrink-0 shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 transition-all absolute right-1 top-0 bottom-0 my-auto" disabled={!newMessage.trim() || isSending}>
                        <Send className="h-5 w-5" />
                        <span className="sr-only">Send</span>
                    </Button>
                </form>
            </div>
        </div>
    )
}
