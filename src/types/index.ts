export type StoredFile = {
  id: string;
  name: string;
  type: string;
  size: number;
  fullPath: string;
  downloadUrl: string;
  summary?: string;
  isSummarizing?: boolean;
  error?: string;
};
