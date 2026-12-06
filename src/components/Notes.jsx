import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { FileText, Plus, Trash2, Search, Tag, Save, Edit3 } from 'lucide-react';

export default function Notes() {
  const { notes, addNote, updateNote, deleteNote } = useData();
  const [search, setSearch] = useState('');
  const [selectedNoteId, setSelectedNoteId] = useState(notes.length > 0 ? notes[0]._id : null);
  const [activeCategory, setActiveCategory] = useState('All');

  // Editor states
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState('General');
  const [isEditing, setIsEditing] = useState(false);

  const selectedNote = notes.find(n => n._id === selectedNoteId);

  const startEditNote = (note) => {
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditCategory(note.category);
    setSelectedNoteId(note._id);
    setIsEditing(true);
  };

  const handleCreateNote = () => {
    const defaultNote = {
      title: 'Untitled Note',
      content: 'Write notes in markdown here...',
      category: 'General'
    };
    addNote(defaultNote);
    // Auto-select new note
    setTimeout(() => {
      if (notes.length > 0) {
        setSelectedNoteId(notes[0]._id);
      }
    }, 100);
  };

  const handleSaveNote = () => {
    if (!selectedNoteId) return;
    updateNote(selectedNoteId, {
      title: editTitle,
      content: editContent,
      category: editCategory
    });
    setIsEditing(false);
  };

  const handleDeleteNote = (noteId) => {
    deleteNote(noteId);
    if (selectedNoteId === noteId) {
      setSelectedNoteId(notes.length > 1 ? notes.find(n => n._id !== noteId)?._id : null);
      setIsEditing(false);
    }
  };

  // Filters
  const uniqueCategories = ['All', ...new Set(notes.map(n => n.category))];
  
  const filteredNotes = notes.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(search.toLowerCase()) || 
                          n.content.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'All' || n.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FileText size={24} className="text-gold" /> Success Notebook
          </h2>
          <p className="text-sm text-dark-muted">
            Jot down strategic directives, log system notes, and query archived reports.
          </p>
        </div>
        <button
          onClick={handleCreateNote}
          className="btn-gold flex items-center gap-1.5 text-xs py-2 px-4 uppercase font-bold"
        >
          <Plus size={16} /> New Note
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-210px)] min-h-[480px]">
        
        {/* Left Column: Notes Directory List */}
        <div className="glass-card p-4 border-gold/10 flex flex-col justify-between h-full">
          <div className="space-y-4">
            
            {/* Search Input */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-muted">
                <Search size={14} />
              </span>
              <input
                type="text"
                placeholder="Search notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-9 py-1.5 text-xs"
              />
            </div>

            {/* Category pills list */}
            <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-none">
              {uniqueCategories.map((cat, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider cursor-pointer whitespace-nowrap transition-all ${
                    activeCategory === cat
                      ? 'bg-gold text-black font-semibold'
                      : 'bg-dark-surface/50 text-dark-muted hover:text-white border border-gold/5'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Notes List */}
            <div className="space-y-2 max-h-[300px] lg:max-h-[350px] overflow-y-auto pr-1">
              {filteredNotes.length === 0 ? (
                <p className="text-xs text-dark-muted italic py-10 text-center">No notes found.</p>
              ) : (
                filteredNotes.map((note) => (
                  <div
                    key={note._id}
                    onClick={() => {
                      setSelectedNoteId(note._id);
                      setIsEditing(false);
                    }}
                    className={`p-3 rounded-lg border text-left cursor-pointer transition-all duration-200 ${
                      selectedNoteId === note._id
                        ? 'bg-gold/10 border-gold text-white'
                        : 'bg-dark-surface/20 border-gold/5 text-slate-300 hover:border-gold/20'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-bold text-xs truncate max-w-[130px]">{note.title}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteNote(note._id);
                        }}
                        className="text-dark-muted hover:text-red-400 p-0.5"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <p className="text-[10px] text-dark-muted truncate mt-1">{note.content}</p>
                    <div className="flex justify-between items-center mt-2 text-[9px] text-dark-muted font-mono uppercase">
                      <span>{note.category}</span>
                      <span>{new Date(note.updatedAt || new Date()).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        </div>

        {/* Right Column: Active Editor View */}
        <div className="lg:col-span-2 glass-card p-5 border-gold/10 h-full flex flex-col justify-between">
          {selectedNote ? (
            isEditing ? (
              // Editing Form View
              <div className="flex-1 flex flex-col justify-between h-full space-y-4">
                <div className="space-y-3 flex-1 flex flex-col">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="input-field py-1.5 text-xs font-bold"
                        placeholder="Note Title"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="input-field py-1.5 text-xs"
                        placeholder="Category (e.g. Code)"
                      />
                    </div>
                  </div>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full flex-1 bg-dark-surface border border-gold/15 rounded-lg p-3 text-xs text-white placeholder-dark-muted focus:outline-none focus:border-gold/60 focus:shadow-gold-glow resize-none min-h-[220px]"
                    placeholder="Write details in markdown..."
                  />
                </div>
                <div className="flex justify-end gap-3 pt-3 border-t border-gold/5">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="btn-outline px-4 py-1.5 text-[10px] uppercase font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveNote}
                    className="btn-gold px-4 py-1.5 text-[10px] uppercase font-bold flex items-center gap-1"
                  >
                    <Save size={12} /> Save Changes
                  </button>
                </div>
              </div>
            ) : (
              // Read / Markdown View
              <div className="flex-1 flex flex-col justify-between h-full">
                <div>
                  <div className="flex justify-between items-center mb-4 pb-2 border-b border-gold/5">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] px-2 py-0.5 rounded bg-gold/10 text-gold border border-gold/20 uppercase font-bold tracking-wider">
                        {selectedNote.category}
                      </span>
                      <h3 className="font-extrabold text-white text-base font-sans leading-none">{selectedNote.title}</h3>
                    </div>
                    <button
                      onClick={() => startEditNote(selectedNote)}
                      className="btn-outline py-1 px-2.5 text-[9px] uppercase font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 size={10} /> Edit Code
                    </button>
                  </div>
                  <div className="text-xs text-slate-300 leading-relaxed font-mono whitespace-pre-wrap max-h-[280px] overflow-y-auto pr-1">
                    {selectedNote.content}
                  </div>
                </div>
                
                <div className="border-t border-gold/5 pt-3 text-right text-[9px] text-dark-muted font-mono uppercase">
                  Last write time: {new Date(selectedNote.updatedAt || new Date()).toLocaleString()}
                </div>
              </div>
            )
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-dark-muted italic">
              Create or select a note card to display content logs in editor.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

