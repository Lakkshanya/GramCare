import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface PatientState {
    patients: any[];
    unsyncedCount: number;
}

const initialState: PatientState = {
    patients: [],
    unsyncedCount: 0,
};

const patientSlice = createSlice({
    name: 'patient',
    initialState,
    reducers: {
        setPatients: (state, action: PayloadAction<any[]>) => {
            state.patients = action.payload;
        },
        setUnsyncedCount: (state, action: PayloadAction<number>) => {
            state.unsyncedCount = action.payload;
        },
    },
});

export const { setPatients, setUnsyncedCount } = patientSlice.actions;
export default patientSlice.reducer;
