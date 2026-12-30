// Copyright (c) 2025 OllysCoding
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router";
import { SetupPage } from "./SetupPage.js";
import { SetupWithSuspense } from "./setup/Setup.js";
import { DefaultPage } from "./DefaultPage.js";
import { HomeWithSuspense } from "./home/Home.js";

const queryClient = new QueryClient();

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename="/app">
        <Routes>
          <Route element={<SetupPage />} path="setup">
            <Route index element={<SetupWithSuspense />}></Route>
          </Route>
          <Route element={<DefaultPage />}>
            <Route index element={<HomeWithSuspense />}></Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};
