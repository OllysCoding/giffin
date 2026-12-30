// Copyright (c) 2026 OllysCoding
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { Service } from "typedi";
import { GiffinService } from "./types.js";
import { failure, Result, success } from "../result/index.js";
import { Client } from "@opensearch-project/opensearch";
import { logger } from "../logger.js";

const client = new Client({
  node: process.env.OPENSEARCH_URL as string,
});

const IngestedMediaSchema = {
  name: "ingestedMedia",
  mappings: {
    properties: {
      giffinId: {
        type: "keyword",
      },
      content: {
        type: "text",
        index_options: "offsets",
      },
    },
  },
} as const;

@Service()
export class SearchService implements GiffinService {
  constructor() {}
  public load = async () => {
    try {
      const doesExist = await client.indices.exists({
        index: IngestedMediaSchema.name,
      });
      if (doesExist.statusCode !== 200) {
        await client.indices.create({
          index: IngestedMediaSchema.name,
          body: {
            mappings: { ...IngestedMediaSchema.mappings },
          },
        });
      }
      return success(undefined);
    } catch (err) {
      return failure("Failed to setup opensearch", err);
    }
  };

  public storeIngestedMedia = async (
    giffinId: string,
    contents: string,
  ): Promise<Result<undefined>> => {
    try {
      await client.index({
        index: IngestedMediaSchema.name,
        body: {
          giffinId,
          contents,
        },
        refresh: true,
      });

      return success(undefined);
    } catch (err) {
      logger.error(`Failed to store ingested media in opensearch: ${err}`);
      return failure(`Failed to ingest media item in opensearch`, err);
    }
  };

  public storeIngestedMediaBulk = async (
    items: Array<{ giffinId: string; contents: string }>,
  ): Promise<Result<undefined>> => {
    try {
      // TODO: this returns failed, etc. Right now failures are ingored.
      await client.helpers.bulk({
        datasource: items,
        onDocument: () => {
          return { index: { _index: IngestedMediaSchema.name } };
        },
      });

      return success(undefined);
    } catch (err) {
      logger.error(`Failed to bulk store ingested media in opensearch: ${err}`);
      return failure(`Failed to bulk ingest media item in opensearch`, err);
    }
  };

  public unload = () => {
    // todo, do I need to do this?
    // client.close()
    return Promise.resolve(success(undefined));
  };

  public run = () => {
    // Do Nothing
    return Promise.resolve(success(undefined));
  };
}
