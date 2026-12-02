import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { getApiError } from '../../api/client';

export const fetchPublicMenu = createAsyncThunk('menu/fetchPublic', async (_, { rejectWithValue }) => {
  try {
    const [categoryResponse, productResponse] = await Promise.all([
      api.get('/menu/categories'),
      api.get('/menu/products', { params: { limit: 100 } })
    ]);
    const categories = categoryResponse.data.data.map((category) => ({
      ...category,
      id: category._id,
      icon: 'UtensilsCrossed'
    }));
    const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
    const products = productResponse.data.data.items.map((product) => ({
      ...product,
      id: product._id,
      name: product.title,
      categoryId: product.categoryId,
      category: categoryNames.get(product.categoryId) || 'Other',
      price: product.sellingPrice
    }));
    return { categories, products };
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

const menuSlice = createSlice({
  name: 'menu',
  initialState: { categories: [], items: [], status: 'idle', error: null },
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchPublicMenu.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPublicMenu.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.categories = action.payload.categories;
        state.items = action.payload.products;
      })
      .addCase(fetchPublicMenu.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  }
});

export default menuSlice.reducer;
