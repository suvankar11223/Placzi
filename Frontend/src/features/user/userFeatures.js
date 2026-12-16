import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  userData: null,
  isLoading: true,
};

export const userSlice = createSlice({
  name: "editUser",
  initialState,
  reducers: {
    setUserLoading: (state, action) => {
      state.isLoading = Boolean(action.payload);
    },
    addUserData: (state, action) => {
      state.userData = action.payload;
      state.isLoading = false;
    },
  },
});

export const { addUserData, setUserLoading } = userSlice.actions;

export default userSlice.reducer;
