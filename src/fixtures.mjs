/*
 * ============================================================
 * FILE: fixtures.mjs
 * PURPOSE: Provides deterministic synthetic fixtures for Local Privacy Inspector's demonstrations and regression tests.
 * ============================================================
 */

import { mkdir,writeFile } from "node:fs/promises";import { join,resolve } from "node:path";
export async function createSyntheticFixture(root){const target=resolve(root);await mkdir(join(target,'config'),{recursive:true});await mkdir(join(target,'node_modules'),{recursive:true});await writeFile(join(target,'config','demo.env'),'SERVICE_TOKEN=demoOnlyTokenValue_987654321\nPASSWORD=demoPasswordValue_123456\n');await writeFile(join(target,'config','key.txt'),'-----BEGIN PRIVATE KEY-----\nNONFUNCTIONAL DEMO MARKER\n-----END PRIVATE KEY-----\n');await writeFile(join(target,'safe.js'),'const token = process.env.SERVICE_TOKEN;\nconst example = "placeholder";\n');await writeFile(join(target,'node_modules','ignored.js'),'ACCESS_TOKEN=ignoredModuleToken_123456\n');return target}
