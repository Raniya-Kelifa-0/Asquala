
"use client";

import { useState, useEffect, useMemo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import type { Message, User } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const MessagingSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-6 h-[calc(100vh-12rem)]">
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </CardHeader>
      <CardContent className="space-y-2 p-4 pt-0">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-lg p-2">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
    <Card className="flex items-center justify-center">
      <p className="text-muted-foreground">Loading conversations...</p>
    </Card>
  </div>
);

export default function StudentMessagingPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedConversation, setSelectedConversation] = useState<User | null>(null);
  const [newMessage, setNewMessage] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("Authentication token not found.");
        setIsLoading(false);
        return;
      }

      try {
        const sessionRes = await fetch('/api/auth/session', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!sessionRes.ok) throw new Error('Session validation failed. Please log in again.');
        const { user: loggedInUser } = await sessionRes.json();
        
        if (!loggedInUser) throw new Error("Invalid token.");

        const userId = loggedInUser.id || loggedInUser.username;
        if (!userId) throw new Error("Invalid token.");

        const [usersRes, messagesRes] = await Promise.all([
          fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/messages', { headers: { 'Authorization': `Bearer ${token}` } }),
        ]);

        if (!usersRes.ok) throw new Error('Failed to fetch users.');
        if (!messagesRes.ok) throw new Error('Failed to fetch messages.');

        const usersData = await usersRes.json();
        const messagesData = await messagesRes.json();
        
        const loadedUsers = Array.isArray(usersData) ? usersData : (usersData.users || []);
        const loadedMessages = messagesData.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
        }));

        setAllUsers(loadedUsers);
        setMessages(loadedMessages);

        const foundUser = loadedUsers.find((u: User) => u.id === userId || u.username === userId);
        if (foundUser) {
          setCurrentUser(foundUser);
        } else {
          throw new Error("Could not identify current user.");
        }

      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const conversationPartners = useMemo(() => {
    if (!currentUser) return [];
    
    const partnerIds = new Set<string>();
    messages.forEach(msg => {
      if (msg.senderid === currentUser.id) partnerIds.add(msg.recipientid);
      if (msg.recipientid === currentUser.id) partnerIds.add(msg.senderid);
    });

    return allUsers.filter(user => user.role === 'teacher' && partnerIds.has(user.id));
  }, [messages, currentUser, allUsers]);

  const conversationMessages = useMemo(() => {
    if (!selectedConversation || !currentUser) return [];
    return messages.filter(
        (msg) =>
          (msg.senderid === currentUser.id && msg.recipientid === selectedConversation.id) ||
          (msg.senderid === selectedConversation.id && msg.recipientid === currentUser.id)
      ).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }, [messages, selectedConversation, currentUser]);

  const handleSendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newMessage.trim() || !selectedConversation || !currentUser) return;

    setIsSending(true);
    const token = localStorage.getItem("authToken");

    const tempId = `msg-${Date.now()}`;
    const optimisticMessage: Message = {
      id: tempId,
      senderid: currentUser.id,
      recipientid: selectedConversation.id,
      text: newMessage,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, optimisticMessage]);
    setNewMessage("");

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
            id: tempId,
            senderid: currentUser.id,
            recipientid: selectedConversation.id,
            text: newMessage.trim(),
            timestamp: new Date().toISOString()
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send message. Please try again.');
      }
      
      const savedMessage = await response.json();
      
      // Replace optimistic message with the real one from the server
      setMessages(prev => prev.map(msg => msg.id === tempId ? { ...savedMessage, timestamp: new Date(savedMessage.timestamp) } : msg));

    } catch (error) {
      console.error(error);
      setError('Could not send message.');
      // Remove optimistic message on failure
      setMessages(prev => prev.filter(msg => msg.id !== tempId));
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) return <MessagingSkeleton />;

  if (error) return (
    <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
    </Alert>
  );

  if (!currentUser) {
    return <MessagingSkeleton />; // Or a more specific "user not found" message
  }

  return (
    <div className="space-y-8">
      <div id="messaging-header">
        <h1 className="text-3xl font-bold font-headline">Messaging</h1>
        <p className="text-muted-foreground">
          Communicate with your teachers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-6 h-[calc(100vh-12rem)]">
        <Card id="conversations-list">
            <CardHeader>
                <CardTitle>Conversations</CardTitle>
                 <CardDescription>Select a teacher to message.</CardDescription>
            </CardHeader>
          <ScrollArea>
            <div className="space-y-2 p-4 pt-0">
              {conversationPartners.map((teacher) => (
                <button
                  key={teacher.id}
                  onClick={() => setSelectedConversation(teacher)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors",
                    selectedConversation?.id === teacher.id ? "bg-accent text-accent-foreground" : "hover:bg-muted"
                  )}
                >
                  <Avatar>
                    <AvatarImage src={teacher.avatarurl ?? undefined} alt={teacher.name} data-ai-hint="user avatar" />
                    <AvatarFallback>{teacher.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{teacher.name}</p>
                    <p className="text-xs text-muted-foreground">{Array.isArray(teacher.subjects) ? teacher.subjects.join(', ') : teacher.subjects}</p>
                  </div>
                </button>
              ))}
              {conversationPartners.length === 0 && (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  No conversations started yet.
                </div>
              )}
            </div>
          </ScrollArea>
        </Card>

        <Card id="chat-window" className="flex flex-col">
          {selectedConversation && currentUser ? (
            <>
              <CardHeader className="flex flex-row items-center gap-4">
                <Avatar>
                  <AvatarImage src={selectedConversation.avatarurl ?? undefined} alt={selectedConversation.name} data-ai-hint="user avatar" />
                  <AvatarFallback>{selectedConversation.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div>
                   <CardTitle>{selectedConversation.name}</CardTitle>
                   <CardDescription>{selectedConversation.role}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="flex-grow flex flex-col">
                <ScrollArea className="flex-grow p-4 -mx-4">
                  <div className="space-y-4">
                    {conversationMessages.map((message) => (
                      <div
                        key={message.id}
                        className={cn(
                          "flex items-end gap-2",
                          message.senderid === currentUser.id ? "justify-end" : "justify-start"
                        )}
                      >
                        {message.senderid !== currentUser.id && (
                           <Avatar className="h-8 w-8">
                             <AvatarImage src={selectedConversation.avatarurl ?? undefined} data-ai-hint="user avatar" />
                             <AvatarFallback>{selectedConversation.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                           </Avatar>
                        )}
                        <div
                          className={cn(
                            "max-w-xs rounded-lg p-3",
                            message.senderid === currentUser.id
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          )}
                        >
                          <p className="text-sm">{message.text}</p>
                          <p className="text-xs mt-1 opacity-75 text-right">{format(message.timestamp, 'p')}</p>
                        </div>
                      </div>
                    ))}
                    {conversationMessages.length === 0 && (
                      <div className="text-center text-muted-foreground py-16">
                        <p>No messages yet. Start the conversation!</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
                <div className="mt-auto pt-4">
                  <form id="message-form" className="flex items-center gap-2" onSubmit={handleSendMessage}>
                    <Input 
                      placeholder={`Message ${selectedConversation.name}...`} 
                      className="flex-grow"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      disabled={isSending}
                    />
                    <Button type="submit" size="icon" disabled={isSending}>
                      {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </Button>
                  </form>
                </div>
              </CardContent>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-center text-muted-foreground">
              <p>Select a teacher from the list to view the conversation.</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
