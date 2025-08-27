"use client";

import { File, FileText, Image as ImageIcon } from 'lucide-react';

interface FileIconProps {
  mimeType: string;
}

export function FileIcon({ mimeType }: FileIconProps) {
  if (mimeType.startsWith('image/')) {
    return <ImageIcon className="h-6 w-6 text-muted-foreground" />;
  }
  if (mimeType.startsWith('text/')) {
    return <FileText className="h-6 w-6 text-muted-foreground" />;
  }
  return <File className="h-6 w-6 text-muted-foreground" />;
}
