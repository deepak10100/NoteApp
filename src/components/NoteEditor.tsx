import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Note } from '@/lib/db';
import { parseMarkdown } from '@/lib/markdown';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import 'highlight.js/styles/github-dark.css';

interface NoteEditorProps {
  note: Note | null;
  onSave: (note: Note) => void;
}

export function NoteEditor({ note, onSave }: NoteEditorProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPreview, setIsPreview] = useState(true);
  const saveTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
    }
  }, [note]);

  useEffect(() => {
    if (!note) return;

    // Clear previous timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Auto-save after 2 seconds of inactivity
    saveTimeoutRef.current = setTimeout(() => {
      if (title !== note.title || content !== note.content) {
        onSave({ ...note, title, content });
      }
    }, 2000);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [title, content, note, onSave]);

  if (!note) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground text-lg">Select a note or create a new one</p>
      </div>
    );
  }

  const htmlContent = parseMarkdown(content);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full flex flex-col"
    >
      {/* Title Input */}
      <div className="glass-strong p-4 mb-4 rounded-xl">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="text-2xl font-bold bg-transparent border-none focus-visible:ring-0 text-foreground placeholder:text-muted-foreground"
          placeholder="Note title..."
        />
      </div>

      {/* Toggle Preview/Edit */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setIsPreview(false)}
          className={`btn-glass flex-1 ${!isPreview ? 'bg-primary/20 text-primary' : ''}`}
        >
          Edit
        </button>
        <button
          onClick={() => setIsPreview(true)}
          className={`btn-glass flex-1 ${isPreview ? 'bg-primary/20 text-primary' : ''}`}
        >
          Preview
        </button>
      </div>

      {/* Editor / Preview Area */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-0">
        {/* Editor */}
        <div className={`${isPreview ? 'hidden lg:block' : ''}`}>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="h-full glass-strong resize-none font-mono text-sm p-4 focus-visible:ring-primary"
            placeholder="Start writing in markdown..."
          />
        </div>

        {/* Preview */}
        <div className={`${!isPreview ? 'hidden lg:block' : ''} glass-strong rounded-xl p-6 overflow-auto`}>
          <div
            className="prose prose-invert max-w-none prose-headings:text-gradient prose-a:text-primary prose-code:text-secondary prose-pre:bg-black/50 prose-pre:border prose-pre:border-white/10"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        </div>
      </div>

      {/* Tags Display */}
      {note.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {note.tags.map(tag => (
            <span
              key={tag}
              className="glass px-3 py-1 rounded-full text-xs text-primary font-medium"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}
