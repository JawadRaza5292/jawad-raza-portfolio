import {test} from "node:test";
import assert from "node:assert/strict";
import api from "../api/projects.mjs";
test("all projects and distinct IDs",async()=>{const r=await api.fetch(new Request("https://example.com/api/projects"));assert.equal(r.status,200);const d=await r.json();assert.equal(d.count,3);assert.equal(new Set(d.projects.map(p=>p.id)).size,3)});
test("every category returns matching data",async()=>{for(const category of ["ml","ai","web"]){const r=await api.fetch(new Request("https://example.com/api/projects?category="+category));assert.equal(r.status,200);const d=await r.json();assert.equal(d.count,1);assert.equal(d.projects[0].type,category)}});
test("invalid category yields 400 and mutation method rejected",async()=>{assert.equal((await api.fetch(new Request("https://example.com/api/projects?category=invalid"))).status,400);assert.equal((await api.fetch(new Request("https://example.com/api/projects",{method:"POST"}))).status,405)});
