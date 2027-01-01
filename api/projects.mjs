import {selectProjects} from "../lib/profile.mjs";
export default {
  fetch(request) {
    if (request.method !== "GET" && request.method !== "HEAD") return new Response(null,{status:405,headers:{Allow:"GET, HEAD"}});
    const category = new URL(request.url).searchParams.get("category") || "all";
    const projects=selectProjects(category);
    const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"public, max-age=300","X-Content-Type-Options":"nosniff"};
    const body=JSON.stringify(projects ? {category, count:projects.length, projects} : {error:"Unknown category"});
    return new Response(request.method==="HEAD"?null:body,{status:projects?200:400,headers});
  }
};
