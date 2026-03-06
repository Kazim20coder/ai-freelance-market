import { getConversations, getMessages } from "@/lib/chatActions"
import { ChatInterface } from "@/components/chat/ChatInterface"
import { getOrCreateTestUser } from "@/lib/actions"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { User, MessageCircle } from "lucide-react"

export default async function MessagesPage({
    searchParams
}: {
    searchParams: { userId?: string }
}) {
    const currentUser = await getOrCreateTestUser('FREELANCER')
    const conversations = await getConversations()
    const selectedUserId = searchParams.userId || (conversations.length > 0 ? conversations[0].id : null)

    let messages: any[] = []
    let selectedUser = null

    if (selectedUserId) {
        messages = await getMessages(selectedUserId)
        selectedUser = conversations.find(c => c.id === selectedUserId)
    }

    return (
        <div className="container mx-auto py-10 px-4 h-screen max-h-screen">
            <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
                <MessageCircle className="h-8 w-8 text-primary" />
                Messages
            </h1>

            <div className="grid md:grid-cols-3 gap-6 h-[70vh]">
                {/* Conversation List */}
                <div className="border rounded-lg bg-card shadow-sm overflow-hidden flex flex-col">
                    <div className="p-4 border-b bg-muted/30 font-semibold bg-background">Conversations</div>
                    <div className="overflow-y-auto flex-1 p-2">
                        {conversations.length === 0 ? (
                            <div className="p-4 text-center text-muted-foreground text-sm">
                                No conversations yet
                            </div>
                        ) : (
                            conversations.map((user) => (
                                <a
                                    key={user.id}
                                    href={`/messages?userId=${user.id}`}
                                    className={`flex items-center gap-3 p-3 rounded-md transition-colors ${selectedUserId === user.id ? 'bg-primary/10 hover:bg-primary/20' : 'hover:bg-muted'
                                        }`}
                                >
                                    <Avatar>
                                        <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                                    </Avatar>
                                    <div className="overflow-hidden">
                                        <div className="font-medium truncate">{user.name || user.email}</div>
                                        {user.latestMessage && (
                                            <div className="text-xs text-muted-foreground truncate opacity-80">
                                                {user.latestMessage.senderId === currentUser.id ? 'You: ' : ''}
                                                {user.latestMessage.content}
                                            </div>
                                        )}
                                    </div>
                                </a>
                            ))
                        )}
                    </div>
                </div>

                {/* Chat Area */}
                <div className="md:col-span-2">
                    {selectedUserId && selectedUser ? (
                        <ChatInterface
                            currentUserId={currentUser.id}
                            otherUserId={selectedUserId}
                            otherUserName={selectedUser.name || selectedUser.email}
                            initialMessages={messages}
                        />
                    ) : (
                        <div className="h-full border rounded-lg bg-card shadow-sm flex items-center justify-center flex-col text-muted-foreground">
                            <MessageCircle className="h-16 w-16 mb-4 opacity-20" />
                            <p>Select a conversation to start chatting</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
