import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Bot, User } from 'lucide-react';
import { SourceReference } from './SourceReference';
import { cn } from '@/lib/utils';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
  isLoading?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ role, content, sources, isLoading }) => {
  const isAssistant = role === 'assistant';

  return (
    <div className={cn(
      "flex w-full gap-4 p-6 transition-all animate-in fade-in slide-in-from-bottom-2",
      isAssistant ? "bg-muted/20" : "bg-transparent"
    )}>
      <Avatar className={cn(
        "h-10 w-10 border",
        isAssistant ? "bg-primary text-primary-foreground border-primary" : "bg-background border-input"
      )}>
        <AvatarFallback>
          {isAssistant ? <Bot className="h-5 w-5" /> : <User className="h-5 w-5" />}
        </AvatarFallback>
      </Avatar>

      <div className="flex flex-col gap-3 flex-1 max-w-3xl">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold tracking-tight">
            {isAssistant ? 'DocuQuery AI' : 'You'}
          </span>
          {isLoading && <span className="text-xs text-muted-foreground animate-pulse">Thinking...</span>}
        </div>
        
        <div className="text-base leading-relaxed text-foreground/90 whitespace-pre-wrap">
          {content || (isLoading ? "..." : "")}
        </div>

        {sources && sources.length > 0 && (
          <div className="mt-4 space-y-3">
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest border-b pb-1">
              Source References
            </h4>
            <div className="grid gap-3">
              {sources.map((source, idx) => (
                <SourceReference key={idx} content={source} index={idx} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};