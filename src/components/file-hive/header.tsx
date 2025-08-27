"use client";

import { Button } from '@/components/ui/button';
import { Orbit, UploadCloud } from 'lucide-react';

interface AppHeaderProps {
  onUploadClick: () => void;
}

export function AppHeader({ onUploadClick }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-card/80 backdrop-blur-lg">
      <div className="container flex h-16 items-center space-x-4 sm:justify-between sm:space-x-0">
        <div className="flex gap-4 items-center">
          <Orbit className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold text-primary tracking-tighter">File Hive</h1>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <Button onClick={onUploadClick} className="shadow-md">
            <UploadCloud className="mr-2 h-4 w-4" />
            Upload File
          </Button>
        </div>
      </div>
    </header>
  );
}
