// Copyright (c) 2026 OllysCoding
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { Service } from "typedi";
import { GiffinService, TypedEmitter } from "./types.js";
import { failure, isSuccess, Result, success } from "../result/index.js";
import { DatabaseService, DbConfig } from "./DatabaseService.js";
import { exit } from "process";
import { logger } from "../logger.js";
import EventEmitter from "node:events";

export type GiffinConfig = {
  jellyfinUrl: string;
  jellyfinApiKey: string;
};

type ConfigServiceEvents = {
  onInitialized: (config: GiffinConfig) => void;
};

@Service()
export class ConfigService
  extends (EventEmitter as new () => TypedEmitter<ConfigServiceEvents>)
  implements GiffinService
{
  private _initialized: boolean = false;
  private _dbConfig: DbConfig | undefined;

  public get isInitialized(): boolean {
    return this._initialized;
  }
  public get config(): GiffinConfig {
    if (this._dbConfig === undefined) {
      logger.error("Tried to access config before it was initialized");
      exit(1);
    }

    return this._dbConfig.get({ clone: true, plain: true });
  }

  constructor(public databaseService: DatabaseService) {
    super();
  }

  public load = async () => {
    try {
      const result = await this.databaseService.getConfig();
      if (isSuccess(result)) {
        this._dbConfig = result.result;
        this._initialized = true;
        this.emit("onInitialized", this.config);
        return success(undefined);
      } else {
        // We are not initialized yet
        return success(undefined);
      }
    } catch (err) {
      logger.error(
        `An unexpected error occurred when trying to fetch the dbConfig: ${err}`,
      );
      return failure(
        "An unexpected error occurred when trying to fetch the dbConfig",
        err,
      );
    }
  };

  public unload = () => {
    return Promise.resolve(success(undefined));
  };

  public run = () => {
    // Do Nothing
    return Promise.resolve(success(undefined));
  };

  public initialize = async (
    config: GiffinConfig,
  ): Promise<Result<GiffinConfig>> => {
    if (this._initialized) {
      return failure("App already initialized");
    }

    try {
      const result = await this.databaseService.createConfig(config);
      if (isSuccess(result)) {
        this._dbConfig = result.result;
        this._initialized = true;
        this.emit("onInitialized", this.config);
        return success(this.config);
      } else {
        return result;
      }
    } catch (err) {
      logger.error(`Failed to initialize app: ${err}`);
      return failure(`Failed to initialize app`, err);
    }
  };
}
