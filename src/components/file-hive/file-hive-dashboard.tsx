"use client";

import { useState, useRef, type ChangeEvent } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { summarizeDocument } from '@/ai/flows/summarize-document';
import type { StoredFile } from '@/types';
import { FileListTable } from './file-list-table';
import { EmptyState } from './empty-state';
import { AppHeader } from './header';

export function FileHiveDashboard() {
  const [files, setFiles] = useState<StoredFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles) return;

    const newFiles: StoredFile[] = Array.from(selectedFiles).map(file => ({
      id: uuidv4(),
      file,
    }));

    setFiles(prev => [...prev, ...newFiles]);
    toast({
      title: 'File(s) uploaded',
      description: `${newFiles.length} file(s) have been added.`,
    });

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownload = (id: string) => {
    const fileToDownload = files.find(f => f.id === id);
    if (fileToDownload) {
      const url = URL.createObjectURL(fileToDownload.file);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileToDownload.file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleDelete = (id: string) => {
    const fileToDelete = files.find(f => f.id === id);
    setFiles(prev => prev.filter(f => f.id !== id));
    toast({
      title: 'File deleted',
      description: `"${fileToDelete?.file.name}" has been removed.`,
      variant: 'destructive',
    });
  };

  const handleSummarize = async (id: string) => {
    const fileToSummarize = files.find(f => f.id === id);
    if (!fileToSummarize) return;

    if (!fileToSummarize.file.type.startsWith('text/')) {
        toast({
            variant: 'destructive',
            title: 'Summarization Error',
            description: 'Sorry, only text-based files (.txt, .md, etc.) can be summarized.',
        });
        return;
    }

    setFiles(prev => prev.map(f => f.id === id ? { ...f, isSummarizing: true, error: undefined } : f));

    const reader = new FileReader();
    reader.readAsDataURL(fileToSummarize.file);
    reader.onload = async () => {
      try {
        const dataUri = reader.result as string;
        const result = await summarizeDocument({ documentDataUri: dataUri });
        setFiles(prev => prev.map(f => f.id === id ? { ...f, summary: result.summary, isSummarizing: false } : f));
        toast({
          title: 'Summary Generated!',
          description: `A summary for "${fileToSummarize.file.name}" is now available.`,
        });
      } catch (e) {
        const error = e instanceof Error ? e.message : 'An unknown error occurred.';
        setFiles(prev => prev.map(f => f.id === id ? { ...f, isSummarizing: false, error } : f));
        toast({
          variant: 'destructive',
          title: 'Summarization Failed',
          description: error,
        });
      }
    };
    reader.onerror = () => {
        const error = 'Failed to read file for summarization.';
        setFiles(prev => prev.map(f => f.id === id ? { ...f, isSummarizing: false, error } : f));
        toast({ variant: 'destructive', title: 'Error', description: error });
    };
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <AppHeader onUploadClick={triggerFileInput} />
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        multiple
      />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <Card className="w-full max-w-7xl mx-auto shadow-lg border-2 border-border/60">
          <CardHeader>
            <CardTitle className="text-2xl font-bold tracking-tight">My Files</CardTitle>
            <CardDescription>Upload, manage, and summarize your documents with ease.</CardDescription>
          </CardHeader>
          <CardContent>
            {files.length > 0 ? (
              <FileListTable
                files={files}
                onDownload={handleDownload}
                onDelete={handleDelete}
                onSummarize={handleSummarize}
              />
            ) : (
              <EmptyState onUploadClick={triggerFileInput} />
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
