import React from 'react';
import { 
  MousePointer2, 
  Type, 
  CheckSquare, 
  Trash2, 
  Upload, 
  Save, 
  ZoomIn, 
  ZoomOut, 
  ChevronLeft, 
  ChevronRight 
} from 'lucide-react';
import { ToolType } from '../types';

interface ToolbarProps {
  tool: ToolType;
  setTool: (t: ToolType) => void;
  scale: number;
  setScale: (s: number) => void;
  currentPage: number;
  numPages: number;
  setPage: (p: number) => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSave: () => void;
  fileName: string | null;
  isSaving: boolean;
}

const Toolbar: React.FC<ToolbarProps> = ({
  tool,
  setTool,
  scale,
  setScale,
  currentPage,
  numPages,
  setPage,
  onUpload,
  onSave,
  fileName,
  isSaving
}) => {
  
  const tools = [
    { type: ToolType.CURSOR, icon: MousePointer2, label: 'Move' },
    { type: ToolType.TEXT, icon: Type, label: 'Text' },
    { type: ToolType.CHECKMARK, icon: CheckSquare, label: 'Check' },
    { type: ToolType.ERASER, icon: Trash2, label: 'Delete' },
  ];

  return (
    <div className="h-16 bg-white border-b border-slate-200 flex items-center px-4 justify-between shadow-sm z-50 shrink-0">
      
      {/* Left: File Operations */}
      <div className="flex items-center space-x-4">
        <label className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-md hover:bg-slate-800 cursor-pointer transition-colors">
          <Upload size={18} />
          <span className="text-sm font-medium">Open PDF</span>
          <input 
            type="file" 
            accept="application/pdf" 
            className="hidden" 
            onChange={onUpload} 
          />
        </label>
        {fileName && (
          <span className="text-sm text-slate-500 max-w-[150px] truncate" title={fileName}>
            {fileName}
          </span>
        )}
      </div>

      {/* Center: Tools */}
      <div className="flex items-center bg-slate-100 p-1 rounded-lg gap-1">
        {tools.map((t) => (
          <button
            key={t.type}
            onClick={() => setTool(t.type)}
            className={`p-2 rounded-md transition-all flex items-center gap-2 ${
              tool === t.type 
                ? 'bg-white text-primary shadow-sm' 
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200'
            }`}
            title={t.label}
          >
            <t.icon size={18} />
          </button>
        ))}
      </div>

      {/* Right: Navigation & Zoom & Save */}
      <div className="flex items-center space-x-4">
        {/* Page Nav */}
        <div className="flex items-center bg-slate-100 rounded-md">
          <button 
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            disabled={currentPage <= 1}
            className="p-2 hover:bg-slate-200 disabled:opacity-50 rounded-l-md"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="px-3 text-sm font-medium min-w-[3rem] text-center">
             {numPages > 0 ? currentPage : 0} / {numPages}
          </span>
          <button 
            onClick={() => setPage(Math.min(numPages, currentPage + 1))}
            disabled={currentPage >= numPages}
            className="p-2 hover:bg-slate-200 disabled:opacity-50 rounded-r-md"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Zoom */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setScale(Math.max(0.5, scale - 0.25))}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-full"
          >
            <ZoomOut size={18} />
          </button>
          <span className="text-sm font-medium w-12 text-center">{Math.round(scale * 100)}%</span>
          <button 
            onClick={() => setScale(Math.min(3, scale + 0.25))}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-full"
          >
            <ZoomIn size={18} />
          </button>
        </div>

        <div className="w-px h-8 bg-slate-200 mx-2"></div>

        <button 
          onClick={onSave}
          disabled={!fileName || isSaving}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          <Save size={18} />
          <span className="text-sm font-medium">{isSaving ? 'Saving...' : 'Download'}</span>
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
