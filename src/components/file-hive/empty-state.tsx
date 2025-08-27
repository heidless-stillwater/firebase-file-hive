"use client";

import { Button } from '@/components/ui/button';
import { Archive, UploadCloud } from 'lucide-react';

interface EmptyStateProps {
  onUploadClick: () => void;
}

export function EmptyState({ onUploadClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4 rounded-lg border-2 border-dashed">
      <Archive className="h-16 w-16 text-muted-foreground mb-4" />
      <h3 className="text-xl font-semibold mb-2">Your Hive is Empty</h3>
      <p className="text-muted-foreground mb-6">Upload a file to get started.</p>
      <Button onClick={onUploadClick} size="lg">
        <UploadCloud className="mr-2 h-5 w-5" />
        Upload Your First File
      </Button>
    </div>
  );
}
