// store/counterSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../config';

const apiurl = `${environment.apiURL}appointments/admin-dashboard-appointment`;

export const fetchAdminAppointment = createAsyncThunk(
  'users/fetchAdminAppointment',
  async (filters: { state?: string; timeframe?: 'weekly' | 'monthly' | 'yearly' }, thunkAPI) => {
    try {
      const queryParams = new URLSearchParams();
      if (filters.state) queryParams.append('state', filters.state);
      if (filters.timeframe) queryParams.append('timeframe', filters.timeframe);

      const url = queryParams.toString().length > 0 ? `${apiurl}?${queryParams.toString()}` : apiurl;

      const response = await fetch(url);
      const data = await response.json();
      return data;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);

const usersSlice = createSlice({
  name: 'dashboardAppointment',
  initialState: {
    users: [],
    status: 'idle',
    error: null,
    dashboardAppointment: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminAppointment.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchAdminAppointment.fulfilled, (state: any, action) => {
        state.status = 'succeeded';
        state.dashboardAppointment = action.payload;
      })
      .addCase(fetchAdminAppointment.rejected, (state: any, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export default usersSlice.reducer;
