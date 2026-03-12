import React from 'react';
import { Button } from '@/components/ui/button';
import { Search, Github, Cpu } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20 transition-transform group-hover:scale-110">
            <Search className="w-5 h-5" strokeWidth={3} />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tighter text-foreground leading-none">
              DocuQuery
            </span>
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest mt-1">
              Intelligence Engine
            </span>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-8">
          <a href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">Documentation</a>
          <a href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">How it works</a>
          <a href="#" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors">About RAG</a>
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
            <Github className="w-5 h-5" />
          </Button>
          <Button className="rounded-full px-6 font-bold flex items-center gap-2 shadow-lg shadow-primary/20">
            <Cpu className="w-4 h-4" />
            <span>Connect API</span>
          </Button>
        </div>
      </div>
    </header>
  );
};