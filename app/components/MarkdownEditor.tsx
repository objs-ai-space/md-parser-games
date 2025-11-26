'use client';

import { useState, useEffect } from 'react';

interface MarkdownEditorProps {
  content: string;
  onChange: (content: string) => void;
}

export default function MarkdownEditor({ content, onChange }: MarkdownEditorProps) {
  const [localContent, setLocalContent] = useState(content);

  useEffect(() => {
    setLocalContent(content);
  }, [content]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setLocalContent(newContent);
    onChange(newContent);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="bg-gray-100 dark:bg-gray-800 px-4 py-2 border-b border-gray-300 dark:border-gray-700">
        <h2 className="text-lg font-semibold">Markdown Editor</h2>
      </div>
      <textarea
        value={localContent}
        onChange={handleChange}
        className="flex-1 w-full p-4 font-mono text-sm border-none outline-none resize-none bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
        placeholder="# Gomoku Game&#10;&#10;## Moves&#10;&#10;Game moves will be recorded here..."
      />
    </div>
  );
}

