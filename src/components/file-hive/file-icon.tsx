"use client";

import { File, FileText } from 'lucide-react';
import Image from 'next/image';
import type { StoredFile } from '@/types';

interface FileIconProps {
  file: StoredFile;
}

export function FileIcon({ file }: FileIconProps) {
  if (file.type.startsWith('image/')) {
    return (
      <div className="relative h-10 w-10 rounded-md overflow-hidden">
        <Image src={file.downloadUrl} alt={file.name} fill className="object-cover" />
      </div>
    );
  }

  if (file.type.startsWith('text/')) {
    return <FileText className="h-6 w-6 text-muted-foreground" />;
  }
  return <File className="h-6 w-6 text-muted-foreground" />;
}
