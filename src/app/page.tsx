"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Header } from '@/components/DocuQuery/Header';
import { FileUpload } from '@/components/DocuQuery/FileUpload';
import { ChatMessage } from '@/components/DocuQuery/ChatMessage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, FileText, Info, Trash2, ArrowRight } from 'lucide-react';
import { semanticDocumentRetrieval } from '@/ai/flows/semantic-document-retrieval';
import { contextualAnswerGeneration } from '@/ai/flows/contextual-answer-generation';
import { chunkText } from '@/lib/pdf-utils';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
  isLoading?: boolean;
}

export default function DocuQuery() {
  const [docText, setDocText] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isGenerating]);

  const handleFileProcessed = (text: string, name: string) => {
    setIsProcessing(true);
    // Simulate some indexing time for better UX feedback
    setTimeout(() => {
      setDocText(text);
      setFileName(name);
      setIsProcessing(false);
      setMessages([
        {
          role: 'assistant',
          content: `Document "${name}" indexed successfully! I've broken it down into searchable sections. What would you like to know about it?`
        }
      ]);
    }, 1000);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || !docText || isGenerating) return;

    const userQuestion = inputValue;
    setInputValue('');
    
    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: userQuestion }]);
    
    // Add temporary loading message
    setIsGenerating(true);

    try {
      // Step 1: Chunk the text
      const chunks = chunkText(docText);
      
      // Step 2: Semantic Retrieval
      const { relevantChunks } = await semanticDocumentRetrieval({
        question: userQuestion,
        documentChunks: chunks
      });

      // Step 3: Answer Generation
      const { answer } = await contextualAnswerGeneration({
        question: userQuestion,
        context: relevantChunks
      });

      setMessages(prev => [
        ...prev, 
        { 
          role: 'assistant', 
          content: answer, 
          sources: relevantChunks 
        }
      ]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [
        ...prev, 
        { 
          role: 'assistant', 
          content: "I'm sorry, I encountered an error while processing your request. Please try again." 
        }
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setDocText(null);
    setFileName(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground selection:bg-primary/20">
      <Header />

      <main className="flex-grow flex flex-col pt-20 pb-10 px-4 md:px-8">
        {!docText ? (
          <div className="flex-grow flex flex-col items-center justify-center max-w-4xl mx-auto w-full">
            <div className="text-center mb-10 space-y-4 animate-in fade-in slide-in-from-top-4 duration-700">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-2">
                <FileText className="w-3 h-3" />
                AI-Powered PDF Analysis
              </div>
              <h1 className="text-4xl md:text-6xl font-black tracking-tight text-foreground leading-[1.1]">
                Understand your documents <br />
                <span className="text-primary italic">instantly.</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-medium">
                Upload any PDF and ask natural language questions. DocuQuery uses RAG technology to find exact answers from your sources.
              </p>
            </div>
            
            <FileUpload onFileProcessed={handleFileProcessed} isProcessing={isProcessing} />

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
              {[
                { title: 'Semantic Search', desc: 'Finds context based on meaning, not just keywords.', icon: Info },
                { title: 'Grounded Answers', desc: 'Every response is backed by specific PDF segments.', icon: CheckCircle2 },
                { title: 'Smart Indexing', desc: 'Fast processing for large documents with automatic chunking.', icon: ArrowRight }
              ].map((feature, i) => (
                <div key={i} className="p-6 rounded-2xl bg-card border border-border/50 shadow-sm hover:shadow-md transition-all group">
                  <div className="p-2 w-fit rounded-lg bg-primary/5 text-primary mb-4 group-hover:bg-primary group-hover:text-white transition-colors">
                    <feature.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-grow flex flex-col max-w-5xl mx-auto w-full h-[calc(100vh-12rem)]">
            <div className="flex items-center justify-between mb-4 px-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-bold text-sm leading-tight">{fileName}</h2>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Active Document</p>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearChat}
                className="text-muted-foreground hover:text-destructive flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">Reset Workspace</span>
              </Button>
            </div>

            <div className="flex-grow relative bg-card rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col">
              <ScrollArea className="flex-grow">
                <div className="flex flex-col">
                  {messages.map((msg, i) => (
                    <ChatMessage 
                      key={i} 
                      role={msg.role} 
                      content={msg.content} 
                      sources={msg.sources}
                    />
                  ))}
                  {isGenerating && (
                    <ChatMessage 
                      role="assistant" 
                      content="" 
                      isLoading={true} 
                    />
                  )}
                  <div ref={scrollRef} />
                </div>
              </ScrollArea>

              <div className="p-4 border-t bg-background/50 backdrop-blur-md">
                <form onSubmit={handleSendMessage} className="relative flex items-center gap-2 max-w-4xl mx-auto">
                  <Input
                    placeholder="Ask a question about this document..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="pr-12 h-12 bg-card border-border shadow-sm focus:ring-primary rounded-xl"
                  />
                  <Button 
                    type="submit" 
                    size="icon"
                    disabled={!inputValue.trim() || isGenerating}
                    className="absolute right-1.5 h-9 w-9 rounded-lg shadow-lg hover:shadow-primary/20"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
                <p className="text-[10px] text-center mt-3 text-muted-foreground font-medium italic">
                  Answers are generated by AI and grounded in the provided document.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="py-6 px-4 border-t bg-card/50 text-center">
        <p className="text-xs text-muted-foreground font-medium">
          DocuQuery • Built with Gemini & Genkit • {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}

const CheckCircle2 = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);