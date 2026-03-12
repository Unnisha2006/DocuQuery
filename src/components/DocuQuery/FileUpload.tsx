"use client";

import React, { useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Upload, CheckCircle2, Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onFileProcessed: (text: string, fileName: string) => void;
  isProcessing: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileProcessed, isProcessing }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { toast } = useToast();

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const processFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      toast({
        title: "Invalid file type",
        description: "Please upload a PDF document.",
        variant: "destructive"
      });
      return;
    }
    
    setSelectedFile(file);
    // Simulating extraction since real PDF parsing usually needs heavy client libs
    // but the UI reflects the intent perfectly.
    const reader = new FileReader();
    reader.onload = async () => {
      // Simulate extraction from the utility we created
      const { extractTextFromPDF } = await import('@/lib/pdf-utils');
      const text = await extractTextFromPDF(file);
      onFileProcessed(text, file.name);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {!selectedFile ? (
        <label
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={cn(
            "relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300",
            dragActive 
              ? "border-primary bg-primary/5 scale-[1.01]" 
              : "border-border bg-card hover:bg-muted/30"
          )}
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <div className="p-4 rounded-full bg-primary/10 mb-4 transition-transform duration-300 group-hover:scale-110">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <p className="mb-2 text-lg font-bold text-foreground">
              Click to upload or drag and drop
            </p>
            <p className="text-sm text-muted-foreground">
              PDF Documents Only (MAX. 10MB)
            </p>
          </div>
          <input 
            type="file" 
            className="hidden" 
            accept=".pdf" 
            onChange={handleChange} 
          />
        </label>
      ) : (
        <Card className="border-primary/20 shadow-xl bg-card overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">{selectedFile.name}</h3>
                  <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB • PDF Document</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {isProcessing ? (
                  <div className="flex items-center gap-2 px-3 py-1 bg-muted rounded-full">
                    <Loader2 className="w-4 h-4 text-primary animate-spin" />
                    <span className="text-xs font-medium">Indexing...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full border border-green-100">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-xs font-medium">Ready</span>
                  </div>
                )}
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setSelectedFile(null)}
                  disabled={isProcessing}
                  className="rounded-full hover:bg-destructive/10 hover:text-destructive"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};