import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { Annotation, ToolType } from '../types';
import { Trash2 } from 'lucide-react';

interface PDFViewerProps {
  file: ArrayBuffer | null;
  currentPage: number;
  scale: number;
  tool: ToolType;
  annotations: Annotation[];
  onAddAnnotation: (a: Annotation) => void;
  onUpdateAnnotation: (id: string, text: string) => void;
  onDeleteAnnotation: (id: string) => void;
  onLoadSuccess: (pages: number) => void;
}

const PDFViewer: React.FC<PDFViewerProps> = ({
  file,
  currentPage,
  scale,
  tool,
  annotations,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  onLoadSuccess
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageDimensions, setPageDimensions] = useState<{ width: number; height: number } | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);

  // Load PDF Document
  useEffect(() => {
    if (!file) return;

    const loadPdf = async () => {
      try {
        // Clone the buffer because PDF.js transfers it to the worker, detaching the original
        // We use Uint8Array to create a deep copy of the data
        const bufferClone = new Uint8Array(file).slice();
        const loadingTask = pdfjsLib.getDocument({ data: bufferClone });
        const doc = await loadingTask.promise;
        setPdfDoc(doc);
        onLoadSuccess(doc.numPages);
      } catch (error) {
        console.error('Error loading PDF:', error);
        alert('Failed to load PDF. Please try a valid PDF file.');
      }
    };

    loadPdf();
  }, [file, onLoadSuccess]);

  // Render Page
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;

    const renderPage = async () => {
      // Cancel previous render if existing
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }

      try {
        const page = await pdfDoc.getPage(currentPage);
        const viewport = page.getViewport({ scale });
        
        setPageDimensions({ width: viewport.width, height: viewport.height });

        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) return;

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        };

        const renderTask = page.render(renderContext);
        renderTaskRef.current = renderTask;

        await renderTask.promise;
      } catch (error: any) {
        if (error.name !== 'RenderingCancelledException') {
          console.error('Render error:', error);
        }
      }
    };

    renderPage();
  }, [pdfDoc, currentPage, scale]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !pageDimensions) return;
    if (tool === ToolType.CURSOR || tool === ToolType.ERASER) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Normalize coordinates (0 to 1)
    const normalizedX = x / pageDimensions.width;
    const normalizedY = y / pageDimensions.height;

    const newAnnotation: Annotation = {
      id: crypto.randomUUID(),
      type: tool,
      x: normalizedX,
      y: normalizedY,
      pageIndex: currentPage - 1, // PDF.js is 1-based, array is 0-based
      content: tool === ToolType.TEXT ? 'Type here' : '',
    };

    onAddAnnotation(newAnnotation);
  };

  // Filter annotations for current page
  const currentAnnotations