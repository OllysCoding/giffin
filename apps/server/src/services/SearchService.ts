// Copyright (c) 2026 OllysCoding
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { Service } from "typedi";
import { GiffinService } from "./types.js";
import { failure, Result, success } from "../result/index.js";
import { collection, setDefaultConfiguration } from "typesense-ts";
import { logger } from "../logger.js";

// Configure and set as default
setDefaultConfiguration({
  apiKey: process.env.TYPENSE_API_KEY as string,
  nodes: [{ url: process.env.TYPESENSE_URL as string }],
});

const IngestedMediaSchema = collection({
  name: "ingestedMedia",
  fields: [
    { name: "filepath", type: "string" },
    { name: "contents", type: "string" },
  ],
});

@Service()
export class SearchService implements GiffinService {
  constructor() {}
  public load = async () => {
    try {
      await IngestedMediaSchema.create();
      return success(undefined);
    } catch (err) {
      return failure("Failed to setup typesense", err);
    }
  };

  public storeIngestedMedia = async (
    filepath: string,
    contents: string,
  ): Promise<Result<undefined>> => {
    try {
      await IngestedMediaSchema.create({
        filepath,
        contents,
      });

      return success(undefined);
    } catch (err) {
      logger.error(`Failed to store ingested media in typesense: ${err}`);
      return failure(`Failed to ingest media item in typesense`, err);
    }
  };

  public unload = () => {
    return Promise.resolve(success(undefined));
  };

  public run = () => {
    // Do Nothing
    return Promise.resolve(success(undefined));
  };
}
