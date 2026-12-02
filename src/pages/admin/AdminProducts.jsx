import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Edit, ImagePlus, Plus, Search, Trash2, X } from 'lucide-react';
import {
  deleteCategory,
  deleteProduct,
  fetchAdminProducts,
  saveCategory,
  saveProduct,
  selectAdminCategory,
  setProductAvailability
} from '../../features/admin/adminSlice';
import { formatCurrency } from '../../utils/calculations';

const emptyCategory = { name: '', description: '', image: '', sortOrder: 0, isActive: true };
const emptyProduct = {
  title: '',
  description: '',
  sellingPrice: '',
  costPrice: '',
  image: '',
  isAvailable: true,
  sortOrder: 0
};

export function AdminProducts() {
  const dispatch = useDispatch();
  const { categories, products, selectedCategoryId, productsStatus, error } = useSelector((state) => state.admin);
  const [query, setQuery] = useState('');
  const [categoryForm, setCategoryForm] = useState(null);
  const [productForm, setProductForm] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const selectedCategory = categories.find((category) => category._id === selectedCategoryId);
  const visibleProducts = useMemo(() => products.filter((product) => {
    const categoryMatches = !selectedCategoryId || product.categoryId === selectedCategoryId;
    const queryMatches = !query.trim() || `${product.title} ${product.description}`.toLowerCase().includes(query.toLowerCase());
    return categoryMatches && queryMatches;
  }), [products, query, selectedCategoryId]);

  const selectCategory = (id) => dispatch(selectAdminCategory(id));

  const handleSaveCategory = async (event) => {
    event.preventDefault();
    setSaving(true);
    setLocalError('');
    try {
      const saved = await dispatch(saveCategory({
        id: categoryForm.id,
        values: categoryForm.values
      })).unwrap();
      if (!categoryForm.id) dispatch(selectAdminCategory(saved._id));
      setCategoryForm(null);
    } catch (saveError) {
      setLocalError(saveError);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    setLocalError('');
    try {
      await dispatch(deleteCategory(category._id)).unwrap();
      dispatch(fetchAdminCategories());
    } catch (deleteError) {
      setLocalError(deleteError);
    }
  };

  const handleSaveProduct = async (event) => {
    event.preventDefault();
    if (!selectedCategoryId) {
      setLocalError('Create or select a category first.');
      return;
    }
    setSaving(true);
    setLocalError('');
    try {
      await dispatch(saveProduct({
        id: productForm.id,
        values: { ...productForm.values, categoryId: selectedCategoryId },
        imageFile
      })).unwrap();
      dispatch(fetchAdminProducts());
      setProductForm(null);
      setImageFile(null);
      setImagePreview('');
    } catch (saveError) {
      setLocalError(saveError);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.title}"?`)) return;
    setLocalError('');
    try {
      await dispatch(deleteProduct(product._id)).unwrap();
    } catch (deleteError) {
      setLocalError(deleteError);
    }
  };

  return (
    <section>
      <div className="admin-page-heading">
        <div><span className="admin-kicker">CATALOG</span><h1>Products</h1><p>Manage menu categories and the products customers can order.</p></div>
        <div className="admin-heading-actions">
          <button className="admin-secondary-btn" onClick={() => setCategoryForm({ id: null, values: { ...emptyCategory } })}><Plus size={17} />Add category</button>
          <button className="admin-primary-btn" disabled={!selectedCategoryId} onClick={() => { setImageFile(null); setImagePreview(''); setProductForm({ id: null, values: { ...emptyProduct } }); }}><Plus size={17} />Add product</button>
        </div>
      </div>

      {(localError || error) && <div className="admin-alert error">{localError || error}</div>}

      <div className="admin-category-cards">
        {categories.map((category) => (
          <article key={category._id} className={`admin-category-card${category._id === selectedCategoryId ? ' selected' : ''}`}>
            <button type="button" className="admin-category-select" onClick={() => selectCategory(category._id)}>
              <strong>{category.name}</strong>
              <small>{products.filter((item) => item.categoryId === category._id).length} products</small>
            </button>
            <div className="admin-category-actions">
              <button title="Edit category" onClick={() => setCategoryForm({ id: category._id, values: {
                name: category.name, description: category.description || '', image: category.image || '',
                sortOrder: category.sortOrder || 0, isActive: category.isActive
              } })}><Edit size={14} /></button>
              <button title="Delete category" className="danger-icon-btn" onClick={() => handleDeleteCategory(category)}><Trash2 size={14} /></button>
            </div>
          </article>
        ))}
        {!categories.length && <div className="admin-empty">No categories yet. Add your first category to start building the menu.</div>}
      </div>

      <div className={`admin-product-layout${productForm ? ' with-form' : ''}`}>
        <div className="admin-panel admin-product-panel">
          <div className="admin-table-toolbar">
            <div><h2>{selectedCategory?.name || 'All products'}</h2><span>{visibleProducts.length} items</span></div>
            <label className="admin-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products" /></label>
          </div>
          {productsStatus === 'loading' ? <div className="admin-empty">Loading products…</div> : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Product</th><th>Description</th><th>Sell price</th><th>Cost</th><th>Availability</th><th>Actions</th></tr></thead>
                <tbody>
                  {visibleProducts.map((product) => (
                    <tr key={product._id}>
                      <td><div className="admin-product-cell"><img src={product.image || '/images/masala_dosa.jpg'} alt="" /><strong>{product.title}</strong></div></td>
                      <td className="admin-description-cell">{product.description || '—'}</td>
                      <td>{formatCurrency(product.sellingPrice)}</td>
                      <td>{formatCurrency(product.costPrice)}</td>
                      <td><button className={`admin-status-toggle${product.isAvailable ? ' available' : ''}`} onClick={() => dispatch(setProductAvailability({ id: product._id, isAvailable: !product.isAvailable }))}>{product.isAvailable ? 'Available' : 'Sold out'}</button></td>
                      <td><div className="admin-row-actions">
                        <button title="Edit product" onClick={() => { setImageFile(null); setProductForm({ id: product._id, values: {
                          title: product.title, description: product.description || '', sellingPrice: product.sellingPrice,
                          costPrice: product.costPrice, image: product.image || '', isAvailable: product.isAvailable,
                          sortOrder: product.sortOrder || 0
                        } }); }}><Edit size={15} /></button>
                        <button className="danger-icon-btn" title="Delete product" onClick={() => handleDeleteProduct(product)}><Trash2 size={15} /></button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!visibleProducts.length && <div className="admin-empty">{query ? 'No matching products.' : 'No products in this category yet.'}</div>}
            </div>
          )}
        </div>

        {productForm && (
          <form className="admin-panel admin-product-form" onSubmit={handleSaveProduct}>
            <div className="admin-form-heading"><div><span className="admin-kicker">{productForm.id ? 'EDIT ITEM' : 'NEW ITEM'}</span><h2>{productForm.id ? 'Update product' : 'Add product'}</h2></div><button type="button" onClick={() => setProductForm(null)} aria-label="Close"><X size={18} /></button></div>
            <label>Product title<input required maxLength="120" value={productForm.values.title} onChange={(event) => setProductForm({ ...productForm, values: { ...productForm.values, title: event.target.value } })} /></label>
            <label>Description<textarea rows="3" maxLength="1000" value={productForm.values.description} onChange={(event) => setProductForm({ ...productForm, values: { ...productForm.values, description: event.target.value } })} /></label>
            <div className="admin-form-two">
              <label>Selling price (₹)<input required type="number" min="0.01" step="0.01" value={productForm.values.sellingPrice} onChange={(event) => setProductForm({ ...productForm, values: { ...productForm.values, sellingPrice: event.target.value } })} /></label>
              <label>Cost price (₹)<input required type="number" min="0" step="0.01" value={productForm.values.costPrice} onChange={(event) => setProductForm({ ...productForm, values: { ...productForm.values, costPrice: event.target.value } })} /></label>
            </div>
            <label className="admin-upload-label"><ImagePlus size={18} />Product image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { const file = event.target.files?.[0] || null; setImageFile(file); setImagePreview(file ? URL.createObjectURL(file) : ''); }} /></label>
            {(imagePreview || productForm.values.image) && <img className="admin-image-preview" src={imagePreview || productForm.values.image} alt="Product preview" />}
            <label className="admin-checkbox-label"><input type="checkbox" checked={productForm.values.isAvailable} onChange={(event) => setProductForm({ ...productForm, values: { ...productForm.values, isAvailable: event.target.checked } })} />Available for ordering</label>
            {localError && <div className="form-error">{localError}</div>}
            <div className="admin-form-actions"><button type="button" className="admin-secondary-btn" onClick={() => { setProductForm(null); setImageFile(null); setImagePreview(''); }}>Cancel</button><button className="admin-primary-btn" disabled={saving}>{saving ? 'Saving…' : 'Save product'}</button></div>
          </form>
        )}
      </div>

      {categoryForm && (
        <div className="admin-modal-backdrop" onClick={() => setCategoryForm(null)}>
          <form className="admin-modal" onSubmit={handleSaveCategory} onClick={(event) => event.stopPropagation()}>
            <div className="admin-form-heading"><div><span className="admin-kicker">MENU GROUP</span><h2>{categoryForm.id ? 'Edit category' : 'New category'}</h2></div><button type="button" onClick={() => setCategoryForm(null)} aria-label="Close"><X size={18} /></button></div>
            <label>Category name<input required maxLength="80" value={categoryForm.values.name} onChange={(event) => setCategoryForm({ ...categoryForm, values: { ...categoryForm.values, name: event.target.value } })} /></label>
            <label>Description<textarea rows="3" value={categoryForm.values.description} onChange={(event) => setCategoryForm({ ...categoryForm, values: { ...categoryForm.values, description: event.target.value } })} /></label>
            {localError && <div className="form-error">{localError}</div>}
            <div className="admin-form-actions"><button type="button" className="admin-secondary-btn" onClick={() => setCategoryForm(null)}>Cancel</button><button className="admin-primary-btn" disabled={saving}>{saving ? 'Saving…' : 'Save category'}</button></div>
          </form>
        </div>
      )}
    </section>
  );
}
