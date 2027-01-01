import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import path from "node:path";
import api from "../api/projects.mjs";
import admin from "../api/admin.mjs";
const root=fileURLToPath(new URL("../public",import.meta.url));
const mime={".html":"text/html",".css":"text/css",".mjs":"text/javascript",".js":"text/javascript",".svg":"image/svg+xml",".pdf":"application/pdf",".txt":"text/plain"};
createServer(async(req,res)=>{try{const u=new URL(req.url,"http://localhost");if(["/admin","/admin/","/api/admin"].includes(u.pathname)){const chunks=[];for await (const c of req)chunks.push(c);const request=new Request("http://"+req.headers.host+req.url,{method:req.method,headers:req.headers,...(["GET","HEAD"].includes(req.method)?{}:{body:Buffer.concat(chunks)})});const result=await admin.fetch(request);res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));return}if(u.pathname==="/api/projects"){const result=await api.fetch(new Request(u,{method:req.method}));res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));return}const p=path.resolve(root,"."+decodeURIComponent(u.pathname==="/"?"/index.html":u.pathname));if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return}const value=await readFile(p);res.writeHead(200,{"Content-Type":mime[path.extname(p)]||"application/octet-stream"});res.end(req.method==="HEAD"?null:value)}catch{res.writeHead(404).end("Not found")}}).listen(process.env.PORT||4173,"127.0.0.1",()=>console.log("Portfolio preview at http://127.0.0.1:4173"));
