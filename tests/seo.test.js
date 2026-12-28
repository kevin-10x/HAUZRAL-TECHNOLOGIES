import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pages, pageSeo, origin } from "../src/lib/seo.js";
test("public routes use canonical Azure host, private and duplicate routes noindex", () => {
  for (const path of Object.keys(pages)) {
    assert.equal(pageSeo(path).canonical, origin+path);
    assert.equal(pageSeo(path).robots,"index, follow");
    assert.equal(pageSeo(path,"hauzral.vercel.app").robots,"noindex, nofollow");
  }
  for (const path of ["/admin","/analytics","/login","/settings","/client-portal","/document","/api","/missing"]) {
    assert.equal(pageSeo(path).robots,"noindex, nofollow");
    assert.equal(pageSeo(path).canonical,null);
  }
});
test("connected organization/person graph and visible public links", () => {
  const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
  const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])["@graph"];
  const [org,person]=graph;
  assert.equal(org.founder["@id"],person["@id"]);
  assert.equal(person.worksFor["@id"],org["@id"]);
  assert.deepEqual(person.sameAs,["https://github.com/kevin-10x"]);
  assert.deepEqual(org.sameAs,["https://github.com/Hauzral-technologies"]);
  assert.match(person.description,/student/);
  assert.equal(person.alumniOf,undefined);
  assert.match(html,/Kevin Kipkoech Kimutai/);
  for (const url of [...person.sameAs,...org.sameAs]) assert.ok(html.includes('href="'+url+'"'));
  const sitemap=readFileSync(new URL("../public/sitemap.xml",import.meta.url),"utf8");
  assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]),Object.keys(pages).map(path=>origin+path));
});
