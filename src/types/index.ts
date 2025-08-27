export type StoredFile = {
  id: string;
  file: File;
  summary?: string;
  isSummarizing?: boolean;
  error?: string;
};
