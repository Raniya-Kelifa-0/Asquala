
"use client";

import { useState } from "react";
import { messages as initialMessages, users, user as currentUser } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import type { Message, User } from "@/lib/types";

export default function StudentMessagingPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [selectedConversation, setSelectedConversation] = useState<User | null>(null);
  const [newMessage, setNewMessage] = useState("");

  const conversationPartnerIds = new Set<string>();
  messages.forEach(msg => {
    if (msg.senderId === currentUser.id) {
      conversationPartnerIds.add(msg.recipientId);
    }
    if (msg.recipientId === currentUser.id) {
      conversationPartnerIds.add(msg.senderId);
    }
  });

  const teacherList = users.filter(user => user.role === 'teacher' && conversationPartnerIds.has(user.id));
  
  const handleSelectConversation = (user: User) => {
    setSelectedConversation(user);
  };

  const conversationMessages = selectedConversation 
    ? messages.filter(
        (msg) =>
          (msg.senderId === currentUser.id && msg.recipientId === selectedConversation.id) ||
          (msg.senderId === selectedConversation.id && msg.recipientId === currentUser.id)
      ).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
    : [];

  const handleSendMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    const message: Message = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      recipientId: selectedConversation.id,
      text: newMessage,
      timestamp: new Date(),
    };

    setMessages([...messages, message]);
    setNewMessage("");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Messaging</h1>
        <p className="text-muted-foreground">
          Communicate with your teachers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-6 h-[calc(100vh-12rem)]">
        <Card>
            <CardHeader>
                <CardTitle>Conversations</CardTitle>
                 <CardDescription>Select a teacher to message.</CardDescription>
            </CardHeader>
          <ScrollArea>
            <div className="space-y-2 p-4 pt-0">
              {teacherList.map((teacher) => (
                <button
                  key={teacher.id}
                  onClick={() => handleSelectConversation(teacher)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors",
                    selectedConversation?.id === teacher.id ? "bg-accent text-accent-foreground" : "hover:bg-muted"
                  )}
                >
                  <Avatar>
                    <AvatarImage src={teacher.avatarUrl} alt={teacher.name} data-ai-hint="user avatar" />
                    <AvatarFallback>{teacher.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{teacher.name}</p>
                    <p className="text-xs text-muted-foreground">{teacher.subjects?.join(', ')}</p>
                  </div>
                </button>
              ))}
              {teacherList.length === 0 && (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  No conversations started yet.
                </div>
              )}
            </div>
          </ScrollArea>
        </Card>

        <Card className="flex flex-col">
          {selectedConversation ? (
            <>
              <CardHeader className="flex flex-row items-center gap-4">
                <Avatar>
                  <AvatarImage src={selectedConversation.avatarUrl} alt={selectedConversation.name} data-ai-hint="user avatar" />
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
                          message.senderId === currentUser.id ? "justify-end" : "justify-start"
                        )}
                      >
                        {message.senderId !== currentUser.id && (
                           <Avatar className="h-8 w-8">
                             <AvatarImage src={selectedConversation.avatarUrl} data-ai-hint="user avatar" />
                             <AvatarFallback>{selectedConversation.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                           </Avatar>
                        )}
                        <div
                          className={cn(
                            "max-w-xs rounded-lg p-3",
                            message.senderId === currentUser.id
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
                  <form className="flex items-center gap-2" onSubmit={handleSendMessage}>
                    <Input 
                      placeholder={`Message ${selectedConversation.name}...`} 
                      className="flex-grow"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <Button type="submit" size="icon">
                      <Send className="h-4 w-4" />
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
