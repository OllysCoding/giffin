// Copyright (c) 2025 olly
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import fastifyStatic from "@fastify/static";
import { FastifyInstance } from "fastify";
import { logger } from "../../logger.js";
import * as path from "node:path";

export const webRoutes = async (
  fastify: FastifyInstance,
  // options: FastifyRegisterOptions<never>,
) => {
  if (typeof process.env.STATIC_FRONTEND_PATH === "string") {
    logger.info("Serving the web application on /app");
    fastify.register(fastifyStatic, {
      root: process.env.STATIC_FRONTEND_PATH,
      prefix: "/app",
      wildcard: false,
    });

    // Fallback so that navigating via link or refresh to subpath,
    // e.g /app/setup loads the frontend
    fastify.register(
      (embeddedFastify) => {
        embeddedFastify.setNotFoundHandler((_req, reply) => {
          logger.info(
            "Loading via fallback " +
              path.join(
                process.env.STATIC_FRONTEND_PATH as string,
                "index.html",
              ),
          );
          reply.type("text/html").sendFile("/index.html");
        });
      },
      { prefix: "/app" },
    );

    fastify.get("/app", (_req, reply) => {
      reply.sendFile("/index.html");
    });

    fastify.get("/", (_req, reply) => {
      reply.redirect("/app");
    });
  }
};
