import { useState, useEffect, useCallback } from 'react';
import { Note, getAllNotes, saveNote as dbSaveNote, deleteNote as dbDeleteNote, generateId, searchNotes, filterNotesByTag } from '@/lib/db';
import { extractTags } from '@/lib/markdown';
import { toast } from '@/hooks/use-toast';

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Load all notes
  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      setIsLoading(true);
      const loadedNotes = await getAllNotes();
      setNotes(loadedNotes);
      
      if (loadedNotes.length > 0 && !currentNote) {
        setCurrentNote(loadedNotes[0]);
      }
    } catch (error) {
      console.error('Failed to load notes:', error);
      toast({
        title: "Error",
        description: "Failed to load notes",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createNote = useCallback(() => {
    const newNote: Note = {
      id: generateId(),
      title: 'Untitled Note',
      content: '# New Note\n\nStart writing...',
      tags: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    setNotes(prev => [newNote, ...prev]);
    setCurrentNote(newNote);
    
    dbSaveNote(newNote);
    
    toast({
      title: "Note created",
      description: "New note ready to edit",
    });
  }, []);

  const saveNote = useCallback(async (note: Note) => {
    try {
      const updatedNote = {
        ...note,
        tags: extractTags(note.content),
        updatedAt: Date.now(),
      };

      await dbSaveNote(updatedNote);
      
      setNotes(prev => {
        const filtered = prev.filter(n => n.id !== updatedNote.id);
        return [updatedNote, ...filtered];
      });
      
      setCurrentNote(updatedNote);
      
      toast({
        title: "Saved",
        description: "Note saved successfully",
      });
    } catch (error) {
      console.error('Failed to save note:', error);
      toast({
        title: "Error",
        description: "Failed to save note",
        variant: "destructive",
      });
    }
  }, []);

  const deleteNote = useCallback(async (id: string) => {
    try {
      await dbDeleteNote(id);
      
      setNotes(prev => {
        const filtered = prev.filter(n => n.id !== id);
        if (currentNote?.id === id) {
          setCurrentNote(filtered[0] || null);
        }
        return filtered;
      });
      
      toast({
        title: "Deleted",
        description: "Note deleted successfully",
      });
    } catch (error) {
      console.error('Failed to delete note:', error);
      toast({
        title: "Error",
        description: "Failed to delete note",
        variant: "destructive",
      });
    }
  }, [currentNote?.id]);

  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    setSelectedTag(null);
    
    if (!query.trim()) {
      loadNotes();
      return;
    }

    try {
      const results = await searchNotes(query);
      setNotes(results);
    } catch (error) {
      console.error('Search failed:', error);
    }
  }, []);

  const handleTagFilter = useCallback(async (tag: string | null) => {
    setSelectedTag(tag);
    setSearchQuery('');
    
    if (!tag) {
      loadNotes();
      return;
    }

    try {
      const results = await filterNotesByTag(tag);
      setNotes(results);
    } catch (error) {
      console.error('Tag filter failed:', error);
    }
  }, []);

  const getAllTags = useCallback(() => {
    const tagSet = new Set<string>();
    notes.forEach(note => {
      note.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [notes]);

  return {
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
  };
}
