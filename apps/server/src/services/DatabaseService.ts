// Copyright (c) 2026 OllysCoding
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { Service } from "typedi";
import { GiffinService } from "./types.js";
import { failure, Result, success } from "../result/index.js";
import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  Sequelize,
} from "sequelize";

import path from "node:path";
import { logger } from "../logger.js";
import { GiffinConfig } from "./ConfigService.js";
import sqlite3 from "@vscode/sqlite3";

const sequelize = new Sequelize({
  dialect: "sqlite",
  dialectModule: sqlite3,
  storage: path.join(process.env.DATA_PATH as string, "/database.sqlite"),
  logging: (msg) => logger.debug(msg),
});

const CONFIG_ID = 1;
export class DbConfig extends Model<
  InferAttributes<DbConfig>,
  InferCreationAttributes<DbConfig>
> {
  declare id: number;
  declare jellyfinUrl: string;
  declare jellyfinApiKey: string;
}

DbConfig.init(
  {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
    },
    jellyfinApiKey: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    jellyfinUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  { sequelize },
);

class IngestedMedia extends Model<
  InferAttributes<IngestedMedia>,
  InferCreationAttributes<IngestedMedia>
> {
  declare filePath: string;
  declare mediaType: "show" | "movie";
  declare movieName: string | undefined;
  declare showName: string | undefined;
  declare showSeriesName: string | undefined;
  declare showEpisodeName: string | undefined;
}

IngestedMedia.init(
  {
    filePath: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    mediaType: {
      type: DataTypes.ENUM,
      values: ["show", "movie"],
      allowNull: false,
    },
    movieName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    showName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    showSeriesName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    showEpisodeName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  { sequelize },
);

@Service()
export class DatabaseService implements GiffinService {
  constructor() {}
  public load = async () => {
    try {
      await sequelize.authenticate();
      await IngestedMedia.sync();
      await DbConfig.sync();
      return success(undefined);
    } catch (err) {
      return failure("Failed to setup database", err);
    }
  };

  public storeIngestedMedia = async (
    opts: InferCreationAttributes<IngestedMedia>,
  ): Promise<Result<void>> => {
    try {
      await IngestedMedia.create(opts);
      return success(undefined);
    } catch (err) {
      logger.error(
        `Failed to crecreate ingested media item in database: ${err}`,
      );
      return failure("Failed to create ingested media item in db", err);
    }
  };

  public getConfig = async (): Promise<Result<DbConfig>> => {
    try {
      const result = await DbConfig.findByPk(CONFIG_ID);
      if (!result) {
        return failure("No config found");
      }

      return success(result);
    } catch (err) {
      logger.error(`Failed to fetch config from db: ${err}`);
      return failure("Failed to fetch config");
    }
  };

  public createConfig = async (
    opts: GiffinConfig,
  ): Promise<Result<DbConfig>> => {
    try {
      const config = await DbConfig.create({ id: CONFIG_ID, ...opts });
      return success(config);
    } catch (err) {
      logger.error(
        `Failed to create config: ${err}, ${err instanceof Error ? err.stack : "stack missing"}`,
      );
      return failure("Failed to create config in db", err);
    }
  };

  public unload = async () => {
    await sequelize.close();
    return success(undefined);
  };

  public run = () => {
    // Do Nothing
    return Promise.resolve(success(undefined));
  };
}
