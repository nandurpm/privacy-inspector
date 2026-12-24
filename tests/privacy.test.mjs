import assert from "node:assert/strict";import test from "node:test";import { mkdtemp,readFile,rm,writeFile } from "node:fs/promises";import { tmpdir } from "node:os";import { join } from "node:path";import { createSyntheticFixture } from "../src/fixtures.mjs";import { reportHtml,writeReport } from "../src/report.mjs";import { findingsForLine,maskLine } from "../src/rules.mjs";import { scanFolder } from "../src/scanner.mjs";
async function fixture(){const root=await mkdtemp(join(tmpdir(),'privacy-inspector-'));await createSyntheticFixture(root);return root}test('detects fake nonfunctional secret-shaped fixtures without returning raw values',async()=>{const root=await fixture();try{const report=await scanFolder(root);assert.equal(report.summary.findings,3);assert.ok(report.findings.some(item=>item.ruleId==='secret-assignment'));assert.ok(report.findings.some(item=>item.ruleId==='private-key-marker'));assert.equal(JSON.stringify(report).includes('demoOnlyTokenValue_987654321'),false);assert.equal(JSON.stringify(report).includes('demoPasswordValue_123456'),false)}finally{await rm(root,{recursive:true,force:true})}});test('avoids common environment-reference and placeholder false positives',()=>{assert.deepEqual(findingsForLine('const token = process.env.API_TOKEN;'),[]);assert.deepEqual(findingsForLine('API_KEY=placeholder-value'),[]);assert.deepEqual(findingsForLine('const name = "not-a-secret";'),[])});test('masks candidate context without preserving the matched value',()=>{const raw='SERVICE_TOKEN=demoOnlyTokenValue_987654321';const finding=findingsForLine(raw)[0];assert.match(finding.maskedExcerpt,/\[REDACTED/);assert.equal(finding.maskedExcerpt.includes('demoOnlyTokenValue_987654321'),false);assert.equal(maskLine(raw,14,raw.length).includes('demoOnlyTokenValue_987654321'),false)});test('honors ignore rules and a non-secret rule allowlist',async()=>{const root=await fixture();try{const ignored=await scanFolder(root,{ignores:['config']});assert.equal(ignored.summary.findings,0);const allowed=await scanFolder(root,{allowlist:['secret-assignment']});assert.equal(allowed.findings.some(item=>item.ruleId==='secret-assignment'),false);assert.equal(allowed.findings.some(item=>item.ruleId==='private-key-marker'),true)}finally{await rm(root,{recursive:true,force:true})}});test('writes a responsive report containing masked results only',async()=>{const root=await fixture(),out=await mkdtemp(join(tmpdir(),'privacy-report-'));try{const report=await scanFolder(root),outputs=await writeReport(report,out),html=await readFile(outputs.html,'utf8'),json=await readFile(outputs.json,'utf8');assert.match(html,/Local Privacy Inspector/);assert.match(html,/Masked findings only/);assert.match(html,/Filter local report/);assert.equal(json.includes('demoOnlyTokenValue_987654321'),false);assert.match(reportHtml(report),/No raw match values persisted/)}finally{await rm(root,{recursive:true,force:true});await rm(out,{recursive:true,force:true})}});

import { bundledDemoReport } from "../src/fixtures.mjs";
import { demoResponse } from "../src/render.mjs";
test("redaction never retains adjacent raw source context",()=>{
  const line="prefix-example-only SERVICE_TOKEN=demoOnlyTokenValue_987654321 adjacent-example-only";
  const findings=findingsForLine(line);
  assert.equal(findings.length,1);
  assert.match(findings[0].maskedExcerpt,/^\[REDACTED \d+ chars\]$/);
  assert.doesNotMatch(JSON.stringify(findings),/prefix-example-only|adjacent-example-only|demoOnlyTokenValue/);
  assert.match(maskLine(line,0,4),/^\[REDACTED 4 chars\]$/);
});
test("scan report does not copy allowlist entries into output",async()=>{
  const root=await fixture();try{
    const report=await scanFolder(root,{allowlist:["fictional-path-review-only:secret-assignment"]});
    assert.equal(report.options.allowlistCount,1);
    assert.doesNotMatch(JSON.stringify(report),/fictional-path-review-only/);
  }finally{await rm(root,{recursive:true,force:true})}
});
test("hosted demo serves only deterministic fictional redaction metadata, with no scan",()=>{
  assert.deepEqual(bundledDemoReport(),bundledDemoReport());
  const page=demoResponse("GET","/");
  assert.equal(page.status,200);
  assert.equal(page.body,demoResponse("GET","/").body);
  assert.match(page.body,/Bundled fictional fixture/);
  assert.match(page.body,/No source files were scanned/);
  assert.doesNotMatch(page.body,/demoOnlyTokenValue|demoPasswordValue/);
  assert.equal(demoResponse("GET","/private-scan.json").status,404);
  assert.equal(demoResponse("GET","/nested/privacy-inspector.json").status,404);
  assert.equal(demoResponse("POST","/").status,405);
});
