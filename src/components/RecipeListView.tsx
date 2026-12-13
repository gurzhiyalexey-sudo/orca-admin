import React from 'react';
import { AdminRecipe } from '../types';
import { assetUrl } from '../config';

interface RecipeListViewProps {
  recipes: AdminRecipe[];
  loading: boolean;
  onEdit: (recipe: AdminRecipe) => void;
  onDelete: (recipe: AdminRecipe) => void;
  onCreateNew: () => void;
  onRefresh: () => void;
}

export const RecipeListView: React.FC<RecipeListViewProps> = ({
  recipes,
  loading,
  onEdit,
  onDelete,
  onCreateNew,
  onRefresh,
}) => {
  return (
    <div className="bg-card rounded-2xl border border-line shadow-sm overflow-hidden">
      <div className="p-6 border-b border-line flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-paper/30">
        <div>
          <h2 className="text-2xl font-serif text-ink">Рецепты книги ORCA</h2>
          <p className="text-muted text-xs mt-1">
            Всего блюд в базе: <strong className="text-ink">{recipes.length}</strong>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="px-3 py-2 text-xs font-bold text-muted hover:text-ink hover:bg-sage rounded-lg border border-line transition-colors flex items-center gap-1.5"
          >
            ↻ Обновить
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="px-4 py-2 text-xs font-bold bg-pine hover:bg-pine/90 text-white rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
          >
            + Добавить рецепт
          </button>
        </div>
      </div>

      {loading && recipes.length === 0 ? (
        <div className="p-12 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-pine border-t-transparent" />
          <p className="mt-3 text-muted text-sm">Загрузка списка рецептов...</p>
        </div>
      ) : recipes.length === 0 ? (
        <div className="p-12 text-center text-muted">
          <p className="text-base mb-4">В базе пока нет рецептов.</p>
          <button
            type="button"
            onClick={onCreateNew}
            className="px-4 py-2 text-sm font-bold bg-pine text-white rounded-lg"
          >
            Создать первый рецепт
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-line bg-paper/60 text-xs font-bold uppercase tracking-wider text-muted">
                <th className="py-3 px-4 w-16">№</th>
                <th className="py-3 px-4 w-20">Фото</th>
                <th className="py-3 px-4">Название и описание</th>
                <th className="py-3 px-4">Насадка</th>
                <th className="py-3 px-4">Время</th>
                <th className="py-3 px-4 text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {recipes.map((r, idx) => (
                <tr key={r.slug} className="hover:bg-paper/30 transition-colors">
                  <td className="py-3 px-4 font-mono text-xs text-muted">
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td className="py-3 px-4">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-paper border border-line flex-shrink-0">
                      <img
                        src={assetUrl(r.image_url)}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-ink">{r.title}</div>
                    <div className="text-xs text-muted line-clamp-1">{r.intro}</div>
                    <div className="text-[11px] text-rust font-semibold mt-0.5">
                      {r.category}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-sage text-pine">
                      {r.cut}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-muted whitespace-nowrap">
                    ⏱ {r.time}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(r)}
                        className="px-3 py-1.5 text-xs font-bold text-pine hover:bg-sage rounded-lg transition-colors"
                      >
                        Редактировать
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(r)}
                        className="px-3 py-1.5 text-xs font-bold text-rust hover:bg-red-50 rounded-lg transition-colors"
                      >
                        Удалить
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

