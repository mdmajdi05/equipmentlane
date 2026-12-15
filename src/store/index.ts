import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type QuoteMenuState = { open: boolean; product?: string; mpn?: string };
type UiState = { mobileNavOpen: boolean; quoteMenu: QuoteMenuState };

const ui = createSlice({
  name: "ui",
  initialState: { mobileNavOpen: false, quoteMenu: { open: false } } as UiState,
  reducers: {
    setMobileNav(state, action: PayloadAction<boolean>) {
      state.mobileNavOpen = action.payload;
    },
    openQuoteMenu(state, action: PayloadAction<{ product?: string; mpn?: string } | undefined>) {
      state.quoteMenu = { open: true, product: action.payload?.product, mpn: action.payload?.mpn };
    },
    closeQuoteMenu(state) {
      state.quoteMenu = { open: false };
    },
  },
});

export const { setMobileNav, openQuoteMenu, closeQuoteMenu } = ui.actions;
export const makeStore = () => configureStore({ reducer: { ui: ui.reducer } });
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
