export enum ToolType {
  CURSOR = 'CURSOR',
  TEXT = 'TEXT',
  CHECKMARK = 'CHECKMARK',
  ERASER = 'ERASER'
}

export interface Annotation {
  id: string;
  type: ToolType;
  x: number; // Normalized x (0-1) relative to page width
  y: number; // Normalized y (0-1) relative to page height
  pageIndex: number;
  content?: string; // For text
  fontSize?: number;
  width?: number; // For text box wrapping if needed (simplified for now)
}

export interface PDFMetadata {
  numPages: number;
  filename: string;
}
