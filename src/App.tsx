import React, { useState, useEffect, useCallback } from 'react';
import { AdminRecipe } from './types';
import { api, getAuthToken, setOnUnauthorized } from './api';
import { LoginView } from './components/LoginView';
import { RecipeListView } from './components/RecipeListView';
import { RecipeFormModal } from './components/RecipeFormModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { PUBLIC_SITE_URL } from './config';

export const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(Boolean(getAuthToken()));
  const [recipes, setRecipes] = useState<AdminRecipe[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // Modals state
  const [formModalOpen, setFormModalOpen] = useState<boolean>(false);
  const [editingRecipe, setEditingRecipe] = useState<AdminRecipe | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [recipeToDelete, setRecipeToDelete] = useState<AdminRecipe | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  // Setup 401 callback
  useEffect(() => {
    setOnUnauthorized(() => {
      setIsAuthenticated(false);
      setRecipes([]);
    });
  }, []);

  const loadRecipes = useCallback(async () => {
    if (!getAuthToken()) return;
    setLoading(true);
    const res = await api.getRecipes();
    setLoading(false);
    if (res.ok && res.data) {
      setRecipes(res.data);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadRecipes();
    }
  }, [isAuthenticated, loadRecipes]);

  const handleLogout = async () => {
    await api.logout();
    setIsAuthenticated(false);
    setRecipes([]);
  };

  const handleEdit = (recipe: AdminRecipe) => {
    setEditingRecipe(recipe);
    setFormModalOpen(true);
  };

  const handleCreate = () => {
    setEditingRecipe(null);
    setFormModalOpen(true);
  };

  const handleFormSaved = () => {
    setFormModalOpen(false);
    setEditingRecipe(null);
    loadRecipes();
  };

  const handleDeleteClick = (recipe: AdminRecipe) => {
    setRecipeToDelete(recipe);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!recipeToDelete) return;
    setDeleting(true);
    const res = await api.deleteRecipe(recipeToDelete.slug);
    setDeleting(false);
    setDeleteModalOpen(false);
    setRecipeToDelete(null);
    if (res.ok) {
      loadRecipes();
    }
  };

  if (!isAuthenticated) {
    return <LoginView onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      {/* Top Navbar */}
      <header className="bg-night text-white px-6 py-3 border-b border-line/20 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-card/10 rounded-lg px-2.5 py-1 flex items-center">
              <img src="/assets/logo.png" alt="ORCA" className="h-5" />
            </div>
            <div className="border-l border-white/20 pl-4">
              <h1 className="text-sm font-bold tracking-wide">Панель управления</h1>
              <p className="text-[11px] text-gray-400">Книга рецептов</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <a
              href={PUBLIC_SITE_URL}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-gray-300 hover:text-white transition-colors flex items-center gap-1 font-bold"
            >
              Перейти на сайт ↗
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="text-xs px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors font-bold"
            >
              Выйти
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        <RecipeListView
          recipes={recipes}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
          onCreateNew={handleCreate}
          onRefresh={loadRecipes}
        />
      </main>

      {/* Form Modal */}
      {formModalOpen && (
        <RecipeFormModal
          recipe={editingRecipe}
          onClose={() => {
            setFormModalOpen(false);
            setEditingRecipe(null);
          }}
          onSaved={handleFormSaved}
        />
      )}

      {/* Delete Modal */}
      {deleteModalOpen && recipeToDelete && (
        <DeleteConfirmModal
          recipeTitle={recipeToDelete.title}
          loading={deleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => {
            setDeleteModalOpen(false);
            setRecipeToDelete(null);
          }}
        />
      )}
    </div>
  );
};
