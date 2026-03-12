import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Quote } from 'lucide-react';

interface SourceReferenceProps {
  content: string;
  index: number;
}

export const SourceReference: React.FC<SourceReferenceProps> = ({ content, index }) => {
  return (
    <Card className="bg-muted/30 border-dashed border-primary/20 hover:border-primary/40 transition-colors">
      <CardContent className="p-4 flex gap-3">
        <div className="flex-shrink-0">
          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
            {index + 1}
          </div>
        </div>
        <div className="flex-grow">
          <div className="flex items-start gap-1 mb-1">
            <Quote className="w-3 h-3 text-primary/40 mt-1" />
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Source Excerpt</p>
          </div>
          <p className="text-sm leading-relaxed text-foreground/80 italic">
            "...{content}..."
          </p>
        </div>
      </CardContent>
    </Card>
  );
};