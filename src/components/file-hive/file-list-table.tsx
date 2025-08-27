"use client";

import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { formatBytes } from '@/lib/utils';
import type { StoredFile } from '@/types';
import { Download, LoaderCircle, Sparkles, Trash2 } from 'lucide-react';
import { FileIcon } from './file-icon';

interface FileListTableProps {
  files: StoredFile[];
  onDownload: (id: string) => void;
  onDelete: (id: string) => void;
  onSummarize: (id: string) => void;
}

export function FileListTable({ files, onDownload, onDelete, onSummarize }: FileListTableProps) {
  return (
    <TooltipProvider>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px] pl-3 pr-0"></TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="w-[100px]">Size</TableHead>
              <TableHead>Summary</TableHead>
              <TableHead className="w-[150px] text-right pr-4">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {files.map((storedFile) => (
              <TableRow key={storedFile.id} className="transition-colors hover:bg-muted/50">
                <TableCell className="pl-4 pr-0">
                  <FileIcon file={storedFile.file} />
                </TableCell>
                <TableCell className="font-medium">
                  <div className="flex flex-col">
                    <span className="truncate max-w-xs">{storedFile.file.name}</span>
                    <span className="text-xs text-muted-foreground">{storedFile.file.type}</span>
                  </div>
                </TableCell>
                <TableCell>{formatBytes(storedFile.file.size)}</TableCell>
                <TableCell>
                  {storedFile.isSummarizing ? (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      <span>Summarizing...</span>
                    </div>
                  ) : storedFile.summary ? (
                    <p className="text-sm text-muted-foreground italic truncate max-w-sm">
                      "{storedFile.summary}"
                    </p>
                  ) : storedFile.error ? (
                     <p className="text-sm text-destructive">{storedFile.error}</p>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => onSummarize(storedFile.id)} disabled={!storedFile.file.type.startsWith('text/')}>
                      <Sparkles className="mr-2 h-4 w-4 text-accent" />
                      Generate
                    </Button>
                  )}
                </TableCell>
                <TableCell className="text-right pr-4">
                  <div className="flex gap-2 justify-end">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => onDownload(storedFile.id)}>
                          <Download className="h-4 w-4" />
                          <span className="sr-only">Download</span>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Download</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => onDelete(storedFile.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Delete</TooltipContent>
                    </Tooltip>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </TooltipProvider>
  );
}
