// Copyright (c) 2026 OllysCoding
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { type Static, Type } from "@sinclair/typebox";

export const InitializeSchema = Type.Object({
  jellyfinUrl: Type.String(),
  jellyfinApiKey: Type.String(),
});

export type InitializeType = Static<typeof InitializeSchema>;
