#!/usr/bin/env node

/*
 * Copyright (c) TAOS Data, Inc. All rights reserved.
 *
 * SPDX-License-Identifier: LicenseRef-TAOSData-Commercial
 *
 * This file is proprietary to TAOS Data, Inc. and may contain confidential
 * information. No rights are granted by this file. Use is permitted only
 * under a written agreement with TAOS Data, Inc. or an authorized affiliate.
 * Unauthorized copying, modification, distribution, or disclosure, in whole
 * or in part, by any medium, is strictly prohibited.
 */

/**
 * Post-build GEO fixes for dual-locale IDMP docs:
 * - Write locale-correct robots.txt (Sitemap points at the matching domain)
 * - Overlay locale-correct llms.txt (EN must not ship the Chinese-domain copy)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const SITES = {
  'zh-Hans': {
    outDir: 'build',
    siteUrl: 'https://idmpdocs.taosdata.com',
    llmsSource: path.join(repoRoot, 'static', 'llms.txt'),
  },
  en: {
    outDir: 'build-en',
    siteUrl: 'https://idmpdocs.tdengine.com',
    llmsSource: path.join(repoRoot, 'static', 'llms.en.txt'),
  },
};

function parseLocaleArg(argv) {
  const raw = argv.find((a) => a.startsWith('--locale='));
  if (!raw) {
    return null;
  }
  return raw.slice('--locale='.length);
}

function writeRobots(outDir, siteUrl) {
  const robots = [
    'User-agent: *',
    'Allow: /',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');
  fs.writeFileSync(path.join(outDir, 'robots.txt'), robots, 'utf8');
}

function writeLlms(outDir, sourcePath) {
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Missing llms source: ${sourcePath}`);
  }
  fs.copyFileSync(sourcePath, path.join(outDir, 'llms.txt'));
  // Avoid shipping the EN source under a non-standard name on either site.
  const stray = path.join(outDir, 'llms.en.txt');
  if (fs.existsSync(stray)) {
    fs.unlinkSync(stray);
  }
}

function applyLocale(locale) {
  const site = SITES[locale];
  if (!site) {
    throw new Error(`Unsupported locale: ${locale}`);
  }
  const outDir = path.join(repoRoot, site.outDir);
  if (!fs.existsSync(outDir)) {
    console.warn(`Skip ${locale}: output dir missing (${site.outDir})`);
    return;
  }
  writeRobots(outDir, site.siteUrl);
  writeLlms(outDir, site.llmsSource);
  console.log(`GEO postbuild applied for ${locale} -> ${site.outDir}`);
}

const onlyLocale = parseLocaleArg(process.argv.slice(2));
const locales = onlyLocale ? [onlyLocale] : Object.keys(SITES);
for (const locale of locales) {
  applyLocale(locale);
}
