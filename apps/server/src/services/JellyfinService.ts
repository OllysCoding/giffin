// Copyright (c) 2026 OllysCoding
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { Service } from "typedi";
import { GiffinService } from "./types.js";
import { success } from "../result/index.js";
import { DatabaseService } from "./DatabaseService.js";
import { ConfigService } from "./ConfigService.js";
import { Jellyfin } from "@jellyfin/sdk/lib/jellyfin.js";
import type { Api } from "@jellyfin/sdk/lib/api.js";
import { randomUUID } from "node:crypto";

@Service()
export class JellyfinService implements GiffinService {
  private _jellyfinSdk?: Jellyfin;
  private _jellyfinApi?: Api;
  private deviceId = randomUUID();

  constructor(
    public databaseService: DatabaseService,
    public configService: ConfigService,
  ) {}

  public get jellyfinApi(): Api {
    if (!this._jellyfinApi) {
      throw Error(
        "Tried to access jellyfinApi before it was defined (Is the app initialized?)",
      );
    }
    return this._jellyfinApi;
  }

  private setupJellyfinClient = async () => {
    this._jellyfinSdk = new Jellyfin({
      clientInfo: {
        name: "Giffin",
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        version: require("../../package.json").version, // TODO: Does this work?
      },
      deviceInfo: {
        name: "Giffin server",
        id: this.deviceId,
      },
    });
    this._jellyfinApi = this._jellyfinSdk.createApi(
      this.configService.config.jellyfinUrl,
      this.configService.config.jellyfinUrl,
    );
  };
  private setupJellyfinClientBound = this.setupJellyfinClient.bind(this);

  public load = () => {
    if (this.configService.isInitialized) {
      this.setupJellyfinClient();
    } else {
      this.configService.addListener(
        "onInitialized",
        this.setupJellyfinClientBound,
      );
    }
    return Promise.resolve(success(undefined));
  };

  public unload = () => {
    this.configService.removeListener(
      "onInitialized",
      this.setupJellyfinClientBound,
    );
    return Promise.resolve(success(undefined));
  };

  public run = () => {
    // Do Nothing
    return Promise.resolve(success(undefined));
  };
}
