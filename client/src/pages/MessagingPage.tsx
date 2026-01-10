import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, Send, Users, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";

interface User {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
}

interface Message {
    id: string;
    senderId: string;
    senderName: string;
    content: string;
    timestamp: string;
    isRead: boolean;
}

interface Conversation {
    userId: string;
    userName: string;
    userRole: string;
    lastMessage: string;
    lastMessageTime: string;
    unreadCount: number;
}

export default function MessagingPage() {
    const { toast } = useToast();
    const { user: currentUser } = useAuth();
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [messageText, setMessageText] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    const { data: conversations = [], isLoading: loadingConversations } = useQuery<Conversation[]>({
        queryKey: ["/api/messages/conversations"],
    });

    const { data: messages = [], isLoading: loadingMessages } = useQuery<Message[]>({
        queryKey: ["/api/messages", selectedUserId],
        enabled: !!selectedUserId,
        queryFn: async () => {
            const res = await fetch(`/api/messages/${selectedUserId}`, { credentials: 'include' });
            if (!res.ok) throw new Error('Failed to fetch');
            return res.json();
        },
    });

    const { data: allUsers = [] } = useQuery<User[]>({
        queryKey: ["/api/users"],
    });

    const sendMessageMutation = useMutation({
        mutationFn: async (data: { recipientId: string; content: string }) => {
            const res = await apiRequest("POST", "/api/messages/send", data);
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
            queryClient.invalidateQueries({ queryKey: ["/api/messages/conversations"] });
            setMessageText("");
        },
        onError: () => {
            toast({ title: "Error", description: "Failed to send message", variant: "destructive" });
        },
    });

    const handleSendMessage = () => {
        if (!selectedUserId || !messageText.trim()) return;

        sendMessageMutation.mutate({
            recipientId: selectedUserId,
            content: messageText.trim(),
        });
    };

    const filteredUsers = allUsers.filter(user =>
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.role.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const selectedConversation = conversations.find(c => c.userId === selectedUserId);

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <MessageSquare className="h-7 w-7" />
                    Messages
                </h1>
                <p className="text-muted-foreground">Internal messaging system</p>
            </div>

            <div className="grid grid-cols-12 gap-4 h-[calc(100vh-200px)]">
                {/* Conversations List */}
                <Card className="col-span-12 md:col-span-4 lg:col-span-3">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>Conversations</span>
                            <Badge variant="secondary">{conversations.length}</Badge>
                        </CardTitle>
                        <div className="relative mt-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search users..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <ScrollArea className="h-[calc(100vh-380px)]">
                            {loadingConversations ? (
                                <div className="p-4 space-y-3">
                                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                                </div>
                            ) : searchQuery ? (
                                <div className="space-y-1">
                                    {filteredUsers.map(user => (
                                        <button
                                            key={user.id}
                                            onClick={() => {
                                                setSelectedUserId(user.id);
                                                setSearchQuery("");
                                            }}
                                            className="w-full p-4 hover:bg-accent text-left transition-colors border-b"
                                        >
                                            <div className="flex items-center gap-3">
                                                <Avatar>
                                                    <AvatarFallback>
                                                        {user.firstName[0]}{user.lastName[0]}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium truncate">
                                                        {user.firstName} {user.lastName}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">{user.role}</p>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    {conversations.map(conv => (
                                        <button
                                            key={conv.userId}
                                            onClick={() => setSelectedUserId(conv.userId)}
                                            className={`w-full p-4 hover:bg-accent text-left transition-colors border-b ${selectedUserId === conv.userId ? 'bg-accent' : ''
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <Avatar>
                                                    <AvatarFallback>
                                                        {conv.userName.split(' ').map(n => n[0]).join('')}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between">
                                                        <p className="font-medium truncate">{conv.userName}</p>
                                                        {conv.unreadCount > 0 && (
                                                            <Badge variant="default" className="ml-2">
                                                                {conv.unreadCount}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground truncate">
                                                        {conv.lastMessage}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground mt-1">
                                                        {new Date(conv.lastMessageTime).toLocaleTimeString('en-IN', {
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </p>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Message Area */}
                <Card className="col-span-12 md:col-span-8 lg:col-span-9">
                    {selectedUserId ? (
                        <>
                            <CardHeader className="border-b">
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarFallback>
                                            {selectedConversation?.userName.split(' ').map(n => n[0]).join('') || 'U'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <CardTitle>{selectedConversation?.userName || 'User'}</CardTitle>
                                        <p className="text-sm text-muted-foreground">
                                            {selectedConversation?.userRole || 'User'}
                                        </p>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <ScrollArea className="h-[calc(100vh-480px)] p-4">
                                    {loadingMessages ? (
                                        <div className="space-y-3">
                                            {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-3/4" />)}
                                        </div>
                                    ) : messages.length > 0 ? (
                                        <div className="space-y-4">
                                            {messages.map(message => {
                                                const isSent = message.senderId === currentUser?.id;
                                                return (
                                                    <div
                                                        key={message.id}
                                                        className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
                                                    >
                                                        <div
                                                            className={`max-w-[70%] rounded-lg p-3 ${isSent
                                                                    ? 'bg-primary text-primary-foreground'
                                                                    : 'bg-muted'
                                                                }`}
                                                        >
                                                            <p>{message.content}</p>
                                                            <p className={`text-xs mt-1 ${isSent ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                                                                {new Date(message.timestamp).toLocaleString('en-IN', {
                                                                    hour: '2-digit',
                                                                    minute: '2-digit',
                                                                    day: '2-digit',
                                                                    month: 'short'
                                                                })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-muted-foreground">
                                            <div className="text-center">
                                                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                                <p>No messages yet</p>
                                                <p className="text-sm">Start the conversation!</p>
                                            </div>
                                        </div>
                                    )}
                                </ScrollArea>
                                <div className="p-4 border-t">
                                    <div className="flex gap-2">
                                        <Textarea
                                            placeholder="Type your message..."
                                            value={messageText}
                                            onChange={(e) => setMessageText(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleSendMessage();
                                                }
                                            }}
                                            rows={2}
                                            className="resize-none"
                                        />
                                        <Button
                                            onClick={handleSendMessage}
                                            disabled={!messageText.trim() || sendMessageMutation.isPending}
                                            size="icon"
                                            className="h-auto"
                                        >
                                            <Send className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </>
                    ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground">
                            <div className="text-center">
                                <Users className="h-16 w-16 mx-auto mb-4 opacity-50" />
                                <p className="text-lg font-medium">Select a conversation</p>
                                <p className="text-sm">Choose a user from the list to start messaging</p>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
