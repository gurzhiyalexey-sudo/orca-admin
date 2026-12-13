import React, { useState } from 'react';
import { AdminRecipe, Ingredient, Step } from '../types';
import { api } from '../api';
import { assetUrl } from '../config';

interface RecipeFormModalProps {
  recipe?: AdminRecipe | null;
  onClose: () => void;
  onSaved: () => void;
}

export const RecipeFormModal: React.FC<RecipeFormModalProps> = ({
  recipe,
  onClose,
  onSaved,
}) => {
  const isEdit = Boolean(recipe);

  // Form states
  const [title, setTitle] = useState(recipe?.title || '');
  const [intro, setIntro] = useState(recipe?.intro || '');
  const [category, setCategory] = useState(recipe?.category || 'Салаты');
  const [cutGroup, setCutGroup] = useState<'cubes' | 'slices' | 'sticks' | 'grater'>(
    recipe?.cut_group || 'cubes'
  );
  const [cut, setCut] = useState(recipe?.cut || '');
  const [shortCut, setShortCut] = useState(recipe?.short_cut || '');
  const [time, setTime] = useState(recipe?.time || '');
  const [footnote, setFootnote] = useState(recipe?.footnote || '');
  const [tipTitle, setTipTitle] = useState(recipe?.tip_title || '');
  const [tip, setTip] = useState(recipe?.tip || '');

  // Dynamic lists
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    recipe?.ingredients?.length
      ? recipe.ingredients.map((i) => ({ ...i }))
      : [{ name: '', quantity: '' }]
  );

  const [steps, setSteps] = useState<Step[]>(
    recipe?.steps?.length
      ? recipe.steps.map((s) => ({ ...s, scale_oil: Boolean(s.scale_oil) }))
      : [{ title: '', body: '', scale_oil: false }]
  );

  // Image handling
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(recipe?.image_url ? assetUrl(recipe.image_url) : null);

  // Status & Validation
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  // Ingredient helpers
  const handleAddIngredient = () => {
    setIngredients([...ingredients, { name: '', quantity: '' }]);
  };

  const handleRemoveIngredient = (index: number) => {
    if (ingredients.length > 1) {
      setIngredients(ingredients.filter((_, i) => i !== index));
    }
  };

  const handleIngredientChange = (
    index: number,
    field: keyof Ingredient,
    value: string
  ) => {
    const updated = [...ingredients];
    updated[index][field] = value;
    setIngredients(updated);
  };

  const moveIngredient = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= ingredients.length) return;
    const updated = [...ingredients];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setIngredients(updated);
  };

  // Step helpers
  const handleAddStep = () => {
    setSteps([...steps, { title: '', body: '', scale_oil: false }]);
  };

  const handleRemoveStep = (index: number) => {
    if (steps.length > 1) {
      setSteps(steps.filter((_, i) => i !== index));
    }
  };

  const handleStepChange = (
    index: number,
    field: keyof Step,
    value: any
  ) => {
    const updated = [...steps];
    updated[index] = { ...updated[index], [field]: value };
    setSteps(updated);
  };

  const moveStep = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= steps.length) return;
    const updated = [...steps];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setSteps(updated);
  };

  // Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setGeneralError(null);

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('intro', intro.trim());
    formData.append('category', category.trim());
    formData.append('cut_group', cutGroup);
    formData.append('cut', cut.trim());
    formData.append('short_cut', shortCut.trim());
    formData.append('time', time.trim());

    if (footnote.trim()) formData.append('footnote', footnote.trim());
    if (tipTitle.trim()) formData.append('tip_title', tipTitle.trim());
    if (tip.trim()) formData.append('tip', tip.trim());

    if (selectedFile) {
      formData.append('image', selectedFile);
    }

    ingredients.forEach((ing, i) => {
      formData.append(`ingredients[${i}][name]`, ing.name.trim());
      formData.append(`ingredients[${i}][quantity]`, ing.quantity.trim());
    });

    steps.forEach((step, i) => {
      formData.append(`steps[${i}][title]`, step.title.trim());
      formData.append(`steps[${i}][body]`, step.body.trim());
      formData.append(`steps[${i}][scale_oil]`, step.scale_oil ? '1' : '0');
    });

    let res;
    if (isEdit && recipe) {
      res = await api.updateRecipe(recipe.slug, formData);
    } else {
      res = await api.createRecipe(formData);
    }

    setSubmitting(false);

    if (res.ok) {
      onSaved();
    } else {
      if (res.errors) {
        setErrors(res.errors);
      }
      setGeneralError(res.message || 'Ошибка при сохранении рецепта');
    }
  };

  const getFieldError = (key: string): string | null => {
    const err = errors[key];
    if (!err) return null;
    return Array.isArray(err) ? err[0] : String(err);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-night/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-card w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl border border-line flex flex-col my-auto overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-line flex items-center justify-between bg-paper/50">
          <h2 className="text-xl font-serif text-ink">
            {isEdit ? `Редактирование: ${recipe?.title}` : 'Новый рецепт'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-muted hover:text-ink text-2xl leading-none px-2 py-1"
          >
            ×
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {generalError && (
            <div className="p-4 bg-red-50 border border-red-200 text-rust rounded-lg text-sm">
              {generalError}
            </div>
          )}

          {/* Basic Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
                Название рецепта *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-line rounded-lg text-sm bg-white text-ink focus:ring-2 focus:ring-pine/30 focus:border-pine outline-none"
                placeholder="Оливье с колбасой"
              />
              {getFieldError('title') && (
                <p className="text-rust text-xs mt-1">{getFieldError('title')}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
                Категория *
              </label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-line rounded-lg text-sm bg-white text-ink focus:ring-2 focus:ring-pine/30 focus:border-pine outline-none"
                placeholder="Салаты, Супы, Горячее, Закуски..."
              />
              {getFieldError('category') && (
                <p className="text-rust text-xs mt-1">{getFieldError('category')}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Краткое описание (Intro) *
            </label>
            <textarea
              required
              rows={2}
              value={intro}
              onChange={(e) => setIntro(e.target.value)}
              className="w-full px-3 py-2 border border-line rounded-lg text-sm bg-white text-ink focus:ring-2 focus:ring-pine/30 focus:border-pine outline-none"
              placeholder="Классический праздничный салат..."
            />
            {getFieldError('intro') && (
              <p className="text-rust text-xs mt-1">{getFieldError('intro')}</p>
            )}
          </div>

          {/* Cut & Time Settings */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
                Группа насадки *
              </label>
              <select
                value={cutGroup}
                onChange={(e) => setCutGroup(e.target.value as any)}
                className="w-full px-3 py-2 border border-line rounded-lg text-sm bg-white text-ink focus:ring-2 focus:ring-pine/30 focus:border-pine outline-none"
              >
                <option value="cubes">Кубики (cubes)</option>
                <option value="slices">Ломтики (slices)</option>
                <option value="sticks">Соломка (sticks)</option>
                <option value="grater">Тёрка (grater)</option>
              </select>
              {getFieldError('cut_group') && (
                <p className="text-rust text-xs mt-1">{getFieldError('cut_group')}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
                Насадка (полная) *
              </label>
              <input
                type="text"
                required
                value={cut}
                onChange={(e) => setCut(e.target.value)}
                className="w-full px-3 py-2 border border-line rounded-lg text-sm bg-white text-ink focus:ring-2 focus:ring-pine/30 focus:border-pine outline-none"
                placeholder="Кубики 6 × 6 или 9 × 9 мм"
              />
              {getFieldError('cut') && (
                <p className="text-rust text-xs mt-1">{getFieldError('cut')}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
                Насадка (краткая) *
              </label>
              <input
                type="text"
                required
                value={shortCut}
                onChange={(e) => setShortCut(e.target.value)}
                className="w-full px-3 py-2 border border-line rounded-lg text-sm bg-white text-ink focus:ring-2 focus:ring-pine/30 focus:border-pine outline-none"
                placeholder="Кубики 6 × 6"
              />
              {getFieldError('short_cut') && (
                <p className="text-rust text-xs mt-1">{getFieldError('short_cut')}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
                Время приготовления *
              </label>
              <input
                type="text"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 border border-line rounded-lg text-sm bg-white text-ink focus:ring-2 focus:ring-pine/30 focus:border-pine outline-none"
                placeholder="20 мин"
              />
              {getFieldError('time') && (
                <p className="text-rust text-xs mt-1">{getFieldError('time')}</p>
              )}
            </div>
          </div>

          {/* Image Upload & Preview */}
          <div className="border border-line rounded-xl p-4 bg-paper/40">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
              Изображение блюда {isEdit ? '(оставьте пустым для сохранения текущего)' : '*'}
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {previewUrl ? (
                <div className="w-32 h-32 rounded-xl overflow-hidden bg-white border border-line flex-shrink-0 relative">
                  <img
                    src={previewUrl}
                    alt="Предпросмотр"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-32 h-32 rounded-xl border-2 border-dashed border-line flex items-center justify-center text-muted text-xs text-center p-2 flex-shrink-0">
                  Нет фото
                </div>
              )}
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="text-sm text-muted file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-bold file:bg-sage file:text-pine hover:file:bg-pine hover:file:text-white file:transition-colors cursor-pointer"
                />
                <p className="text-xs text-muted mt-2">
                  Поддерживаются форматы JPEG, PNG, WebP (макс. 5 МиБ)
                </p>
                {getFieldError('image') && (
                  <p className="text-rust text-xs mt-1">{getFieldError('image')}</p>
                )}
              </div>
            </div>
          </div>

          {/* Ingredients Section */}
          <div className="border border-line rounded-xl p-4 bg-white">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-ink text-sm uppercase tracking-wider">
                Ингредиенты (на 4 порции) *
              </h3>
              <button
                type="button"
                onClick={handleAddIngredient}
                className="text-xs font-bold px-3 py-1.5 bg-sage text-pine hover:bg-pine hover:text-white rounded-lg transition-colors"
              >
                + Добавить ингредиент
              </button>
            </div>
            {getFieldError('ingredients') && (
              <p className="text-rust text-xs mb-2">{getFieldError('ingredients')}</p>
            )}

            <div className="space-y-2">
              {ingredients.map((ing, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-xs font-bold text-muted w-6 text-center">
                    {i + 1}
                  </span>
                  <input
                    type="text"
                    required
                    value={ing.name}
                    onChange={(e) => handleIngredientChange(i, 'name', e.target.value)}
                    placeholder="Название (напр. Варёный картофель)"
                    className="flex-1 px-3 py-1.5 border border-line rounded-lg text-sm bg-white text-ink outline-none focus:border-pine"
                  />
                  <input
                    type="text"
                    required
                    value={ing.quantity}
                    onChange={(e) => handleIngredientChange(i, 'quantity', e.target.value)}
                    placeholder="Количество (напр. 300 г · 3 шт.)"
                    className="w-48 px-3 py-1.5 border border-line rounded-lg text-sm bg-white text-ink outline-none focus:border-pine"
                  />
                  <button
                    type="button"
                    title="Вверх"
                    disabled={i === 0}
                    onClick={() => moveIngredient(i, 'up')}
                    className="px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-30"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    title="Вниз"
                    disabled={i === ingredients.length - 1}
                    onClick={() => moveIngredient(i, 'down')}
                    className="px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-30"
                  >
                    ▼
                  </button>
                  <button
                    type="button"
                    title="Удалить"
                    disabled={ingredients.length <= 1}
                    onClick={() => handleRemoveIngredient(i)}
                    className="px-2 py-1 text-rust hover:bg-red-50 rounded text-xs disabled:opacity-30"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Steps Section */}
          <div className="border border-line rounded-xl p-4 bg-white">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-ink text-sm uppercase tracking-wider">
                Шаги приготовления *
              </h3>
              <button
                type="button"
                onClick={handleAddStep}
                className="text-xs font-bold px-3 py-1.5 bg-sage text-pine hover:bg-pine hover:text-white rounded-lg transition-colors"
              >
                + Добавить шаг
              </button>
            </div>
            {getFieldError('steps') && (
              <p className="text-rust text-xs mb-2">{getFieldError('steps')}</p>
            )}

            <div className="space-y-4">
              {steps.map((step, i) => (
                <div key={i} className="p-3 border border-line rounded-lg bg-paper/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-rust bg-step px-2 py-0.5 rounded">
                      Шаг {i + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Вверх"
                        disabled={i === 0}
                        onClick={() => moveStep(i, 'up')}
                        className="px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-30"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        title="Вниз"
                        disabled={i === steps.length - 1}
                        onClick={() => moveStep(i, 'down')}
                        className="px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-30"
                      >
                        ▼
                      </button>
                      <button
                        type="button"
                        title="Удалить шаг"
                        disabled={steps.length <= 1}
                        onClick={() => handleRemoveStep(i)}
                        className="px-2 py-1 text-rust hover:bg-red-50 rounded text-xs disabled:opacity-30"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    required
                    value={step.title}
                    onChange={(e) => handleStepChange(i, 'title', e.target.value)}
                    placeholder="Заголовок шага (напр. Подготовьте овощи)"
                    className="w-full px-3 py-1.5 border border-line rounded-lg text-sm bg-white text-ink outline-none focus:border-pine mb-2 font-bold"
                  />

                  <textarea
                    required
                    rows={2}
                    value={step.body}
                    onChange={(e) => handleStepChange(i, 'body', e.target.value)}
                    placeholder="Описание действий..."
                    className="w-full px-3 py-1.5 border border-line rounded-lg text-sm bg-white text-ink outline-none focus:border-pine mb-2"
                  />

                  <label className="flex items-center gap-2 cursor-pointer text-xs text-muted hover:text-ink">
                    <input
                      type="checkbox"
                      checked={step.scale_oil}
                      onChange={(e) => handleStepChange(i, 'scale_oil', e.target.checked)}
                      className="rounded text-pine focus:ring-pine"
                    />
                    <span>Пересчитывать граммы масла по порциям</span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Footnote & Tip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
                Заметка к ингредиентам (сноска)
              </label>
              <input
                type="text"
                value={footnote}
                onChange={(e) => setFootnote(e.target.value)}
                placeholder="Вес овощей указан после очистки."
                className="w-full px-3 py-2 border border-line rounded-lg text-sm bg-white text-ink outline-none focus:border-pine"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
                Заголовок совета ORCA
              </label>
              <input
                type="text"
                value={tipTitle}
                onChange={(e) => setTipTitle(e.target.value)}
                placeholder="Ровная готовность"
                className="w-full px-3 py-2 border border-line rounded-lg text-sm bg-white text-ink outline-none focus:border-pine"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Текст совета ORCA
            </label>
            <textarea
              rows={2}
              value={tip}
              onChange={(e) => setTip(e.target.value)}
              placeholder="Совет по нарезке или приготовлению..."
              className="w-full px-3 py-2 border border-line rounded-lg text-sm bg-white text-ink outline-none focus:border-pine"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-line flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-bold text-muted hover:text-ink hover:bg-sage rounded-lg transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm font-bold bg-pine hover:bg-pine/90 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Сохранение...
                </>
              ) : (
                'Сохранить рецепт'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

