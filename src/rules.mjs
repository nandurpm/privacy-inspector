/*
 * ============================================================
 * FILE: rules.mjs
 * PURPOSE: Defines Local Privacy Inspector's secret-detection rules, masking behavior, exclusions, and allowlist checks.
 * ============================================================
 */

const exampleValue=value=>/^(?:example|sample|placeholder|changeme|your[_-]?|fake[_-]?|test[_-]?)(?:[._-]|$)/i.test(value)||/^(?:process\.env|import\.meta\.env|env\[|\$\{)/i.test(value);
const result=(rule,line,start,end)=>({ruleId:rule.id,title:rule.title,severity:rule.severity,confidence:rule.confidence,start,end,maskedExcerpt:maskLine(line,start,end)});
export function maskLine(line,start,end){const contextBefore=line.slice(Math.max(0,start-42),start),contextAfter=line.slice(end,Math.min(line.length,end+42)),masked=`[REDACTED ${Math.max(0,end-start)} chars]`;return `${contextBefore}${masked}${contextAfter}`.replace(/\r|\n/g,' ')}
const assignment={id:'secret-assignment',title:'Named secret assignment',severity:'high',confidence:'medium'};
const privateKey={id:'private-key-marker',title:'Private-key marker',severity:'critical',confidence:'high'};
const github={id:'github-token',title:'GitHub-style token',severity:'high',confidence:'high'};
const aws={id:'aws-access-key-id',title:'AWS access-key identifier',severity:'high',confidence:'high'};
const credentialUri={id:'credential-uri',title:'Credential-bearing connection URI',severity:'high',confidence:'medium'};
export const RULES=[assignment,privateKey,github,aws,credentialUri];
export function findingsForLine(line){const results=[];const marker=/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/i.exec(line);if(marker)results.push(result(privateKey,line,marker.index,marker.index+marker[0].length));const gh=/\bgh[pousr]_[A-Za-z0-9_]{20,}\b/.exec(line);if(gh&&!exampleValue(gh[0]))results.push(result(github,line,gh.index,gh.index+gh[0].length));const awsMatch=/\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/.exec(line);if(awsMatch)results.push(result(aws,line,awsMatch.index,awsMatch.index+awsMatch[0].length));const assigned=/\b[A-Za-z0-9_-]*(?:api[_-]?key|secret|access[_-]?token|token|password|passwd|credential|client[_-]?secret)[A-Za-z0-9_-]*\b\s*[:=]\s*["']?([^\s"'`;,#]{8,})/i.exec(line);if(assigned){const value=assigned[1];if(!exampleValue(value)){const start=assigned.index+assigned[0].lastIndexOf(value);results.push(result(assignment,line,start,start+value.length))}}const uri=/\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/([^:\s/@]+):([^@\s/]+)@/i.exec(line);if(uri){const start=uri.index+uri[0].indexOf(uri[1]);const end=start+uri[1].length+1+uri[2].length;results.push(result(credentialUri,line,start,end))}return results;}
