import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { getApiError } from '../../api/client';

const TOKEN_KEY = 'south_pos_admin_token';
const ADMIN_KEY = 'south_pos_admin';

export const loginAdmin = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem(TOKEN_KEY, data.data.token);
    localStorage.setItem(ADMIN_KEY, JSON.stringify(data.data.admin));
    return data.data;
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const fetchCurrentAdmin = createAsyncThunk('auth/current', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/me');
    localStorage.setItem(ADMIN_KEY, JSON.stringify(data.data));
    return data.data;
  } catch (error) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
    return rejectWithValue(getApiError(error));
  }
});

export const logoutAdmin = createAsyncThunk('auth/logout', async () => {
  try {
    if (localStorage.getItem(TOKEN_KEY)) await api.post('/auth/logout');
  } finally {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
  }
});

const storedAdmin = (() => {
  try {
    return JSON.parse(localStorage.getItem(ADMIN_KEY) || 'null');
  } catch {
    return null;
  }
})();
const hasToken = Boolean(localStorage.getItem(TOKEN_KEY));

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: hasToken ? localStorage.getItem(TOKEN_KEY) : null,
    admin: storedAdmin,
    status: hasToken ? 'checking' : 'anonymous',
    error: null
  },
  reducers: {
    clearAuth(state) {
      state.token = null;
      state.admin = null;
      state.status = 'anonymous';
      state.error = null;
    }
  },
  extraReducers(builder) {
    builder
      .addCase(loginAdmin.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginAdmin.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.admin = action.payload.admin;
        state.status = 'authenticated';
      })
      .addCase(loginAdmin.rejected, (state, action) => {
        state.status = 'anonymous';
        state.error = action.payload || action.error.message;
      })
      .addCase(fetchCurrentAdmin.pending, (state) => {
        state.status = 'checking';
      })
      .addCase(fetchCurrentAdmin.fulfilled, (state, action) => {
        state.admin = action.payload;
        state.status = 'authenticated';
      })
      .addCase(fetchCurrentAdmin.rejected, (state) => {
        state.token = null;
        state.admin = null;
        state.status = 'anonymous';
      })
      .addCase(logoutAdmin.fulfilled, (state) => {
        state.token = null;
        state.admin = null;
        state.status = 'anonymous';
      })
      .addCase(logoutAdmin.rejected, (state) => {
        state.token = null;
        state.admin = null;
        state.status = 'anonymous';
      });
  }
});

export const { clearAuth } = authSlice.actions;
export default authSlice.reducer;
