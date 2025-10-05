import { motion } from 'framer-motion';
import { Note } from '@/lib/db';
import { FileText, Clock } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface NotesListProps {
  notes: Note[];
  currentNote: Note | null;
  onSelectNote: (note: Note) => void;
}

export function NotesList({ notes, currentNote, onSelectNote }: NotesListProps) {
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
        <FileText className="w-16 h-16 mb-4 opacity-50" />
        <p>No notes yet</p>
        <p className="text-sm">Create your first note to get started</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-2">
        {notes.map((note, index) => (
          <motion.button
            key={note.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onSelectNote(note)}
            className={`w-full text-left p-4 rounded-xl transition-all hover-glow ${
              currentNote?.id === note.id
                ? 'glass-strong border-primary/50'
                : 'glass hover:bg-white/10'
            }`}
          >
            <h3 className="font-semibold text-foreground truncate mb-1">{note.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
              {note.content.replace(/[#*`]/g, '').slice(0, 100)}
            </p>
            
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDate(note.updatedAt)}
              </div>
              
              {note.tags.length > 0 && (
                <div className="flex gap-1">
                  {note.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="text-primary">
                      #{tag}
                    </span>
                  ))}
                  {note.tags.length > 2 && <span>+{note.tags.length - 2}</span>}
                </div>
              )}
            </div>
          </motion.button>
        ))}
      </div>
    </ScrollArea>
  );
}
