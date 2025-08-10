import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import * as Select from '@radix-ui/react-select';
import * as Toast from '@radix-ui/react-toast';
import { 
  PlusIcon, 
  TrashIcon, 
  MagnifyingGlassIcon,
  ChevronDownIcon,
  Cross2Icon,
  CheckIcon,
} from '@radix-ui/react-icons';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { cn, formatRelativeTime } from '../../lib/utils';
import { useGraphitiStore } from '../../store/graphitiStore';

interface EpisodeManagerProps {
  className?: string;
}

interface EpisodeFormData {
  name: string;
  content: string;
  source: 'message' | 'json' | 'text';
  sourceDescription: string;
}

export function EpisodeManager({ className }: EpisodeManagerProps) {
  const {
    episodes,
    selectedEpisode,
    loading,
    error,
    addEpisode,
    deleteEpisode,
    setSelectedEpisode,
    loadEpisodes,
  } = useGraphitiStore();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState<EpisodeFormData>({
    name: '',
    content: '',
    source: 'text',
    sourceDescription: '',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'created_at' | 'name'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Load episodes on mount
  useEffect(() => {
    loadEpisodes();
  }, [loadEpisodes]);

  // Filter and sort episodes
  const filteredAndSortedEpisodes = useMemo(() => {
    let filtered = episodes.filter(episode => {
      const matchesSearch = !searchQuery || 
        episode.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        episode.content.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesSource = sourceFilter === 'all' || episode.source === sourceFilter;
      
      return matchesSearch && matchesSource;
    });

    filtered.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      const comparison = aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      return sortOrder === 'desc' ? -comparison : comparison;
    });

    return filtered;
  }, [episodes, searchQuery, sourceFilter, sortBy, sortOrder]);

  const handleAddEpisode = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.content.trim()) {
      showToastMessage('Name and content are required');
      return;
    }

    try {
      await addEpisode({
        name: formData.name.trim(),
        content: formData.content.trim(),
        source: formData.source,
        sourceDescription: formData.sourceDescription.trim() || undefined,
      });

      setFormData({
        name: '',
        content: '',
        source: 'text',
        sourceDescription: '',
      });
      setIsAddDialogOpen(false);
      showToastMessage('Episode added successfully');
    } catch (error) {
      showToastMessage('Failed to add episode');
    }
  };

  const handleDeleteEpisode = async (episodeUuid: string) => {
    if (!confirm('Are you sure you want to delete this episode? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteEpisode(episodeUuid);
      showToastMessage('Episode deleted successfully');
    } catch (error) {
      showToastMessage('Failed to delete episode');
    }
  };

  const showToastMessage = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'message':
        return '💬';
      case 'json':
        return '📄';
      case 'text':
        return '📝';
      default:
        return '📄';
    }
  };

  const getSourceColor = (source: string) => {
    switch (source) {
      case 'message':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'json':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'text':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className={cn('flex flex-col h-full space-y-4', className)}>
      {/* Header with controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Episodes</h2>
          <p className="text-muted-foreground">
            Manage temporal events and conversational turns in your knowledge graph
          </p>
        </div>
        
        <Button onClick={() => setIsAddDialogOpen(true)} className="flex items-center gap-2">
          <PlusIcon className="w-4 h-4" />
          Add Episode
        </Button>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <input
                type="text"
                placeholder="Search episodes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>

            {/* Source Filter */}
            <Select.Root value={sourceFilter} onValueChange={setSourceFilter}>
              <Select.Trigger className="flex items-center gap-2 px-3 py-2 text-sm border border-input rounded-md min-w-[120px]">
                <Select.Value />
                <ChevronDownIcon className="w-4 h-4" />
              </Select.Trigger>
              <Select.Portal>
                <Select.Content className="bg-popover border rounded-md shadow-lg p-1 z-50">
                  <Select.Item value="all" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                    All Sources
                  </Select.Item>
                  <Select.Item value="text" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                    📝 Text
                  </Select.Item>
                  <Select.Item value="message" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                    💬 Message
                  </Select.Item>
                  <Select.Item value="json" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                    📄 JSON
                  </Select.Item>
                </Select.Content>
              </Select.Portal>
            </Select.Root>

            {/* Sort Controls */}
            <div className="flex items-center gap-2">
              <Select.Root value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
                <Select.Trigger className="flex items-center gap-2 px-3 py-2 text-sm border border-input rounded-md">
                  <Select.Value />
                  <ChevronDownIcon className="w-4 h-4" />
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content className="bg-popover border rounded-md shadow-lg p-1 z-50">
                    <Select.Item value="created_at" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                      Date Created
                    </Select.Item>
                    <Select.Item value="name" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                      Name
                    </Select.Item>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="px-3"
              >
                {sortOrder === 'desc' ? '↓' : '↑'}
              </Button>
            </div>
          </div>

          {/* Results summary */}
          <div className="mt-3 text-sm text-muted-foreground">
            Showing {filteredAndSortedEpisodes.length} of {episodes.length} episodes
          </div>
        </CardContent>
      </Card>

      {/* Episodes List */}
      <div className="flex-1 space-y-3 overflow-y-auto">
        <AnimatePresence>
          {filteredAndSortedEpisodes.map((episode) => (
            <motion.div
              key={episode.uuid}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <Card 
                className={cn(
                  'cursor-pointer transition-all duration-200 hover:shadow-md',
                  selectedEpisode?.uuid === episode.uuid && 'ring-2 ring-primary'
                )}
                onClick={() => setSelectedEpisode(selectedEpisode?.uuid === episode.uuid ? null : episode)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{getSourceIcon(episode.source)}</span>
                        <h3 className="font-semibold text-sm truncate">{episode.name}</h3>
                        <span className={cn(
                          'px-2 py-1 text-xs rounded-full border',
                          getSourceColor(episode.source)
                        )}>
                          {episode.source}
                        </span>
                      </div>
                      
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {episode.content}
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{formatRelativeTime(episode.created_at)}</span>
                        {episode.source_description && (
                          <span>• {episode.source_description}</span>
                        )}
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteEpisode(episode.uuid);
                      }}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredAndSortedEpisodes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              {searchQuery || sourceFilter !== 'all' 
                ? 'No episodes match your filters' 
                : 'No episodes yet. Add your first episode to get started.'}
            </p>
          </div>
        )}
      </div>

      {/* Add Episode Dialog */}
      <Dialog.Root open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40" />
          <Dialog.Content className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-background border rounded-lg shadow-lg p-6 w-full max-w-md z-50">
            <div className="flex items-center justify-between mb-4">
              <Dialog.Title className="text-lg font-semibold">Add New Episode</Dialog.Title>
              <Dialog.Close asChild>
                <Button variant="ghost" size="sm" className="p-1">
                  <Cross2Icon className="w-4 h-4" />
                </Button>
              </Dialog.Close>
            </div>

            <form onSubmit={handleAddEpisode} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2">
                  Name *
                </label>
                <input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Episode name..."
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                  required
                />
              </div>

              <div>
                <label htmlFor="content" className="block text-sm font-medium mb-2">
                  Content *
                </label>
                <textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="Episode content..."
                  rows={4}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                  required
                />
              </div>

              <div>
                <label htmlFor="source" className="block text-sm font-medium mb-2">
                  Source Type
                </label>
                <Select.Root value={formData.source} onValueChange={(value) => setFormData(prev => ({ ...prev, source: value as any }))}>
                  <Select.Trigger className="w-full flex items-center justify-between px-3 py-2 text-sm border border-input rounded-md">
                    <span className="flex items-center gap-2">
                      {getSourceIcon(formData.source)}
                      <Select.Value />
                    </span>
                    <ChevronDownIcon className="w-4 h-4" />
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Content className="bg-popover border rounded-md shadow-lg p-1 z-50">
                      <Select.Item value="text" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                        📝 Text
                      </Select.Item>
                      <Select.Item value="message" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                        💬 Message
                      </Select.Item>
                      <Select.Item value="json" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                        📄 JSON
                      </Select.Item>
                    </Select.Content>
                  </Select.Portal>
                </Select.Root>
              </div>

              <div>
                <label htmlFor="sourceDescription" className="block text-sm font-medium mb-2">
                  Source Description
                </label>
                <input
                  id="sourceDescription"
                  type="text"
                  value={formData.sourceDescription}
                  onChange={(e) => setFormData(prev => ({ ...prev, sourceDescription: e.target.value }))}
                  placeholder="Optional description of the source..."
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? 'Adding...' : 'Add Episode'}
                </Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Toast Notifications */}
      <Toast.Provider swipeDirection="right">
        <Toast.Root
          className="bg-background border rounded-md shadow-lg p-4 flex items-center gap-3"
          open={showToast}
          onOpenChange={setShowToast}
          duration={3000}
        >
          <CheckIcon className="w-5 h-5 text-green-600" />
          <Toast.Title className="text-sm font-medium">{toastMessage}</Toast.Title>
        </Toast.Root>
        <Toast.Viewport className="fixed top-4 right-4 flex flex-col gap-2 w-96 max-w-full z-50" />
      </Toast.Provider>

      {error && (
        <div className="fixed bottom-4 right-4 bg-destructive text-destructive-foreground px-4 py-2 rounded-md shadow-lg">
          {error}
        </div>
      )}
    </div>
  );
}