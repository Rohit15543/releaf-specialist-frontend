import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../config';

const apiurl = `${environment.apiURL}appointments/statistics`;

/* ============================
   THUNK
============================ */
export const fetchAppointmentsStatistics = createAsyncThunk<
  any, // response type (you can strongly type later)
  { state?: string } | void, // argument type
  { rejectValue: string }
>(
  'statistics/fetchAppointmentsStatistics',
  async (filters, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();

      if (filters?.state) {
        queryParams.append('state', filters.state);
      }

      const url =
        queryParams.toString().length > 0
          ? `${apiurl}?${queryParams.toString()}`
          : apiurl;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Failed to fetch statistics');
      }

      const data = await response.json();
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

/* ============================
   SLICE
============================ */
const statisticsSlice = createSlice({
  name: 'statistics',
  initialState: {
    statistics: null as any,
    status: 'idle' as 'idle' | 'loading' | 'succeeded' | 'failed',
    error: null as string | null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAppointmentsStatistics.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAppointmentsStatistics.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.statistics = action.payload;
      })
      .addCase(fetchAppointmentsStatistics.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export default statisticsSlice.reducer;
