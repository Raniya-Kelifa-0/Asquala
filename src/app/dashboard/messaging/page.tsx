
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
import type { Message } from "@/lib/types";

export default function StudentMessagingPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);

  // For students, we'll just show one conversation thread with their homeroom teacher.
  const homeroomTeacher = users.find(u => u.name === currentUser.homeroomTeacher);
  const conversationPartner = homeroomTeacher;

  const conversationMessages = messages.filter(
    (msg) =>
      (msg.senderId === currentUser.id && msg.recipientId === conversationPartner?.id) ||
      (msg.senderId === conversationPartner?.id && msg.recipientId === currentUser.id)
  ).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

  return (
    <div className="space-y-8">
       <div>
        <h1 className="text-3xl font-bold font-headline">Messaging</h1>
        <p className="text-muted-foreground">
          Communicate with your teachers.
        </p>
      </div>

       <Card className="h-[calc(100vh-12rem)]">
          <CardHeader className="flex flex-row items-center gap-4">
              <Avatar>
                <AvatarImage src={conversationPartner?.avatarUrl} alt={conversationPartner?.name} data-ai-hint="user avatar" />
                <AvatarFallback>{conversationPartner?.name?.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle>{conversationPartner?.name}</CardTitle>
                <CardDescription>Homeroom Teacher</CardDescription>
              </div>
          </CardHeader>
          <CardContent className="h-full flex flex-col">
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
                        <AvatarImage src={conversationPartner?.avatarUrl} data-ai-hint="user avatar" />
                        <AvatarFallback>{conversationPartner?.name?.split(' ').map(n => n[0]).join('')}</AvatarFallback>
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
              <form className="flex items-center gap-2">
                <Input placeholder="Type your message..." className="flex-grow" />
                <Button type="submit" size="icon">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
    </div>
  );
}
