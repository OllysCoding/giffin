// Copyright (c) 2026 OllysCoding
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { Suspense } from "react";
import { useRequireInitialization } from "../../hooks/useRequireInitialization.js";
import { Loading } from "../../components/Loading.js";

const Home: React.FC = () => {
  useRequireInitialization({ require: "to-be-initialized" });

  return (
    <>
      <p>Home</p>
    </>
  );
};

export const HomeWithSuspense: React.FC = () => {
  return (
    <Suspense fallback={<Loading />}>
      <Home />
    </Suspense>
  );
};
