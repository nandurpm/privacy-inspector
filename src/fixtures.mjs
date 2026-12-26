import { mkdir,writeFile } from "node:fs/promises";import { join,resolve } from "node:path";
export async function createSyntheticFixture(root){const target=resolve(root);await mkdir(join(target,'config'),{recursive:true});await mkdir(join(target,'node_modules'),{recursive:true});await writeFile(join(target,'config','demo.env'),'SERVICE_TOKEN=demoOnlyTokenValue_987654321\nPASSWORD=demoPasswordValue_123456\n');await writeFile(join(target,'config','key.txt'),'-----BEGIN PRIVATE KEY-----\nNONFUNCTIONAL DEMO MARKER\n-----END PRIVATE KEY-----\n');await writeFile(join(target,'safe.js'),'const token = process.env.SERVICE_TOKEN;\nconst example = "placeholder";\n');await writeFile(join(target,'node_modules','ignored.js'),'ACCESS_TOKEN=ignoredModuleToken_123456\n');return target}

// Deterministic report from fictional, out-of-band fixture metadata; no disk scan.
export function bundledDemoReport(){
  const findings=[
    {file:"config/demo.env",line:1,ruleId:"secret-assignment",title:"Named secret assignment",severity:"high",confidence:"medium",maskedExcerpt:"[REDACTED 28 chars]"},
    {file:"config/demo.env",line:2,ruleId:"secret-assignment",title:"Named secret assignment",severity:"high",confidence:"medium",maskedExcerpt:"[REDACTED 24 chars]"},
    {file:"config/key.txt",line:1,ruleId:"private-key-marker",title:"Private-key marker",severity:"critical",confidence:"high",maskedExcerpt:"[REDACTED 27 chars]"},
  ];
  return{schemaVersion:"privacy-inspector/v1",createdAt:"2026-01-01T00:00:00.000Z",synthetic:true,root:"Bundled fictional fixture (no system scan)",summary:{entries:5,files:3,findings:findings.length,skipped:1,severity:{critical:1,high:2,medium:0,low:0}},findings,skipped:[{path:"node_modules",reason:"ignored"}],options:{ignores:[".git","node_modules",".cache","dist","build","coverage"],allowlistCount:0,extensions:[],includeBinary:false,maxBytes:2*1024*1024},disclaimer:"Findings shown here are fictional review examples. No source files were scanned and no matched values or source text are included."};
}
