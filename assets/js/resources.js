(function () {
  "use strict";

  const tools = [
    ["id", "Salesforce ID converter", "001A0000009z3ZI"],
    ["json", "JSON formatter", '{"name":"Teja","active":true}'],
    ["minify", "JSON minifier", '{ "a": 1 }'],
    ["base64", "Base64 encoder", "Hello Salesforce"],
    ["decode64", "Base64 decoder", "SGVsbG8="],
    ["url", "URL encoder", "hello world & more"],
    ["decodeurl", "URL decoder", "hello%20world"],
    ["soql", "SOQL builder", "Account\nId, Name\n100"],
    ["package", "Package.xml generator", "ApexClass:AccountService\nLightningComponentBundle:helloWorld"],
    ["cron", "Apex daily CRON", "09:30"],
    ["regex", "Regex tester", "[A-Z]+\nHello WORLD"],
    ["diff", "Line comparison", "old line\n---\nnew line"],
    ["apex", "Apex class scaffold", "AccountService"],
    ["lwc", "LWC scaffold", "helloWorld"],
    ["trigger", "Apex trigger scaffold", "Account"]
  ];

  const patterns = [
    ["LWC to Apex", "Lightning UI", "Apex controller", "Service layer", "Data access"],
    ["REST integration", "Client", "Named credential", "External API", "Response handler"],
    ["Batch processing", "Scheduler", "Batch start", "Execute chunks", "Finish"],
    ["Event-driven system", "Publisher", "Platform event", "Subscriber", "Retry handling"],
    ["Security model", "User", "Object permissions", "Field permissions", "Record sharing"],
    ["Agentforce pattern", "Visitor", "Agent topic", "Authorized action", "Grounded result"]
  ];

  const snippets = [
    { ...apexLibrary[0], category: "Apex" },
    {
      title: "Parent-to-child property",
      category: "LWC",
      description: "Expose a public property to a parent component.",
      code: [
        "import { LightningElement, api } from 'lwc';",
        "export default class Greeting extends LightningElement {",
        "  @api name;",
        "}"
      ].join("\n")
    },
    {
      title: "Relationship query",
      category: "SOQL",
      description: "Retrieve contacts with their parent account name.",
      code: "SELECT Id, Name, Account.Name FROM Contact LIMIT 100"
    },
    {
      title: "Mock HTTP callout",
      category: "Testing",
      description: "Use HttpCalloutMock to provide deterministic test responses.",
      code: [
        "@isTest",
        "class ExampleMock implements HttpCalloutMock {",
        "  public HttpResponse respond(HttpRequest req) {",
        "    HttpResponse res = new HttpResponse();",
        "    res.setStatusCode(200);",
        "    res.setBody('{}');",
        "    return res;",
        "  }",
        "}"
      ].join("\n")
    }
  ];

  const errors = [
    {
      title: "Too many SOQL queries: 101",
      category: "Limits",
      cause: "Repeated queries within a synchronous transaction.",
      fix: "Collect IDs, query outside loops, and inspect other automation sharing the transaction."
    },
    {
      title: "MIXED_DML_OPERATION",
      category: "DML",
      cause: "Setup and non-setup records were modified in one transaction.",
      fix: "Separate the work into appropriate transactions and test the chosen asynchronous pattern."
    },
    {
      title: "UNABLE_TO_LOCK_ROW",
      category: "DML",
      cause: "Concurrent transactions are trying to lock the same records.",
      fix: "Reduce overlapping updates, use consistent ordering, and consider bounded retries."
    },
    {
      title: "FIELD_CUSTOM_VALIDATION_EXCEPTION",
      category: "Validation",
      cause: "A validation rule rejected a record.",
      fix: "Inspect the rule and correct the record values that triggered it."
    },
    {
      title: "INSUFFICIENT_ACCESS_OR_READONLY",
      category: "Security",
      cause: "The running user has insufficient permissions or record access.",
      fix: "Check object, field, and record access for that user."
    },
    {
      title: "You have uncommitted work pending",
      category: "Integration",
      cause: "An HTTP callout follows pending DML.",
      fix: "Review transaction ordering and move the callout to a separate transaction where appropriate."
    }
  ];

  const identifier = /^[A-Za-z][A-Za-z0-9_]*$/;

  function convertId(value) {
    if (!/^[A-Za-z0-9]{15}$/.test(value)) {
      throw new Error("Enter exactly 15 alphanumeric characters.");
    }

    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ012345";
    let suffix = "";
    for (let group = 0; group < 3; group++) {
      const chunk = value.slice(group * 5, group * 5 + 5);
      const checksum = Array.from(chunk).reduce((sum, char, index) => {
        return sum + (/[A-Z]/.test(char) ? 2 ** index : 0);
      }, 0);
      suffix += alphabet[checksum];
    }
    return value + suffix;
  }

  function buildSoql(value) {
    const lines = value.split("\n").map(line => line.trim());
    const [object, fields = "", limit] = lines;
    const columns = fields.split(",").map(field => field.trim());
    const validFields = columns.every(column => column.split(".").every(part => identifier.test(part)));
    if (lines.length !== 3 || !identifier.test(object) || !validFields ||
        !/^\d+$/.test(limit) || Number(limit) < 1 || Number(limit) > 2000) {
      throw new Error("Enter the object, comma-separated fields, and limit (1–2000) on separate lines.");
    }
    return "SELECT " + columns.join(", ") + " FROM " + object + " LIMIT " + Number(limit);
  }

  function buildPackage(value) {
    const types = new Map();
    for (const line of value.split("\n")) {
      const [type, member, ...extra] = line.split(":").map(part => part.trim());
      if (!identifier.test(type) || !member || extra.length) {
        throw new Error("Enter one MetadataType:Member pair per line.");
      }
      if (!types.has(type)) types.set(type, []);
      types.get(type).push(member.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"));
    }

    const groups = Array.from(types, ([type, members]) => [
      "  <types>",
      ...members.map(member => "    <members>" + member + "</members>"),
      "    <name>" + type + "</name>",
      "  </types>"
    ].join("\n"));

    return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<Package xmlns="http://soap.sforce.com/2006/04/metadata">',
      ...groups,
      "  <version>62.0</version>",
      "</Package>"
    ].join("\n");
  }

  function compareLines(value) {
    const lines = value.split("\n");
    const separator = lines.indexOf("---");
    if (separator === -1 || separator !== lines.lastIndexOf("---")) {
      throw new Error("Separate the two versions with a line containing ---.");
    }

    const before = lines.slice(0, separator);
    const after = lines.slice(separator + 1);
    const width = after.length + 1;
    const cells = (before.length + 1) * width;
    if (cells > 250000) throw new Error("Compare smaller versions.");

    // Track the shared lines so unchanged text stays unmarked.
    const lengths = new Uint32Array(cells);
    for (let i = before.length - 1; i >= 0; i--) {
      for (let j = after.length - 1; j >= 0; j--) {
        const index = i * width + j;
        lengths[index] = before[i] === after[j]
          ? 1 + lengths[index + width + 1]
          : Math.max(lengths[index + width], lengths[index + 1]);
      }
    }

    const result = [];
    let i = 0;
    let j = 0;
    while (i < before.length && j < after.length) {
      const index = i * width + j;
      if (before[i] === after[j]) {
        result.push("  " + before[i++]);
        j++;
      } else if (lengths[index + width] >= lengths[index + 1]) {
        result.push("- " + before[i++]);
      } else {
        result.push("+ " + after[j++]);
      }
    }
    return result.concat(
      before.slice(i).map(line => "- " + line),
      after.slice(j).map(line => "+ " + line)
    ).join("\n");
  }

  function testRegex(value) {
    const separator = value.indexOf("\n");
    if (separator < 1) throw new Error("Enter a pattern, then put the sample text on the next line.");
    if (value.length > 5000) throw new Error("Keep the pattern and sample under 5,000 characters.");

    const pattern = value.slice(0, separator);
    const sample = value.slice(separator + 1);
    // A worker lets the page stay responsive if the pattern takes too long.
    const workerScript = new Blob([[
      "self.onmessage = ({data: {pattern, sample}}) => {",
      "  try {",
      "    const matches = Array.from(sample.matchAll(new RegExp(pattern, 'g')), hit => ({match: hit[0], index: hit.index}));",
      "    self.postMessage({result: JSON.stringify(matches, null, 2)});",
      "  } catch (error) { self.postMessage({error: error.message}); }",
      "};"
    ].join("\n")], {type: "text/javascript"});
    const url = URL.createObjectURL(workerScript);
    let worker;
    let timeout;
    return new Promise((resolve, reject) => {
      worker = new Worker(url);
      timeout = setTimeout(() => reject(new Error("The pattern took too long. Simplify it and try again.")), 1500);
      worker.onmessage = ({data}) => {
        if (data.error) reject(new Error(data.error));
        else resolve(data.result);
      };
      worker.onerror = () => reject(new Error("The browser could not run the regex tester."));
      worker.postMessage({pattern, sample});
    }).finally(() => {
      clearTimeout(timeout);
      worker?.terminate();
      URL.revokeObjectURL(url);
    });
  }

  function scaffold(tool, name) {
    if (!identifier.test(name)) throw new Error("Enter a valid identifier.");
    if (tool === "apex") {
      return [
        "public with sharing class " + name + " {",
        "  // Add service methods and tests.",
        "}"
      ].join("\n");
    }
    if (tool === "trigger") {
      return [
        "trigger " + name + "Trigger on " + name + " (before insert, before update) {",
        "  // Pass Trigger.new to a bulk-safe handler.",
        "}"
      ].join("\n");
    }
    const className = name[0].toUpperCase() + name.slice(1);
    return [
      "// " + name + ".js",
      "import { LightningElement } from 'lwc';",
      "export default class " + className + " extends LightningElement {}",
      "",
      "<!-- " + name + ".html -->",
      "<template></template>"
    ].join("\n");
  }

  function runTool(tool, input) {
    const normalized = input.replace(/\r\n?/g, "\n");
    const value = normalized.trim();
    switch (tool) {
      case "id": return convertId(value);
      case "json": return JSON.stringify(JSON.parse(value), null, 2);
      case "minify": return JSON.stringify(JSON.parse(value));
      case "base64": return btoa(Array.from(new TextEncoder().encode(input), byte => String.fromCharCode(byte)).join(""));
      case "decode64": return new TextDecoder("utf-8", {fatal: true}).decode(Uint8Array.from(atob(value), char => char.charCodeAt(0)));
      case "url": return encodeURIComponent(input);
      case "decodeurl": return decodeURIComponent(input);
      case "soql": return buildSoql(value);
      case "package": return buildPackage(value);
      case "cron": {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw new Error("Enter the time as HH:MM in 24-hour format.");
        const [hours, minutes] = value.split(":").map(Number);
        return "0 " + minutes + " " + hours + " * * ?";
      }
      case "regex": return testRegex(normalized);
      case "diff": return compareLines(normalized);
      case "apex":
      case "lwc":
      case "trigger": return scaffold(tool, value);
      default: throw new Error("Choose a tool.");
    }
  }

  function create(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function button(label) {
    const element = create("button", label, "resource-button");
    element.type = "button";
    return element;
  }

  function addOption(select, value, label) {
    const option = create("option", label);
    option.value = value;
    select.append(option);
  }

  async function copy(text, status) {
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Copied.";
    } catch {
      status.textContent = "Copy unavailable. Select and copy the text manually.";
    }
  }

  function initToolkit() {
    const form = document.getElementById("resource-toolkit");
    const select = document.getElementById("resource-tool");
    const input = document.getElementById("resource-input");
    const output = document.getElementById("resource-output");
    const error = document.getElementById("resource-tool-error");
    const status = document.getElementById("resource-output-status");
    const copyOutput = document.getElementById("resource-copy-output");
    const submit = form.querySelector('button[type="submit"]');
    let revision = 0;
    let result = "";

    for (const [id, name] of tools) addOption(select, id, name);

    function resetOutput() {
      revision++;
      result = "";
      output.textContent = "Result appears here.";
      error.textContent = "";
      status.textContent = "";
      copyOutput.hidden = true;
    }

    function loadExample() {
      input.value = tools.find(([id]) => id === select.value)[2];
      resetOutput();
    }

    select.addEventListener("change", loadExample);
    input.addEventListener("input", resetOutput);
    document.getElementById("resource-example").addEventListener("click", loadExample);
    document.getElementById("resource-clear").addEventListener("click", () => {
      input.value = "";
      resetOutput();
      input.focus();
    });
    copyOutput.addEventListener("click", () => copy(result, status));

    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (submit.disabled) return;
      resetOutput();
      const run = revision;
      submit.disabled = true;
      output.textContent = "Running…";
      try {
        const nextResult = await runTool(select.value, input.value);
        if (run !== revision) return;
        result = nextResult;
        output.textContent = result || "(Empty output)";
        copyOutput.hidden = false;
      } catch (exception) {
        if (run !== revision) return;
        error.textContent = exception.message;
        output.textContent = "Result appears here.";
      } finally {
        submit.disabled = false;
      }
    });

    loadExample();
  }

  function initArchitecture() {
    const select = document.getElementById("resource-pattern");
    const steps = document.getElementById("resource-steps");
    const detail = document.getElementById("resource-step-detail");
    patterns.forEach(([name], index) => addOption(select, String(index), name));

    function render() {
      const [, ...names] = patterns[Number(select.value)];
      const buttons = names.map(button);
      function choose(index) {
        buttons.forEach((element, position) => {
          element.setAttribute("aria-pressed", String(position === index));
        });
        detail.textContent = "Selected: " + names[index] +
          ". Consider its inputs, permissions, failure handling, and test coverage.";
      }

      steps.replaceChildren(...buttons.map((element, index) => {
        const item = create("li");
        element.addEventListener("click", () => choose(index));
        item.append(element);
        return item;
      }));
      choose(0);
    }

    select.addEventListener("change", render);
    render();
  }

  function snippetCard(card, item) {
    const code = create("pre", "", "resource-code");
    code.append(create("code", item.code));
    const action = button("Copy code");
    action.setAttribute("aria-label", "Copy " + item.title);
    const status = create("span");
    status.setAttribute("role", "status");
    const actions = create("div", "", "resource-actions");
    actions.append(action, status);
    action.addEventListener("click", () => copy(item.code, status));
    card.append(create("p", item.description));
    if (item.pages) card.append(create("p", item.context + " · Guide " + item.pages, "snippet-source"));
    if (item.round) {
      const answer = create("details");
      answer.append(create("summary", "Answer"), code, create("p", item.note), actions);
      card.append(answer);
    } else {
      card.append(code, actions);
    }
  }

  function errorCard(card, item) {
    card.append(
      create("h4", "Common cause", "h5"),
      create("p", item.cause),
      create("h4", "Diagnostic approach", "h5"),
      create("p", item.fix)
    );
  }

  function initLibrary(name, items, renderContent) {
    const category = document.getElementById("resource-" + name + "-category");
    const list = document.getElementById("resource-" + name + "s");

    addOption(category, "", "All categories");
    for (const label of new Set(items.map(item => item.category))) {
      addOption(category, label, label);
    }

    const libraries = name === "snippet" ? { Apex: apexLibrary, SOQL: soqlLibrary } : {};
    const filters = document.getElementById("snippet-tools");
    const topic = document.getElementById("snippet-topic");
    const search = document.getElementById("snippet-search");

    function changeCategory() {
      if (name === "snippet") {
        const library = libraries[category.value];
        filters.hidden = !library;
        document.getElementById("apex-source").hidden = category.value !== "Apex";
        if (library) {
          search.value = "";
          search.placeholder = category.value === "Apex"
            ? "Try Queueable, DML or callouts"
            : "Try HAVING, Owner or duplicate emails";
          topic.replaceChildren();
          addOption(topic, "", "All topics");
          for (const label of new Set(library.map(item => item.topic))) {
            addOption(topic, label, label);
          }
        }
      }
      render();
    }

    if (name === "snippet") {
      topic.addEventListener("change", render);
      search.addEventListener("input", render);
    }

    function render() {
      const library = libraries[category.value];
      let matches = category.value
        ? items.filter(item => item.category === category.value)
        : items;
      if (library) {
        const query = search.value.trim().toLowerCase();
        matches = library.filter(item =>
          (!topic.value || item.topic === topic.value) &&
          [item.title, item.description, item.code, item.note, item.topic, item.round, item.context]
            .join(" ").toLowerCase().includes(query)
        );
        document.getElementById("snippet-count").textContent = matches.length
          ? matches.length + (matches.length === 1 ? " example" : " examples")
          : "No matches. Try another topic or search term.";
      }
      list.replaceChildren(...matches.map(item => {
        const card = create("li");
        card.append(create("span", item.category || item.round || item.topic, "resource-category"), create("h3", item.title, "h4"));
        renderContent(card, item);
        if (libraries[item.category]) {
          const browse = button("Browse all " + item.category + " examples");
          browse.addEventListener("click", () => {
            category.value = item.category;
            changeCategory();
            topic.focus();
          });
          card.querySelector(".resource-actions").append(browse);
        }
        return card;
      }));
    }

    category.addEventListener("change", changeCategory);
    changeCategory();
  }

  initToolkit();
  initArchitecture();
  initLibrary("snippet", snippets, snippetCard);
  initLibrary("error", errors, errorCard);
})();
