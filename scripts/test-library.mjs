import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const source = readFileSync(new URL("../library.js", import.meta.url), "utf8");
function element() {
  return { value: "", innerHTML: "", textContent: "", hidden: true, listeners: {},
    addEventListener(name, cb) { this.listeners[name] = cb; },
    insertAdjacentHTML() {}, focus() { this.focused = true; },
    fire(name) { this.listeners[name](); }
  };
}
const selectors = ["#library-grid", "#library-search", "#topic-filter", "#audience-filter", "#type-filter", "#status-filter", "#library-count", "#library-error", "#clear-filters"];
const nodes = Object.fromEntries(selectors.map(s => [s, element()]));
const resources = [
  {id:"policy", title:"Evidence policy", topic:"Evidence", type:"Article", status:"available", href:"policy.html", audiences:["Public"]},
  {id:"planned", title:"Prediabetes guide", topic:"Prediabetes", type:"PDF", status:"coming-soon", href:null, audiences:["Public"]},
  {id:"pdf", title:"Free guide", topic:"Metabolic health", type:"PDF", status:"available", href:"guide.pdf", audiences:["Public"]},
];
vm.runInNewContext(source, {document:{querySelector:s=>nodes[s]}, fetch:async()=>({ok:true,json:async()=>({resources})})});
await new Promise(resolve=>setImmediate(resolve));
const grid=nodes["#library-grid"], status=nodes["#status-filter"], search=nodes["#library-search"], topic=nodes["#topic-filter"], clear=nodes["#clear-filters"];
assert.equal(status.value,"available");
assert.match(grid.innerHTML,/Free guide/);
assert.match(grid.innerHTML,/Evidence policy/);
assert.ok(grid.innerHTML.indexOf("Free guide") < grid.innerHTML.indexOf("Evidence policy"));
assert.doesNotMatch(grid.innerHTML,/Prediabetes guide/);
search.value="prediabetes"; search.fire("input");
assert.equal(status.value,"");
assert.match(grid.innerHTML,/Prediabetes guide/);
assert.match(grid.innerHTML,/In development/);
assert.doesNotMatch(grid.innerHTML,/href="null"/);
status.value="available"; status.fire("input");
assert.match(grid.innerHTML,/No matching resources/);
search.value="guide"; search.fire("input");
assert.equal(status.value,"available");
assert.doesNotMatch(grid.innerHTML,/Prediabetes guide/);
clear.fire("click");
assert.equal(status.value,"available");
assert.equal(search.value,"");
assert.ok(search.focused);
topic.value="Prediabetes"; topic.fire("input");
assert.equal(status.value,"");
assert.match(grid.innerHTML,/Prediabetes guide/);
clear.fire("click");
assert.doesNotMatch(grid.innerHTML,/Prediabetes guide/);
console.log("Library discoverability tests passed.");
