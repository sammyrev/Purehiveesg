import { createSlice } from "@reduxjs/toolkit";

export type IntroState = { open: boolean };

const intro_slice = createSlice({
  name: "intro",
  initialState: { open: false },
  reducers: {
    open_intro: (state) => {
      state.open = true;
    },
    close_intro: (state) => {
      state.open = false;
    },
  },
});

export const { open_intro, close_intro } = intro_slice.actions;
export default intro_slice.reducer;
