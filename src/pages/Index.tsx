import { motion } from 'framer-motion';
import { FileText } from 'lucide-react';
import { useNotes } from '@/hooks/useNotes';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { NoteEditor } from '@/components/NoteEditor';
import { NotesList } from '@/components/NotesList';
import { SearchBar } from '@/components/SearchBar';
import { TagFilter } from '@/components/TagFilter';
import { Toolbar } from '@/components/Toolbar';
import { downloadMarkdown } from '@/lib/markdown';

const Index = () => {
  const {
    notes,
    currentNote,
    isLoading,
    searchQuery,
    selectedTag,
    setCurrentNote,
    createNote,
    saveNote,
    deleteNote,
    handleSearch,
    handleTagFilter,
    getAllTags,
  } = useNotes();

  useKeyboardShortcuts({
    onNew: createNote,
    onSave: () => {
      if (currentNote) saveNote(currentNote);
    },
    onExport: () => {
      if (currentNote) {
        downloadMarkdown(currentNote.title, currentNote.content);
      }
    },
    onSearch: () => {
      const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
      searchInput?.focus();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <FileText className="w-16 h-16 mx-auto mb-4 text-primary animate-glow" />
          <p className="text-xl text-muted-foreground">Loading notes...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <header className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="glass-strong p-3 rounded-xl">
              <FileText className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gradient">Markdown Notes</h1>
              <p className="text-sm text-muted-foreground">Offline-first PWA</p>
            </div>
          </div>

          <Toolbar
            currentNote={currentNote}
            onNewNote={createNote}
            onDeleteNote={() => {
              if (currentNote) deleteNote(currentNote.id);
            }}
            onImportNote={(note) => {
              saveNote(note);
            }}
          />
        </header>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-4">
            <SearchBar onSearch={handleSearch} value={searchQuery} />
            
            <TagFilter
              tags={getAllTags()}
              selectedTag={selectedTag}
              onSelectTag={handleTagFilter}
            />

            <div className="glass-strong rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold">
                  Notes {notes.length > 0 && `(${notes.length})`}
                </h2>
              </div>

              <NotesList
                notes={notes}
                currentNote={currentNote}
                onSelectNote={setCurrentNote}
              />
            </div>
          </aside>

          {/* Editor */}
          <main className="lg:col-span-8 glass-strong rounded-xl p-6 min-h-[600px]">
            <NoteEditor note={currentNote} onSave={saveNote} />
          </main>
        </div>

        {/* Footer */}
        <footer className="mt-6 text-center text-sm text-muted-foreground">
          <p>
            Keyboard shortcuts: <kbd className="glass px-2 py-1 rounded text-xs ml-1">Ctrl+N</kbd> New
            <kbd className="glass px-2 py-1 rounded text-xs ml-2">Ctrl+S</kbd> Save
            <kbd className="glass px-2 py-1 rounded text-xs ml-2">Ctrl+E</kbd> Export
            <kbd className="glass px-2 py-1 rounded text-xs ml-2">Ctrl+F</kbd> Search
          </p>
        </footer>
      </motion.div>
    </div>
  );
};

export default Index;
