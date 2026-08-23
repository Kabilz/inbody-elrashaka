'use client';

import { deleteCategory } from '@/actions/categories';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

export default function DeleteCategoryButton({ categoryId }: { categoryId: string }) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="flex items-center gap-1">
        <span className="text-xs text-red-600">حذف؟</span>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-xs text-red-600 hover:bg-red-50"
          onClick={async () => {
            await deleteCategory(categoryId);
            setConfirming(false);
          }}
        >
          نعم
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-xs"
          onClick={() => setConfirming(false)}
        >
          لا
        </Button>
      </div>
    );
  }

  return (
    <Button variant="ghost" size="icon" onClick={() => setConfirming(true)}>
      <Trash2 className="h-4 w-4 text-red-600" />
    </Button>
  );
}
