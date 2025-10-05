import { motion } from 'framer-motion';
import { Tag, X } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TagFilterProps {
  tags: string[];
  selectedTag: string | null;
  onSelectTag: (tag: string | null) => void;
}

export function TagFilter({ tags, selectedTag, onSelectTag }: TagFilterProps) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <div className="glass-strong rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-sm">Tags</h3>
        </div>
        {selectedTag && (
          <button
            onClick={() => onSelectTag(null)}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      <ScrollArea className="max-h-48">
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, index) => (
            <motion.button
              key={tag}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onSelectTag(selectedTag === tag ? null : tag)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                selectedTag === tag
                  ? 'bg-primary text-primary-foreground shadow-[0_0_20px_rgba(6,182,212,0.4)]'
                  : 'glass hover:bg-white/20'
              }`}
            >
              #{tag}
            </motion.button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
