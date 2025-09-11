
"use client";

import { useState } from "react";
import { messages as initialMessages, users, schoolStructure } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import type { Message, User } from "@/lib/types";

export default function TeacherMessagingPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [selectedConversation, setSelectedConversation] = useState<User | null>(null);
  const [newMessage, setNewMessage] = useState("");

  const currentTeacherId = 'user-2'; 
  const teacher = users.find(u => u.id === currentTeacherId);

  const studentList = users.filter(u => u.role === 'Student' && teacher?.classesTaught?.some(c => `${u.grade}${u.section}`.includes(c.replace(/\s/g, ''))));

  const handleSelectConversation = (user: User) => {
    setSelectedConversation(user);
  };
  
  const conversationMessages = selectedConversation 
    ? messages.filter(
        (msg) =>
          (msg.senderId === currentTeacherId && msg.recipientId === selectedConversation.id) ||
          (msg.senderId === selectedConversation.id && msg.recipientId === currentTeacherId)
      ).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
    : [];

  const handleSendMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    const message: Message = {
      id: `msg-${Date.now()}`,
      senderId: currentTeacherId,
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
          Communicate with your students and classes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-6 h-[calc(100vh-12rem)]">
        <Card>
            <CardHeader>
                <CardTitle>Conversations</CardTitle>
                 <CardDescription>Select a student to message.</CardDescription>
            </CardHeader>
          <ScrollArea>
            <div className="space-y-2 p-4 pt-0">
              {studentList.map((student) => (
                <button
                  key={student.id}
                  onClick={() => handleSelectConversation(student)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors",
                    selectedConversation?.id === student.id ? "bg-accent text-accent-foreground" : "hover:bg-muted"
                  )}
                >
                  <Avatar>
                    <AvatarImage src={student.avatarUrl} alt={student.name} data-ai-hint="user avatar" />
                    <AvatarFallback>{student.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{student.name}</p>
                    <p className="text-xs text-muted-foreground">{student.grade}, Section {student.section}</p>
                  </div>
                </button>
              ))}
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
                   <CardDescription>{selectedConversation.grade}, Section {selectedConversation.section}</CardDescription>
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
                          message.senderId === currentTeacherId ? "justify-end" : "justify-start"
                        )}
                      >
                        {message.senderId !== currentTeacherId && (
                           <Avatar className="h-8 w-8">
                             <AvatarImage src={selectedConversation.avatarUrl} data-ai-hint="user avatar" />
                             <AvatarFallback>{selectedConversation.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                           </Avatar>
                        )}
                        <div
                          className={cn(
                            "max-w-xs rounded-lg p-3",
                            message.senderId === currentTeacherId
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          )}
                        >
                          <p className="text-sm">{message.text}</p>
                          <p className="text-xs mt-1 opacity-75 text-right">{format(message.timestamp, 'p')}</p>
                        </div>
                      </div>
                    ))}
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
              <p>Select a student from the list to view the conversation.</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
