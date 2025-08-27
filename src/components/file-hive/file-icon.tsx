"use client";

import { File, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import Image from 'next/image';

interface FileIconProps {
  file: File;
}

export function FileIcon({ file }: FileIconProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setImageUrl(url);

      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [file]);

  if (imageUrl) {
    return (
      <div className="relative h-10 w-10 rounded-md overflow-hidden">
        <Image src={imageUrl} alt={file.name} fill className="object-cover" />
      </div>
    );
  }

  if (file.type.startsWith('text/')) {
    return <FileText className="h-6 w-6 text-muted-foreground" />;
  }
  return <File className="h-6 w-6 text-muted-foreground" />;
}
