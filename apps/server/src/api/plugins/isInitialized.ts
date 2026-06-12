// Copyright (c) 2026 OllysCoding
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import type { FastifyPluginCallback } from "fastify";
import fp from "fastify-plugin";
import { ApiErrorType } from "./errors.js";
import { Container } from "typedi";
import { ConfigService } from "../../services/ConfigService.js";

const pluginCallback: FastifyPluginCallback = (fastify, options, done) => {
  fastify.addHook("onRequest", (request, reply, done) => {
    if (!Container.get(ConfigService).isInitialized) {
      reply.sendError(ApiErrorType.APP_NOT_INITIALIZED);
    } else {
      done();
    }
  });

  done();
};

export default fp(pluginCallback, {
  encapsulate: true,
  decorators: {
    reply: ["sendError"],
  },
});
