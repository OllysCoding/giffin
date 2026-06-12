// Copyright (c) 2025 OllysCoding
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import type { Result } from "../result/index.js";
import TypedEventEmitter, { EventMap } from "typed-emitter";

export interface GiffinService {
  load: () => Promise<Result<unknown>>;
  unload: () => Promise<Result<unknown>>;
  run: () => Promise<Result<unknown>>;
}

export type TypedEmitter<T extends EventMap> = TypedEventEmitter.default<T>;
