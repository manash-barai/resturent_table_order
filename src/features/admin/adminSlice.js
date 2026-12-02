import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { getApiError } from '../../api/client';

function dataOf(response) {
  return response.data.data;
}

export const fetchAdminCategories = createAsyncThunk('admin/categories', async (_, { rejectWithValue }) => {
  try {
    return dataOf(await api.get('/categories'));
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const fetchAdminProducts = createAsyncThunk('admin/products', async (params = {}, { rejectWithValue }) => {
  try {
    const firstPage = dataOf(await api.get('/products', { params: { limit: 100, ...params, page: 1 } }));
    if (firstPage.pagination.pages <= 1) return firstPage;
    const remainingPages = await Promise.all(
      Array.from({ length: firstPage.pagination.pages - 1 }, (_, index) =>
        api.get('/products', { params: { limit: 100, ...params, page: index + 2 } })
      )
    );
    return {
      ...firstPage,
      items: [...firstPage.items, ...remainingPages.flatMap((response) => response.data.data.items)]
    };
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const saveCategory = createAsyncThunk('admin/saveCategory', async ({ id, values }, { rejectWithValue }) => {
  try {
    const response = id
      ? await api.put(`/categories/${id}`, values)
      : await api.post('/categories', values);
    return dataOf(response);
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const deleteCategory = createAsyncThunk('admin/deleteCategory', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/categories/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const saveProduct = createAsyncThunk('admin/saveProduct', async ({ id, values, imageFile }, { rejectWithValue }) => {
  try {
    let image = values.image || '';
    if (imageFile) {
      const body = new FormData();
      body.append('image', imageFile);
      const upload = await api.post('/admin/upload/image', body, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      image = upload.data.data.url;
    }
    const payload = {
      categoryId: values.categoryId,
      title: values.title.trim(),
      description: values.description.trim(),
      sellingPrice: Number(values.sellingPrice),
      costPrice: Number(values.costPrice),
      image,
      isAvailable: Boolean(values.isAvailable),
      sortOrder: Number(values.sortOrder) || 0
    };
    const response = id
      ? await api.put(`/products/${id}`, payload)
      : await api.post('/products', payload);
    return dataOf(response);
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const deleteProduct = createAsyncThunk('admin/deleteProduct', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/products/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const setProductAvailability = createAsyncThunk('admin/productAvailability', async ({ id, isAvailable }, { rejectWithValue }) => {
  try {
    const response = await api.patch(`/products/${id}/availability`, { isAvailable });
    return dataOf(response);
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const fetchSalesSummary = createAsyncThunk('admin/salesSummary', async (params = {}, { rejectWithValue }) => {
  try {
    return dataOf(await api.get('/sales/summary', { params }));
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const fetchSales = createAsyncThunk('admin/sales', async (params = {}, { rejectWithValue }) => {
  try {
    return dataOf(await api.get('/sales', { params: { limit: 100, ...params } }));
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const fetchProfitSummary = createAsyncThunk('admin/profit', async (params = {}, { rejectWithValue }) => {
  try {
    return dataOf(await api.get('/sales/profit', { params }));
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const fetchDailyProfit = createAsyncThunk('admin/dailyProfit', async (params = {}, { rejectWithValue }) => {
  try {
    return dataOf(await api.get('/sales/profit/daily', { params }));
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const fetchCustomers = createAsyncThunk('admin/customers', async (params = {}, { rejectWithValue }) => {
  try {
    return dataOf(await api.get('/customers', { params: { limit: 100, ...params } }));
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    categories: [],
    products: [],
    productsPagination: null,
    selectedCategoryId: null,
    categoriesStatus: 'idle',
    productsStatus: 'idle',
    salesSummary: null,
    sales: [],
    salesPagination: null,
    salesStatus: 'idle',
    profit: null,
    dailyProfit: [],
    profitStatus: 'idle',
    customers: [],
    customersPagination: null,
    customersStatus: 'idle',
    error: null
  },
  reducers: {
    selectAdminCategory(state, action) {
      state.selectedCategoryId = action.payload;
    },
    clearAdminError(state) {
      state.error = null;
    }
  },
  extraReducers(builder) {
    builder
      .addCase(fetchAdminCategories.pending, (state) => {
        state.categoriesStatus = 'loading';
      })
      .addCase(fetchAdminCategories.fulfilled, (state, action) => {
        state.categoriesStatus = 'succeeded';
        state.categories = action.payload;
        if (!state.selectedCategoryId && action.payload.length) state.selectedCategoryId = action.payload[0]._id;
      })
      .addCase(fetchAdminCategories.rejected, (state, action) => {
        state.categoriesStatus = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchAdminProducts.pending, (state) => {
        state.productsStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.productsStatus = 'succeeded';
        state.products = action.payload.items;
        state.productsPagination = action.payload.pagination;
      })
      .addCase(fetchAdminProducts.rejected, (state, action) => {
        state.productsStatus = 'failed';
        state.error = action.payload;
      })
      .addCase(saveCategory.fulfilled, (state, action) => {
        const index = state.categories.findIndex((item) => item._id === action.payload._id);
        if (index >= 0) state.categories[index] = action.payload;
        else state.categories.unshift(action.payload);
        if (!state.selectedCategoryId) state.selectedCategoryId = action.payload._id;
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.categories = state.categories.filter((item) => item._id !== action.payload);
        if (state.selectedCategoryId === action.payload) state.selectedCategoryId = state.categories[0]?._id || null;
      })
      .addCase(saveProduct.fulfilled, (state, action) => {
        const index = state.products.findIndex((item) => item._id === action.payload._id);
        if (index >= 0) state.products[index] = action.payload;
        else state.products.unshift(action.payload);
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((item) => item._id !== action.payload);
      })
      .addCase(setProductAvailability.fulfilled, (state, action) => {
        state.products = state.products.map((item) => item._id === action.payload._id ? action.payload : item);
      })
      .addCase(fetchSalesSummary.pending, (state) => {
        state.salesStatus = 'loading';
      })
      .addCase(fetchSalesSummary.fulfilled, (state, action) => {
        state.salesSummary = action.payload;
        state.salesStatus = 'succeeded';
      })
      .addCase(fetchSalesSummary.rejected, (state) => {
        state.salesStatus = 'failed';
      })
      .addCase(fetchSales.pending, (state) => {
        state.salesStatus = 'loading';
      })
      .addCase(fetchSales.fulfilled, (state, action) => {
        state.sales = action.payload.items;
        state.salesPagination = action.payload.pagination;
        state.salesStatus = 'succeeded';
      })
      .addCase(fetchSales.rejected, (state) => {
        state.salesStatus = 'failed';
      })
      .addCase(fetchProfitSummary.pending, (state) => {
        state.profitStatus = 'loading';
      })
      .addCase(fetchProfitSummary.fulfilled, (state, action) => {
        state.profit = action.payload;
        state.profitStatus = 'succeeded';
      })
      .addCase(fetchProfitSummary.rejected, (state) => {
        state.profitStatus = 'failed';
      })
      .addCase(fetchDailyProfit.fulfilled, (state, action) => {
        state.dailyProfit = action.payload;
      })
      .addCase(fetchCustomers.pending, (state) => {
        state.customersStatus = 'loading';
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.customers = action.payload.items;
        state.customersPagination = action.payload.pagination;
        state.customersStatus = 'succeeded';
      })
      .addCase(fetchCustomers.rejected, (state) => {
        state.customersStatus = 'failed';
      })
      .addMatcher(
        (action) => action.type.startsWith('admin/') && action.type.endsWith('/pending'),
        (state) => {
          state.error = null;
        }
      )
      .addMatcher(
        (action) => action.type.startsWith('admin/') && action.type.endsWith('/rejected'),
        (state, action) => {
          state.error = action.payload || action.error.message;
        }
      );
  }
});

export const { selectAdminCategory, clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;
