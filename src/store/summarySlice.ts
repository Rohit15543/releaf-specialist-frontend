import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { environment } from '../config';

const apiurl = `${environment.apiURL}appointments/summary`;

// Async thunk for fetching summary with optional filters
export const fetchAppointmentsSummary = createAsyncThunk<
  any, // Type of returned data
  { state?: string; timeframe?: 'weekly' | 'monthly' | 'yearly' } | undefined, // Argument type
  { rejectValue: string }
  


>(
  'summary/fetchAppointmentsSummary',
  async (filters, thunkAPI) => {
    try {
      const queryParams = new URLSearchParams();
      if (filters?.state) queryParams.append('state', filters.state);
      if (filters?.timeframe) queryParams.append('timeframe', filters.timeframe);

      const url = queryParams.toString().length > 0 ? `${apiurl}?${queryParams.toString()}` : apiurl;

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        return thunkAPI.rejectWithValue(data.message || 'Failed to fetch summary');
      }

      return data;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Server error');
    }
  }
);

interface SummaryState {
  summary?: any;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: SummaryState = {
  summary: undefined,
  status: 'idle',
  error: null,
};

const summarySlice = createSlice({
  name: 'summary',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAppointmentsSummary.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAppointmentsSummary.fulfilled, (state, action: PayloadAction<any>) => {
        state.status = 'succeeded';
        state.summary = action.payload;
      })
      .addCase(fetchAppointmentsSummary.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
  },
});

export default summarySlice.reducer;
