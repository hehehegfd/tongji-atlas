'use strict';
const fs=require('fs'),path=require('path'),ts=require('typescript');
process.chdir(path.resolve(__dirname,'..'));
const parts=['icons','logic','illustrate','map','extra','panel','dialogs','app'];
const src=fs.readFileSync('src/compat.js','utf8')+'\n'+parts.map(n=>fs.readFileSync('src/campus-'+n+'.js','utf8')).join('\n');

const compiled=ts.transpileModule(src,{reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2017,module:ts.ModuleKind.None,newLine:ts.NewLineKind.LineFeed,noEmitHelpers:true}});
if(compiled.diagnostics.length){for(const e of compiled.diagnostics){let p=e.file?.getLineAndCharacterOfPosition(e.start); console.error(p?.line+1,p?.character,ts.flattenDiagnosticMessageText(e.messageText," "))}process.exit(1)}
const code=compiled.outputText.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
if(/(\(\?<\!|\.toSorted\(|\.at\(|\(\?<\=)/.test(code))throw Error('Unsupported API');
fs.writeFileSync('docs/assets/campus.js',code);console.log('ts',ts.version,'JS',code.length);
