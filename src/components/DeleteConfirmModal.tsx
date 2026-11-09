import React from 'react';

interface DeleteConfirmModalProps {
  recipeTitle: string;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  recipeTitle,
  loading,
  onConfirm,
  onCancel,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-night/50 backdrop-blur-sm">
      <div className="bg-card w-full max-w-md rounded-2xl p-6 shadow-xl border border-line">
        <h3 className="text-xl font-serif text-ink mb-2">Удаление рецепта</h3>
        <p className="text-muted text-sm mb-6">
          Вы действительно хотите удалить рецепт{' '}
          <strong className="text-ink font-bold">«{recipeTitle}»</strong>? Это
          действие нельзя будет отменить.
        </p>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="px-4 py-2 text-sm font-bold text-muted hover:text-ink hover:bg-sage rounded-lg transition-colors"
          >
            Отмена
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-bold bg-rust hover:bg-rust/90 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Удаление...
              </>
            ) : (
              'Удалить'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

