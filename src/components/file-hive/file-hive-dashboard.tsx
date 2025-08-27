"use client";

import { useState, useRef, type ChangeEvent, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { summarizeDocument } from '@/ai/flows/summarize-document';
import type { StoredFile } from '@/types';
import { FileListTable } from './file-list-table';
import { EmptyState } from './empty-state';
import { AppHeader } from './header';
import { storage } from '@/lib/firebase';
import { ref, uploadBytes, listAll, getDownloadURL, deleteObject, getMetadata, type StorageReference } from "firebase/storage";

export function FileHiveDashboard() {
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [storageRef, setStorageRef] = useState<StorageReference | null>(null);

  useEffect(() => {
    if (storage) {
      setStorageRef(ref(storage));
    }
  }, []);

  const listFiles = async () => {
    if (!storageRef) {
        setIsLoading(false);
        return;
    };
    setIsLoading(true);
    try {
      const res = await listAll(storageRef);
      const filesData = await Promise.all(
        res.items.map(async (itemRef) => {
          const downloadUrl = await getDownloadURL(itemRef);
          const metadata = await getMetadata(itemRef);
          return {
            id: itemRef.fullPath,
            name: itemRef.name,
            fullPath: itemRef.fullPath,
            type: metadata.contentType || 'application/octet-stream',
            size: metadata.size,
            downloadUrl,
          };
        })
      );
      setFiles(filesData);
    } catch (error) {
      console.error("Error listing files:", error);
      toast({
        title: 'Error fetching files',
        description: 'Could not load files from storage.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    listFiles();
  }, [storageRef]);


  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles || !storage) return;

    toast({
        title: 'Upload started...',
        description: `Uploading ${selectedFiles.length} file(s).`,
    });

    try {
        await Promise.all(Array.from(selectedFiles).map(async file => {
            const fileRef = ref(storage, file.name);
            await uploadBytes(fileRef, file);
        }));

        toast({
            title: 'File(s) uploaded',
            description: `${selectedFiles.length} file(s) have been successfully uploaded.`,
        });

        await listFiles();
    } catch (error) {
        console.error("Upload error:", error);
        toast({
            title: 'Upload Failed',
            description: 'There was an error uploading your file(s).',
            variant: 'destructive',
        });
    }


    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownload = (id: string) => {
    const fileToDownload = files.find(f => f.id === id);
    if (fileToDownload) {
        window.open(fileToDownload.downloadUrl, '_blank');
    }
  };

  const handleDelete = async (id: string) => {
    const fileToDelete = files.find(f => f.id === id);
    if (!fileToDelete || !storage) return;

    try {
        const fileRef = ref(storage, fileToDelete.fullPath);
        await deleteObject(fileRef);
        setFiles(prev => prev.filter(f => f.id !== id));
        toast({
          title: 'File deleted',
          description: `"${fileToDelete.name}" has been removed.`,
        });
    } catch (error) {
        console.error("Delete error:", error);
        toast({
          title: 'Delete Failed',
          description: `Could not delete "${fileToDelete.name}".`,
          variant: 'destructive',
        });
    }
  };

  const handleSummarize = async (id: string) => {
    const fileToSummarize = files.find(f => f.id === id);
    if (!fileToSummarize) return;

    if (!fileToSummarize.type.startsWith('text/')) {
        toast({
            variant: 'destructive',
            title: 'Summarization Error',
            description: 'Sorry, only text-based files (.txt, .md, etc.) can be summarized.',
        });
        return;
    }

    setFiles(prev => prev.map(f => f.id === id ? { ...f, isSummarizing: true, error: undefined } : f));

    try {
      const response = await fetch(fileToSummarize.downloadUrl);
      const blob = await response.blob();
      
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onload = async () => {
        try {
          const dataUri = reader.result as string;
          const result = await summarizeDocument({ documentDataUri: dataUri });
          setFiles(prev => prev.map(f => f.id === id ? { ...f, summary: result.summary, isSummarizing: false } : f));
          toast({
            title: 'Summary Generated!',
            description: `A summary for "${fileToSummarize.name}" is now available.`,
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

    } catch (e) {
        const error = 'Failed to fetch file for summarization.';
        setFiles(prev => prev.map(f => f.id === id ? { ...f, isSummarizing: false, error } : f));
        toast({ variant: 'destructive', title: 'Error', description: error });
    }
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
            {isLoading ? (
                <div className="flex justify-center items-center h-40">
                    <p>Loading files...</p>
                </div>
            ) : files.length > 0 ? (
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
