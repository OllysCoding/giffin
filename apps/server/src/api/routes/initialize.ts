// Copyright (c) 2026 OllysCoding
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT
import type { FastifyInstance /* FastifyRegisterOptions */ } from "fastify";
import { type Static, Type } from "@sinclair/typebox";
import { ApiErrorType } from "../plugins/errors.js";
import { isFailure } from "../../result/index.js";
import { Container } from "typedi";
import { ConfigService } from "../../services/ConfigService.js";

const InitializeSchema = Type.Object({
  jellyfinUrl: Type.String(),
  jellyfinApiKey: Type.String(),
});

type InitializeSchema = Static<typeof InitializeSchema>;

export const initializeRoutes = async (
  fastify: FastifyInstance,
  // options: FastifyRegisterOptions<never>,
) => {
  fastify.get("/", () => {
    const configService = Container.get(ConfigService);
    return {
      isInitialized: configService.isInitialized,
    };
  });

  fastify.post<{ Body: InitializeSchema }>(
    "/",
    { schema: { body: InitializeSchema } },
    async (request, reply) => {
      const configService = Container.get(ConfigService);
      if (configService.isInitialized) {
        reply.sendError(ApiErrorType.APP_ALREADY_INITIALIZED);
      } else {
        const result = await configService.initialize({
          jellyfinUrl: request.body.jellyfinUrl,
          jellyfinApiKey: request.body.jellyfinApiKey,
        });

        if (isFailure(result)) {
          reply.sendError(
            ApiErrorType.UNABLE_TO_INITIALIZE,
            result.error.message,
          );
        } else {
          reply.status(200).send(configService.config);
        }
      }
    },
  );
};
