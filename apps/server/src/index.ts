// Copyright (c) 2025 OllysCoding
//
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import "reflect-metadata";
import "dotenv/config";

import { Constructable, Container } from "typedi";

import { initializeApi } from "./api/index.js";

import { logger } from "./logger.js";
import { GIFService } from "./services/GIFService.js";
import { DatabaseService } from "./services/DatabaseService.js";
import { SearchService } from "./services/SearchService.js";
import { JellyfinService } from "./services/JellyfinService.js";
import { IngestService } from "./services/IngestService.js";
import { GiffinService } from "./services/types.js";
import { ConfigService } from "./services/ConfigService.js";

const initialize = async () => {
  logger.info("Starting services...");
  const loadService = async <T extends GiffinService>(
    service: Constructable<T>,
  ) => {
    logger.debug(`Starting service ${service.name}`);
    await Container.get(service).load();
    logger.debug(`Service ${service.name} started successfully`);
  };

  loadService(SearchService);

  // Order of array = startup order
  const services = [
    // First database, then config before anything else
    DatabaseService,
    ConfigService,
    SearchService,
    JellyfinService,
    IngestService,
    GIFService,
  ];

  for (const service of services) {
    await loadService(service as Constructable<GiffinService>);
  }

  logger.info("Services successfully started");
  logger.info("Starting web server");
  await initializeApi();
  logger.info("Web server started");
  logger.info("Giffin fully started");
};

initialize();
