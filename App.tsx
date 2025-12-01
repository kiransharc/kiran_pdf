import React, { useState, useCallback } from 'react';
import Toolbar from './components/Toolbar';
import PDFViewer from './components/PDFViewer';
import { Annotation, ToolType } from './types';
import { savePdf } from './services/pdfService';

function App() {
  const [fileData, setFileData] = useState<ArrayBuffer | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [tool, setTool] = useState<ToolType>(ToolType.CURSOR);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result instanceof ArrayBuffer) {
          setFileData(event.target.result);
          setFileName(file.name);
          setAnnotations([]);
          setCurrentPage(1);
          setNumPages(0);
        }
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const handleSave = async () => {
    if (!fileData) return;
    setIsSaving(true);
    try {
      const modifiedPdfBytes = await savePdf(fileData, annotations);
      
      const blob = new Blob([modifiedPdfBytes], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `edited_${fileName || 'document.pdf'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error saving PDF:', error);
      alert('Failed to save PDF.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddAnnotation = (annotation: Annotation) => {
    setAnnotations([...annotations, annotation]);
    setTool(ToolType.CURSOR); // Reset to cursor after placing checkmark to avoid accidental multiple clicks
    if (annotation.type === ToolType.TEXT) {
      // Keep Text tool active? Usually yes for forms, but maybe let's auto-switch to edit mode for the new text input
      // Actually, for UX, if I click text, I want to type. 
      // The viewer handles focusing the new input. 
      // If I want to type multiple fields, keeping TEXT tool active is better.
      setTool(ToolType.TEXT); 
    }
  };

  const handleUpdateAnnotation = (id: string, text: string) => {
    setAnnotations(annotations.map(ann => 
      ann.id === id ? { ...ann, content: text } : ann
    ));
  };

  const handleDeleteAnnotation = (id: string) => {
    setAnnotations(annotations.filter(ann => ann.id !== id));
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <Toolbar 
        tool={tool}
        setTool={setTool}
        scale={scale}
        setScale={setScale}
        currentPage={currentPage}
        numPages={numPages}
        setPage={setCurrentPage}
        onUpload={handleFileUpload}
        onSave={handleSave}
        fileName={fileName}
        isSaving={isSaving}
      />
      
      <main className="flex-1 overflow-hidden relative flex flex-col">
        {/* Info Banner if Text/Check tool is selected */}
        {(tool === ToolType.TEXT || tool === ToolType.CHECKMARK) && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg text-sm font-medium animate-fade-in-down pointer-events-none">
            {tool === ToolType.TEXT ? 'Click anywhere to add text' : 'Click anywhere to place a checkmark'}
          </div>
        )}
        
        <PDFViewer 
          file={fileData}
          currentPage={currentPage}
          scale={scale}
          tool={tool}
          annotations={annotations}
          onAddAnnotation={handleAddAnnotation}
          onUpdateAnnotation={handleUpdateAnnotation}
          onDeleteAnnotation={handleDeleteAnnotation}
          onLoadSuccess={setNumPages}
        />
      </main>
    </div>
  );
}

export default App;
