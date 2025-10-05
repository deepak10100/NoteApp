import { Plus, Download, Upload, Trash2, FileText } from 'lucide-react';
import { downloadMarkdown, importMarkdown } from '@/lib/markdown';
import { Note, generateId } from '@/lib/db';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { useRef } from 'react';

interface ToolbarProps {
  currentNote: Note | null;
  onNewNote: () => void;
  onDeleteNote: () => void;
  onImportNote: (note: Note) => void;
}

export function Toolbar({ currentNote, onNewNote, onDeleteNote, onImportNote }: ToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    if (!currentNote) {
      toast({
        title: "No note selected",
        description: "Please select a note to export",
        variant: "destructive",
      });
      return;
    }

    downloadMarkdown(currentNote.title, currentNote.content);
    toast({
      title: "Exported",
      description: `${currentNote.title}.md downloaded`,
    });
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.md')) {
      toast({
        title: "Invalid file",
        description: "Please select a .md file",
        variant: "destructive",
      });
      return;
    }

    try {
      const { title, content } = await importMarkdown(file);
      const newNote: Note = {
        id: generateId(),
        title,
        content,
        tags: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      onImportNote(newNote);
      
      toast({
        title: "Imported",
        description: `${title} imported successfully`,
      });
    } catch (error) {
      toast({
        title: "Import failed",
        description: "Failed to import markdown file",
        variant: "destructive",
      });
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="glass-strong rounded-xl p-4 flex flex-wrap gap-2">
      <Button
        onClick={onNewNote}
        variant="default"
        size="sm"
        className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-primary-foreground font-medium shadow-[0_0_20px_rgba(6,182,212,0.3)]"
      >
        <Plus className="w-4 h-4 mr-2" />
        New (Ctrl+N)
      </Button>

      <Button
        onClick={handleExport}
        variant="outline"
        size="sm"
        className="glass border-white/20 hover:bg-white/10"
        disabled={!currentNote}
      >
        <Download className="w-4 h-4 mr-2" />
        Export (Ctrl+E)
      </Button>

      <Button
        onClick={() => fileInputRef.current?.click()}
        variant="outline"
        size="sm"
        className="glass border-white/20 hover:bg-white/10"
      >
        <Upload className="w-4 h-4 mr-2" />
        Import
      </Button>

      <Button
        onClick={onDeleteNote}
        variant="outline"
        size="sm"
        className="glass border-destructive/50 text-destructive hover:bg-destructive/20"
        disabled={!currentNote}
      >
        <Trash2 className="w-4 h-4 mr-2" />
        Delete
      </Button>

      <input
        ref={fileInputRef}
        type="file"
        accept=".md"
        onChange={handleImport}
        className="hidden"
      />
    </div>
  );
}
