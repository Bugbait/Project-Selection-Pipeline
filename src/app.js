(function () {
  "use strict";

  const TIER = "__BUILD_TIER__";
  const IS_PRACTICE = TIER === "practice";
  const SCHEMA_VERSION = "1.0";
  const SNAPSHOT_PREFIX = "pipeline-instrument-snapshot-";
  const appRoot = document.getElementById("app");

  const STRINGS = {
    en: {
      appName: "Pipeline Instrument",
      masthead: "AI Investment Pipeline Instrument",
      save: "Save",
      saveAs: "Save as",
      load: "Load",
      newPortfolio: "New portfolio",
      clearDevice: "Clear this device",
      unsaved: "Unsaved changes",
      saved: "Saved",
      scorer: "Harvestability Scorer",
      cockpit: "Portfolio Cockpit",
      caseBuilder: "Benefits-Realization Case Builder",
      settings: "Settings",
      audit: "Audit log",
      addUseCase: "Add use case",
      noUseCases: "No use cases yet.",
      portfolioName: "Portfolio name",
      department: "Department",
      clientIdentity: "Client identity block",
      schemaNotice: "Recovery snapshots are stored only in this browser profile. Use Clear this device to wipe local recovery data.",
      restore: "Restore recovery snapshot",
      dismiss: "Dismiss",
      disqualified: "Disqualified",
      promote: "Promote to portfolio",
      generateMemo: "Generate memo",
      exportMemo: "Export memo Markdown",
      exportPortfolio: "Export portfolio JSON",
      briefingMode: "Briefing mode",
      exportSvg: "Export SVG",
      printView: "Print view",
      exportCaseMd: "Export case Markdown",
      exportCaseJson: "Export case JSON",
      completeCase: "Mark case built",
      addBenefit: "Add benefit",
      addMetric: "Add metric",
      addServiceIndicator: "Add service indicator",
      remove: "Remove",
      blocked: "Blocked",
      warning: "Warning",
      ready: "Ready",
      all: "All",
      none: "None",
      directConditional: "Bankable value",
      diffuseValue: "Diffuse value",
      printFooter: "Client-tier offline instrument. Print to PDF from the browser when required."
    }
  };
  const t = STRINGS.en;

  const ENUMS = {
    statuses: ["intake", "scored", "disqualified", "portfolio", "case-built", "stopped", "redesign", "expanded"],
    benefitTiers: ["assistive", "material", "transformational"],
    waves: [1, 2, 3],
    statusFlags: ["green", "amber", "red"],
    benefitCategories: [
      "service-quality",
      "risk-reduction",
      "capacity-reallocation",
      "cost-avoidance",
      "revenue-integrity",
      "expenditure-reduction"
    ],
    metricCategories: ["financial", "productivity", "quality", "operational", "ai-specific", "risk-governance"],
    leadLag: ["leading", "lagging", "mixed"],
    harvestabilityClass: ["direct", "conditional", "diffuse"]
  };

  const GATE_KEYS = ["volume", "authorizedDataEnv", "bilingualViability", "dadmPosture", "productionPath", "namedOwner"];
  const CONDITION_KEYS = ["missionLinked", "measurable", "material", "bankable"];

  function defaultConfig() {
    return {
      productName: "Pipeline Instrument",
      clientIdentity: {
        departmentName: "",
        classification: "Unclassified",
        licensingNotice: "Licensed client copy. Offline use only."
      },
      gates: {
        volume: {
          label: "Volume",
          definition: "Enough throughput exists that improvement can become material."
        },
        authorizedDataEnv: {
          label: "Authorized data and environment",
          definition: "The data can lawfully and securely be used where the tool would run."
        },
        bilingualViability: {
          label: "Bilingual viability",
          definition: "The solution can meet Official Languages obligations for its user population."
        },
        dadmPosture: {
          label: "DADM posture",
          definition: "If the system contributes to administrative decisions, the predicted AIA impact level and obligations are survivable."
        },
        productionPath: {
          label: "Production path",
          definition: "A plausible route from pilot to production exists, including hosting, funding, and authority to operate."
        },
        namedOwner: {
          label: "Named owner",
          definition: "A specific accountable person is named by role and organization."
        }
      },
      weights: {
        missionLinked: 25,
        measurable: 25,
        material: 25,
        bankable: 25
      },
      descriptors: {
        missionLinked: [
          "No connection to a departmental result is evident.",
          "Loose alignment to a program activity.",
          "Plausible link to a priority, but no named indicator.",
          "Named DRF or program indicator with a credible connection.",
          "Clear DRF link and a measurable movement expected.",
          "Directly advances a senior priority with an owned indicator."
        ],
        measurable: [
          "No baseline, metric, or observable outcome.",
          "Possible metric, but no baseline or owner.",
          "Metric candidate exists, but collection method is weak.",
          "Baseline or collection path exists for at least one metric.",
          "Balanced metric set with named owner and baseline.",
          "Measurement is routine, auditable, and decision-ready."
        ],
        material: [
          "Too small to matter in management terms.",
          "Visible only to a small local team.",
          "Useful local improvement with limited portfolio weight.",
          "Meaningful program impact or avoidable cost.",
          "Material departmental value or service movement.",
          "Transformational value at enterprise or public-facing scale."
        ],
        bankable: [
          "Only diffuse time saving is claimed.",
          "Benefit is plausible but not bookable.",
          "Denomination named, but management action is unclear.",
          "Bankable denomination and owner are credible.",
          "Clear booking mechanism and realization horizon.",
          "Benefit books directly or has a committed management action."
        ]
      },
      bankableDenominations: [
        "closed backlog",
        "met service standard",
        "avoided expenditure",
        "capacity reallocated to named priority",
        "reduced error or rework volume",
        "revenue integrity protected",
        "reduced establishment"
      ],
      metricTaxonomy: [
        { name: "Cost avoided", category: "financial", leadLag: "lagging" },
        { name: "Budget pressure relieved", category: "financial", leadLag: "lagging" },
        { name: "Backlog closed", category: "operational", leadLag: "lagging" },
        { name: "Cases processed per analyst", category: "productivity", leadLag: "mixed" },
        { name: "Cycle time", category: "operational", leadLag: "leading" },
        { name: "Service standard attainment", category: "quality", leadLag: "lagging" },
        { name: "Rework rate", category: "quality", leadLag: "leading" },
        { name: "False positive rate", category: "ai-specific", leadLag: "leading" },
        { name: "Human override rate", category: "ai-specific", leadLag: "mixed" },
        { name: "AIA control completion", category: "risk-governance", leadLag: "leading" },
        { name: "Privacy review completion", category: "risk-governance", leadLag: "leading" }
      ],
      waveLabels: {
        1: "Wave 1",
        2: "Wave 2",
        3: "Wave 3"
      },
      stageGateLabels: [
        "Intake",
        "Scored",
        "Discovery",
        "Design",
        "Data",
        "Pilot",
        "AIA",
        "ATO",
        "Production",
        "Benefits"
      ],
      quadrantLabels: {
        topLeft: "Strategic bets",
        topRight: "Expand candidates",
        bottomLeft: "PoC purgatory",
        bottomRight: "Quick fixes"
      },
      derivedScoreWeights: {
        valueMission: 1.5,
        valueMaterial: 1.5,
        valueMeasurable: 1,
        valueBankable: 1,
        feasibilityGates: 0.5,
        feasibilityDadm: 0.3,
        feasibilityDelivery: 0.2
      },
      pathology: {
        bottomLeftThreshold: 5,
        text: "Many low-value pilots are starving the high-value few. Reallocate attention before PoC purgatory becomes the portfolio."
      }
      /* @practice-start */,
      llm: {
        baseUrl: "http://localhost:11434/v1",
        model: "llama3.1",
        temperature: 0.2
      }
      /* @practice-end */
    };
  }

  function uuid() {
    if (crypto && crypto.randomUUID) return crypto.randomUUID();
    return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  }

  function now() {
    return new Date().toISOString();
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function slugify(value) {
    const s = String(value || "use-case").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return s || "use-case";
  }

  function formatDate(value) {
    if (!value) return "";
    try {
      return new Date(value).toLocaleString();
    } catch {
      return value;
    }
  }

  function prettyEnum(value) {
    return String(value ?? "")
      .replaceAll("-", " ")
      .replace(/\b\w/g, c => c.toUpperCase());
  }

  function composeDescription(prompts) {
    const parts = [];
    if (prompts?.today) parts.push(`Today: ${prompts.today}`);
    if (prompts?.serves) parts.push(`Serves: ${prompts.serves}`);
    if (prompts?.aiWould) parts.push(`AI would: ${prompts.aiWould}`);
    return parts.join("\n\n");
  }

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, Number(num) || 0));
  }

  function downloadText(filename, content, type = "text/plain") {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function getAtPath(obj, path) {
    return path.split(".").reduce((acc, key) => acc ? acc[key] : undefined, obj);
  }

  function setAtPath(obj, path, value) {
    const parts = path.split(".");
    let cursor = obj;
    for (const part of parts.slice(0, -1)) {
      if (!cursor[part] || typeof cursor[part] !== "object") cursor[part] = {};
      cursor = cursor[part];
    }
    cursor[parts[parts.length - 1]] = value;
  }

  function newPortfolio() {
    const id = uuid();
    const createdAt = now();
    return {
      schemaVersion: SCHEMA_VERSION,
      portfolio: {
        id,
        name: "Untitled AI investment portfolio",
        department: "",
        createdAt,
        updatedAt: createdAt,
        tierOfBuild: TIER,
        config: defaultConfig()
      },
      useCases: [],
      auditLog: [
        {
          at: createdAt,
          actor: "system",
          action: "portfolio-created",
          useCaseId: null,
          detail: "Portfolio initialized."
        }
      ]
    };
  }

  function newUseCase() {
    const createdAt = now();
    return {
      id: uuid(),
      title: "Untitled use case",
      sponsorUnit: "",
      namedOwner: { name: "", role: "" },
      description: "",
      intakePrompts: {
        today: "",
        serves: "",
        aiWould: ""
      },
      status: "intake",
      createdAt,
      updatedAt: createdAt,
      scoring: {
        completedAt: null,
        gates: {
          volume: { pass: true, evidence: "" },
          authorizedDataEnv: { pass: true, evidence: "" },
          bilingualViability: { pass: true, evidence: "" },
          dadmPosture: { pass: true, evidence: "", predictedImpactLevel: null },
          productionPath: { pass: true, evidence: "" },
          namedOwner: { pass: true, evidence: "" }
        },
        harvestability: {
          missionLinked: { score: 0, drfIndicator: "", rationale: "" },
          measurable: { score: 0, baselineExists: false, candidateMetrics: [], rationale: "" },
          material: { score: 0, rationale: "" },
          bankable: { score: 0, denomination: "", rationale: "" }
        },
        compositeScore: 0,
        disqualified: false,
        memoMarkdown: null
      },
      portfolioAttrs: {
        valueScore: 0,
        feasibilityScore: 0,
        benefitTier: null,
        wave: 1,
        stageGate: 0,
        deliveryComplexity: 5,
        benefitOwner: { name: "", role: "" },
        statusFlag: null,
        notes: "",
        overrides: { valueScore: false, feasibilityScore: false },
        lastStageChangeAt: createdAt
      },
      businessCase: {
        completedAt: null,
        baseline: {
          processDescription: "",
          volumeMetric: { name: "", value: 0, unit: "", period: "" },
          unitCostOrEffort: { value: 0, unit: "" },
          serviceIndicators: []
        },
        benefits: [],
        costs: {
          buildOneTime: 0,
          annualOperate: 0,
          annualLicense: 0,
          changeManagement: 0,
          assumptions: ""
        },
        measurementPlan: [],
        decisionRule: {
          reviewPoint: "",
          stopCriteria: "",
          redesignCriteria: "",
          expandCriteria: ""
        },
        narrativeMarkdown: null
      }
    };
  }

  function migratePortfolio(input) {
    const data = input && typeof input === "object" ? input : newPortfolio();
    if (!data.schemaVersion) data.schemaVersion = SCHEMA_VERSION;
    if (!data.portfolio) data.portfolio = newPortfolio().portfolio;
    if (!data.portfolio.config) data.portfolio.config = defaultConfig();
    data.portfolio.config = mergeDefaults(defaultConfig(), data.portfolio.config);
    if (!Array.isArray(data.useCases)) data.useCases = [];
    if (!Array.isArray(data.auditLog)) data.auditLog = [];
    data.useCases.forEach(normalizeUseCase);
    return data;
  }

  function mergeDefaults(base, incoming) {
    const merged = clone(base);
    mergeInto(merged, incoming || {});
    return merged;
  }

  function mergeInto(target, source) {
    Object.keys(source || {}).forEach(key => {
      if (source[key] && typeof source[key] === "object" && !Array.isArray(source[key]) && target[key] && typeof target[key] === "object" && !Array.isArray(target[key])) {
        mergeInto(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    });
  }

  function normalizeUseCase(useCase) {
    if (useCase.description && typeof useCase.description === "object") {
      useCase.intakePrompts = clone(useCase.description);
      useCase.description = composeDescription(useCase.intakePrompts);
    }
    const fresh = newUseCase();
    mergeInto(fresh, useCase);
    Object.keys(fresh).forEach(key => {
      useCase[key] = fresh[key];
    });
    GATE_KEYS.forEach(key => {
      if (!useCase.scoring.gates[key]) useCase.scoring.gates[key] = clone(fresh.scoring.gates[key]);
    });
    CONDITION_KEYS.forEach(key => {
      if (!useCase.scoring.harvestability[key]) useCase.scoring.harvestability[key] = clone(fresh.scoring.harvestability[key]);
    });
    recomputeUseCase(useCase, false);
  }

  const state = {
    data: newPortfolio(),
    selectedUseCaseId: null,
    view: "scorer",
    dirty: false,
    fileHandle: null,
    restoreCandidate: null,
    filters: {
      status: "",
      wave: "",
      benefitTier: "",
      sponsorUnit: "",
      benefitOwner: ""
    },
    selectedCockpitId: null,
    briefing: false,
    printMode: false
  };

  function config() {
    return state.data.portfolio.config;
  }

  function selectedUseCase() {
    return state.data.useCases.find(uc => uc.id === state.selectedUseCaseId) || state.data.useCases[0] || null;
  }

  function audit(action, useCaseId, detail) {
    state.data.auditLog.push({
      at: now(),
      actor: "user",
      action,
      useCaseId: useCaseId || null,
      detail: detail || ""
    });
    markDirty(false);
  }

  function markDirty(shouldRender = true) {
    state.dirty = true;
    state.data.portfolio.updatedAt = now();
    if (shouldRender) render();
  }

  function markSaved() {
    state.dirty = false;
    render();
  }

  function recomputeAll(log = false) {
    state.data.useCases.forEach(uc => recomputeUseCase(uc, log));
  }

  function getEffectiveConditionScore(useCase, key) {
    const condition = useCase.scoring.harvestability[key];
    if (key === "measurable" && condition.score > 2 && condition.candidateMetrics.length === 0) return 2;
    return clamp(condition.score, 0, 5);
  }

  function recomputeUseCase(useCase, log = true) {
    const failed = failedGates(useCase);
    const previousStatus = useCase.status;
    useCase.scoring.disqualified = failed.length > 0;
    if (failed.length) {
      useCase.status = "disqualified";
    } else if (useCase.status === "disqualified") {
      useCase.status = "scored";
    }
    const weights = config().weights;
    const totalWeight = CONDITION_KEYS.reduce((sum, key) => sum + Number(weights[key] || 0), 0) || 1;
    const weighted = CONDITION_KEYS.reduce((sum, key) => sum + getEffectiveConditionScore(useCase, key) * Number(weights[key] || 0), 0);
    useCase.scoring.compositeScore = Math.round((weighted / (5 * totalWeight)) * 100);
    useCase.scoring.completedAt = CONDITION_KEYS.some(key => useCase.scoring.harvestability[key].score > 0) ? now() : useCase.scoring.completedAt;
    const derived = derivePortfolioScores(useCase);
    if (!useCase.portfolioAttrs.overrides.valueScore) useCase.portfolioAttrs.valueScore = derived.valueScore;
    if (!useCase.portfolioAttrs.overrides.feasibilityScore) useCase.portfolioAttrs.feasibilityScore = derived.feasibilityScore;
    useCase.updatedAt = now();
    if (log && previousStatus !== useCase.status) audit("status-transition", useCase.id, `${previousStatus} to ${useCase.status}`);
  }

  function failedGates(useCase) {
    return GATE_KEYS.filter(key => {
      const gate = useCase.scoring.gates[key];
      return !gate.pass || (gate.pass && !String(gate.evidence || "").trim());
    });
  }

  function derivePortfolioScores(useCase) {
    const h = useCase.scoring.harvestability;
    const w = config().derivedScoreWeights;
    const valueRaw =
      getEffectiveConditionScore(useCase, "missionLinked") * w.valueMission +
      getEffectiveConditionScore(useCase, "material") * w.valueMaterial +
      getEffectiveConditionScore(useCase, "measurable") * w.valueMeasurable +
      getEffectiveConditionScore(useCase, "bankable") * w.valueBankable;
    const valueDenom = 5 * (w.valueMission + w.valueMaterial + w.valueMeasurable + w.valueBankable);
    const gatePassRatio = GATE_KEYS.filter(key => useCase.scoring.gates[key].pass).length / GATE_KEYS.length;
    const impact = useCase.scoring.gates.dadmPosture.predictedImpactLevel || "II";
    const impactScore = { I: 10, II: 8, III: 6, IV: 4 }[impact] || 7;
    const deliveryScore = 10 - clamp(useCase.portfolioAttrs.deliveryComplexity || 5, 0, 10);
    const feasibility =
      gatePassRatio * 10 * w.feasibilityGates +
      impactScore * w.feasibilityDadm +
      deliveryScore * w.feasibilityDelivery;
    return {
      valueScore: Math.round((valueRaw / valueDenom) * 100) / 10,
      feasibilityScore: Math.round(clamp(feasibility, 0, 10) * 10) / 10
    };
  }

  function setSelected(id) {
    state.selectedUseCaseId = id;
    state.selectedCockpitId = id;
    render();
  }

  function addUseCase() {
    const uc = newUseCase();
    state.data.useCases.push(uc);
    state.selectedUseCaseId = uc.id;
    audit("use-case-created", uc.id, "Use case created.");
    markDirty();
  }

  function updateUseCase(path, value, auditAction) {
    const uc = selectedUseCase();
    if (!uc) return;
    const previous = getAtPath(uc, path);
    if (path === "portfolioAttrs.valueScore") {
      uc.portfolioAttrs.overrides.valueScore = true;
      if (previous !== value) audit("manual-override", uc.id, `valueScore manually set to ${value}`);
    }
    if (path === "portfolioAttrs.feasibilityScore") {
      uc.portfolioAttrs.overrides.feasibilityScore = true;
      if (previous !== value) audit("manual-override", uc.id, `feasibilityScore manually set to ${value}`);
    }
    setAtPath(uc, path, value);
    if (path.startsWith("intakePrompts.")) uc.description = composeDescription(uc.intakePrompts);
    if (path === "portfolioAttrs.stageGate" && previous !== value) uc.portfolioAttrs.lastStageChangeAt = now();
    recomputeUseCase(uc, false);
    if (auditAction && JSON.stringify(previous) !== JSON.stringify(value)) audit(auditAction, uc.id, `${path}: ${previous} to ${value}`);
    markDirty();
  }

  function updateCaseArray(path, index, key, value) {
    const uc = selectedUseCase();
    const arr = getAtPath(uc, path);
    arr[index][key] = value;
    uc.updatedAt = now();
    markDirty();
  }

  function render() {
    document.body.classList.toggle("briefing", state.briefing);
    const restore = state.restoreCandidate ? renderRestoreBanner() : "";
    appRoot.innerHTML = `
      <div class="app">
        ${renderTopbar()}
        ${restore}
        ${renderTabs()}
        <main class="main">${renderView()}</main>
      </div>
      <input id="loadFile" class="hidden" type="file" accept="application/json,.json">
    `;
    bindCommon();
    if (state.view === "scorer") bindScorer();
    if (state.view === "cockpit") bindCockpit();
    if (state.view === "casebuilder") bindCaseBuilder();
    if (state.view === "settings") bindSettings();
  }

  function renderTopbar() {
    const cfg = config();
    const tierLabel = IS_PRACTICE ? "Practice tier" : "Client tier";
    const dirty = state.dirty ? t.unsaved : t.saved;
    return `
      <header class="topbar">
        <div class="brand">
          <h1>${escapeHtml(cfg.productName || t.masthead)}</h1>
          <p>${escapeHtml(state.data.portfolio.name)}${state.data.portfolio.department ? " | " + escapeHtml(state.data.portfolio.department) : ""} | ${tierLabel}</p>
        </div>
        <div class="toolbar">
          <span class="status-pill" aria-live="polite">${escapeHtml(dirty)}</span>
          <button class="secondary" data-action="newPortfolio">${t.newPortfolio}</button>
          <button class="secondary" data-action="load">${t.load}</button>
          <button data-action="save">${t.save}</button>
          <button data-action="saveAs">${t.saveAs}</button>
          <button class="secondary" data-action="exportPortfolio">${t.exportPortfolio}</button>
          <button class="secondary" data-action="clearDevice">${t.clearDevice}</button>
        </div>
      </header>
    `;
  }

  function renderRestoreBanner() {
    return `
      <div class="restore-banner" role="status">
        <div><strong>Recovery snapshot found.</strong> ${t.schemaNotice}</div>
        <div class="inline">
          <button data-action="restoreSnapshot">${t.restore}</button>
          <button class="secondary" data-action="dismissRestore">${t.dismiss}</button>
        </div>
      </div>
    `;
  }

  function renderTabs() {
    const tabs = [
      ["scorer", t.scorer],
      ["cockpit", t.cockpit],
      ["casebuilder", t.caseBuilder],
      ["settings", t.settings],
      ["audit", t.audit]
    ];
    return `
      <nav class="tabs" aria-label="Instrument modules">
        ${tabs.map(([id, label]) => `<button data-tab="${id}" aria-selected="${state.view === id}">${escapeHtml(label)}</button>`).join("")}
      </nav>
    `;
  }

  function renderView() {
    if (state.view === "scorer") return renderScorer();
    if (state.view === "cockpit") return renderCockpit();
    if (state.view === "casebuilder") return renderCaseBuilder();
    if (state.view === "settings") return renderSettings();
    if (state.view === "audit") return renderAudit();
    return "";
  }

  function renderCaseSidebar() {
    return `
      <aside class="side-panel">
        <header class="split">
          <h2>Use cases</h2>
          <button class="secondary" data-action="addUseCase">${t.addUseCase}</button>
        </header>
        ${state.data.useCases.length ? `
          <ul class="case-list">
            ${state.data.useCases.map(uc => `
              <li>
                <button class="${uc.id === state.selectedUseCaseId ? "active" : ""}" data-select-case="${uc.id}">
                  <span>${escapeHtml(uc.title || "Untitled use case")}</span>
                  <span class="case-meta">${escapeHtml(prettyEnum(uc.status))} | Score ${uc.scoring.compositeScore}</span>
                </button>
              </li>
            `).join("")}
          </ul>
        ` : `<div class="panel-body"><p>${t.noUseCases}</p></div>`}
      </aside>
    `;
  }

  function renderScorer() {
    const uc = selectedUseCase();
    const body = uc ? renderScorerForm(uc) : `<section class="panel"><div class="panel-body"><p>${t.noUseCases}</p><button data-action="addUseCase">${t.addUseCase}</button></div></section>`;
    return `<div class="layout">${renderCaseSidebar()}<div class="content-stack">${body}</div></div>`;
  }

  function renderScorerForm(uc) {
    const failed = failedGates(uc);
    const dq = failed.length ? `
      <div class="dq-banner" role="alert">
        <div><strong>${t.disqualified}.</strong> Failed gates: ${failed.map(key => escapeHtml(config().gates[key].label)).join(", ")}.</div>
      </div>
    ` : "";
    return `
      ${dq}
      <section class="panel" id="intake">
        <header class="split"><h2>${t.scorer}</h2><span class="tag ${uc.scoring.disqualified ? "red" : "green"}">${escapeHtml(prettyEnum(uc.status))}</span></header>
        <div class="panel-body rail-section">
          <div class="grid-3">
            ${inputField("Title", "title", uc.title)}
            ${inputField("Sponsor unit", "sponsorUnit", uc.sponsorUnit)}
            ${inputField("Named owner", "namedOwner.name", uc.namedOwner.name)}
          </div>
          <div class="grid-2">
            ${inputField("Owner role", "namedOwner.role", uc.namedOwner.role)}
            ${selectField("Status", "status", uc.status, ENUMS.statuses)}
          </div>
          <div class="grid-3">
            ${textareaField("What does the process do today?", "intakePrompts.today", uc.intakePrompts.today)}
            ${textareaField("Who does it serve?", "intakePrompts.serves", uc.intakePrompts.serves)}
            ${textareaField("What would the AI do?", "intakePrompts.aiWould", uc.intakePrompts.aiWould)}
          </div>
          ${renderPracticeIntakeAssist()}
        </div>
      </section>
      <section class="panel" id="gates">
        <header><h2>Opportunity gates</h2></header>
        <div class="panel-body gate-list">${GATE_KEYS.map(key => renderGate(uc, key)).join("")}</div>
      </section>
      <section class="panel" id="test">
        <header><h2>Harvestability Test</h2></header>
        <div class="panel-body condition-list">${CONDITION_KEYS.map(key => renderCondition(uc, key)).join("")}</div>
      </section>
      <section class="panel" id="summary">
        <header><h2>Score summary</h2></header>
        <div class="panel-body">
          ${renderScoreSummary(uc)}
          <hr class="divider">
          <div class="inline right">
            <button data-action="generateMemo">${t.generateMemo}</button>
            <button class="secondary" data-action="exportMemo">${t.exportMemo}</button>
            <button class="secondary" data-action="promote">${t.promote}</button>
          </div>
          <div class="field">
            <label for="memo">One-page memo Markdown</label>
            <textarea id="memo" class="long-text" data-field="scoring.memoMarkdown">${escapeHtml(uc.scoring.memoMarkdown || "")}</textarea>
          </div>
          ${renderPracticeMemoPolish()}
        </div>
      </section>
    `;
  }

  function renderGate(uc, key) {
    const gate = uc.scoring.gates[key];
    const meta = config().gates[key];
    const evidenceMissing = gate.pass && !String(gate.evidence || "").trim();
    return `
      <div class="gate-card">
        <div class="split">
          <div>
            <h3>${escapeHtml(meta.label)}</h3>
            <p class="hint">${escapeHtml(meta.definition)}</p>
          </div>
          <label class="toggle">
            <input type="checkbox" data-gate-pass="${key}" ${gate.pass ? "checked" : ""}>
            Pass
          </label>
        </div>
        <div class="grid-2">
          ${textareaField("Evidence", `scoring.gates.${key}.evidence`, gate.evidence, evidenceMissing ? "Evidence is required for a pass." : "")}
          ${key === "dadmPosture" ? selectField("Predicted AIA impact level", "scoring.gates.dadmPosture.predictedImpactLevel", gate.predictedImpactLevel || "", ["", "I", "II", "III", "IV"]) : ""}
        </div>
      </div>
    `;
  }

  function renderCondition(uc, key) {
    const h = uc.scoring.harvestability[key];
    const label = prettyEnum(key);
    const descriptors = config().descriptors[key] || [];
    const metricBlock = key === "measurable" ? renderMetricPicker(uc) : "";
    const missionBlock = key === "missionLinked" ? inputField("DRF indicator", "scoring.harvestability.missionLinked.drfIndicator", h.drfIndicator || "") : "";
    const bankableBlock = key === "bankable" ? selectOrText("Bankable denomination", "scoring.harvestability.bankable.denomination", h.denomination || "", config().bankableDenominations) : "";
    const max = key === "measurable" && h.candidateMetrics.length === 0 ? 2 : 5;
    const blocked = key === "measurable" && h.score > 2 && h.candidateMetrics.length === 0 ? `<p class="tag gold">${t.blocked}: add at least one candidate metric to score above 2.</p>` : "";
    return `
      <div class="condition-card">
        <div class="split">
          <h3>${escapeHtml(label)}</h3>
          <span class="tag">Score ${getEffectiveConditionScore(uc, key)} / 5</span>
        </div>
        <div class="field">
          <label for="${key}-score">Score</label>
          <input id="${key}-score" type="range" min="0" max="${max}" step="1" value="${clamp(h.score, 0, max)}" data-score="${key}">
          <div class="hint">${escapeHtml(descriptors[getEffectiveConditionScore(uc, key)] || "")}</div>
          ${blocked}
        </div>
        ${missionBlock}
        ${key === "measurable" ? `<label class="toggle"><input type="checkbox" data-field-checkbox="scoring.harvestability.measurable.baselineExists" ${h.baselineExists ? "checked" : ""}> Baseline exists</label>` : ""}
        ${bankableBlock}
        ${metricBlock}
        ${textareaField("Rationale", `scoring.harvestability.${key}.rationale`, h.rationale)}
      </div>
    `;
  }

  function renderMetricPicker(uc) {
    const metrics = uc.scoring.harvestability.measurable.candidateMetrics;
    return `
      <div class="field">
        <label>Candidate metrics</label>
        <div class="inline">
          <select data-metric-choice aria-label="Metric taxonomy">
            <option value="">Choose from taxonomy</option>
            ${config().metricTaxonomy.map((m, i) => `<option value="${i}">${escapeHtml(m.name)} (${escapeHtml(m.category)}, ${escapeHtml(m.leadLag)})</option>`).join("")}
          </select>
          <button class="secondary" data-action="addCandidateMetric">Add metric</button>
        </div>
        <div class="inline">
          ${metrics.length ? metrics.map((m, i) => `<span class="tag">${escapeHtml(m.name)} (${escapeHtml(m.leadLag)}) <button class="ghost" data-remove-candidate="${i}" aria-label="Remove metric ${escapeHtml(m.name)}">x</button></span>`).join("") : `<span class="hint">No candidate metrics yet.</span>`}
        </div>
      </div>
    `;
  }

  function renderScoreSummary(uc) {
    return `
      <div class="score-panel">
        <div class="score-number" aria-label="Composite score ${uc.scoring.compositeScore}">${uc.scoring.compositeScore}</div>
        <div class="bar-list">
          ${CONDITION_KEYS.map(key => `
            <div class="bar-row">
              <span>${escapeHtml(prettyEnum(key))}</span>
              <span class="bar-track"><span class="bar-fill" style="width:${getEffectiveConditionScore(uc, key) * 20}%"></span></span>
              <strong>${getEffectiveConditionScore(uc, key)}</strong>
            </div>
          `).join("")}
          <div class="inline">
            ${GATE_KEYS.map(key => {
              const gate = uc.scoring.gates[key];
              const ok = gate.pass && String(gate.evidence || "").trim();
              return `<span class="tag ${ok ? "green" : "red"}">${escapeHtml(config().gates[key].label)}</span>`;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderPracticeIntakeAssist() {
    /* @practice-start */
    if (!IS_PRACTICE) return "";
    return `
      <details class="gate-card">
        <summary>Draft intake with local LLM</summary>
        <div class="field">
          <label for="assistRaw">Raw material</label>
          <textarea id="assistRaw" class="long-text" placeholder="Paste emails, briefing extracts, or interview notes"></textarea>
        </div>
        <button data-action="llmIntake">Draft fields</button>
        <div id="llmDraft"></div>
      </details>
    `;
    /* @practice-end */
    return "";
  }

  function renderPracticeMemoPolish() {
    /* @practice-start */
    if (!IS_PRACTICE) return "";
    return `
      <details class="gate-card">
        <summary>Polish memo with local LLM</summary>
        <button data-action="llmMemo">Polish memo</button>
        <div id="memoDiff"></div>
      </details>
    `;
    /* @practice-end */
    return "";
  }

  function inputField(label, path, value, hint = "") {
    const id = path.replaceAll(".", "-");
    return `
      <div class="field">
        <label for="${id}">${escapeHtml(label)}</label>
        <input id="${id}" type="text" data-field="${escapeHtml(path)}" value="${escapeHtml(value || "")}">
        ${hint ? `<span class="hint">${escapeHtml(hint)}</span>` : ""}
      </div>
    `;
  }

  function numberField(label, path, value, min = "", max = "", step = "1") {
    const id = path.replaceAll(".", "-");
    return `
      <div class="field">
        <label for="${id}">${escapeHtml(label)}</label>
        <input id="${id}" type="number" min="${min}" max="${max}" step="${step}" data-field-number="${escapeHtml(path)}" value="${escapeHtml(value ?? 0)}">
      </div>
    `;
  }

  function textareaField(label, path, value, hint = "") {
    const id = path.replaceAll(".", "-");
    return `
      <div class="field">
        <label for="${id}">${escapeHtml(label)}</label>
        <textarea id="${id}" data-field="${escapeHtml(path)}">${escapeHtml(value || "")}</textarea>
        ${hint ? `<span class="hint">${escapeHtml(hint)}</span>` : ""}
      </div>
    `;
  }

  function selectField(label, path, value, options) {
    const id = path.replaceAll(".", "-");
    return `
      <div class="field">
        <label for="${id}">${escapeHtml(label)}</label>
        <select id="${id}" data-field="${escapeHtml(path)}">
          ${options.map(option => `<option value="${escapeHtml(option)}" ${String(value ?? "") === String(option) ? "selected" : ""}>${escapeHtml(option ? prettyEnum(option) : "")}</option>`).join("")}
        </select>
      </div>
    `;
  }

  function selectOrText(label, path, value, suggestions) {
    const id = path.replaceAll(".", "-");
    return `
      <div class="field">
        <label for="${id}">${escapeHtml(label)}</label>
        <input id="${id}" list="${id}-list" data-field="${escapeHtml(path)}" value="${escapeHtml(value || "")}">
        <datalist id="${id}-list">${suggestions.map(item => `<option value="${escapeHtml(item)}"></option>`).join("")}</datalist>
      </div>
    `;
  }

  function bindCommon() {
    appRoot.querySelectorAll("[data-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.view = btn.dataset.tab;
        state.printMode = false;
        render();
      });
    });
    appRoot.querySelectorAll("[data-select-case]").forEach(btn => btn.addEventListener("click", () => setSelected(btn.dataset.selectCase)));
    appRoot.querySelectorAll("[data-action]").forEach(btn => {
      btn.addEventListener("click", event => handleAction(btn.dataset.action, event));
    });
    const fileInput = appRoot.querySelector("#loadFile");
    if (fileInput) fileInput.addEventListener("change", handleFileInput);
  }

  function bindFields(scope = appRoot) {
    scope.querySelectorAll("[data-field]").forEach(el => {
      el.addEventListener("change", () => {
        const path = el.dataset.field;
        const value = el.value;
        if (path === "status") audit("status-transition", selectedUseCase()?.id, `Status set to ${value}`);
        updateUseCase(path, value);
      });
    });
    scope.querySelectorAll("[data-field-number]").forEach(el => {
      el.addEventListener("change", () => updateUseCase(el.dataset.fieldNumber, Number(el.value)));
    });
    scope.querySelectorAll("[data-field-checkbox]").forEach(el => {
      el.addEventListener("change", () => updateUseCase(el.dataset.fieldCheckbox, el.checked));
    });
  }

  function bindScorer() {
    bindFields();
    appRoot.querySelectorAll("[data-gate-pass]").forEach(el => {
      el.addEventListener("change", () => updateUseCase(`scoring.gates.${el.dataset.gatePass}.pass`, el.checked, "gate-pass-fail-change"));
    });
    appRoot.querySelectorAll("[data-score]").forEach(el => {
      el.addEventListener("input", () => updateUseCase(`scoring.harvestability.${el.dataset.score}.score`, Number(el.value), "score-change"));
    });
    appRoot.querySelectorAll("[data-remove-candidate]").forEach(btn => btn.addEventListener("click", () => {
      const uc = selectedUseCase();
      uc.scoring.harvestability.measurable.candidateMetrics.splice(Number(btn.dataset.removeCandidate), 1);
      audit("score-change", uc.id, "Candidate metric removed.");
      recomputeUseCase(uc, false);
      markDirty();
    }));
  }

  function handleAction(action, event) {
    const uc = selectedUseCase();
    if (action === "addUseCase") return addUseCase();
    if (action === "newPortfolio") return confirmNewPortfolio();
    if (action === "save") return savePortfolio(false);
    if (action === "saveAs") return savePortfolio(true);
    if (action === "load") return openPortfolio();
    if (action === "exportPortfolio") return downloadText(`${slugify(state.data.portfolio.name)}.json`, JSON.stringify(state.data, null, 2), "application/json");
    if (action === "clearDevice") return clearDevice();
    if (action === "restoreSnapshot") return restoreSnapshot();
    if (action === "dismissRestore") {
      state.restoreCandidate = null;
      return render();
    }
    if (action === "generateMemo" && uc) return generateMemo(uc);
    if (action === "exportMemo" && uc) return downloadText(`memo-${slugify(uc.title)}.md`, uc.scoring.memoMarkdown || buildMemo(uc), "text/markdown");
    if (action === "promote" && uc) return promoteUseCase(uc);
    if (action === "addCandidateMetric" && uc) return addCandidateMetric();
    if (action === "exportSvg") return exportCockpitSvg();
    if (action === "toggleBriefing") {
      state.briefing = !state.briefing;
      return render();
    }
    if (action === "addBenefit" && uc) return addBenefit(uc);
    if (action === "addMetric" && uc) return addMeasurementMetric(uc);
    if (action === "addServiceIndicator" && uc) return addServiceIndicator(uc);
    if (action === "exportCaseMd" && uc) return exportCaseMarkdown(uc);
    if (action === "exportCaseJson" && uc) return exportCaseJson(uc);
    if (action === "printView") {
      state.printMode = !state.printMode;
      return render();
    }
    if (action === "completeCase" && uc) return completeCase(uc);
    if (action === "downloadMarkdown") return downloadText(`${slugify(state.data.portfolio.name)}-portfolio.md`, buildPortfolioMarkdown(), "text/markdown");
    /* @practice-start */
    if (action === "llmIntake") return llmIntakeAssist();
    if (action === "llmMemo") return llmMemoPolish();
    if (action === "llmNarrative") return llmNarrativeDraft();
    /* @practice-end */
  }

  function confirmNewPortfolio() {
    if (state.dirty && !confirm("Start a new portfolio and discard unsaved browser state? Save first if needed.")) return;
    state.data = newPortfolio();
    state.selectedUseCaseId = null;
    state.fileHandle = null;
    state.dirty = false;
    render();
  }

  async function savePortfolio(forceSaveAs) {
    recomputeAll(false);
    const payload = JSON.stringify(state.data, null, 2);
    if ("showSaveFilePicker" in window) {
      try {
        if (forceSaveAs || !state.fileHandle) {
          state.fileHandle = await window.showSaveFilePicker({
            suggestedName: `${slugify(state.data.portfolio.name)}.json`,
            types: [{ description: "Portfolio JSON", accept: { "application/json": [".json"] } }]
          });
        }
        const writable = await state.fileHandle.createWritable();
        await writable.write(payload);
        await writable.close();
        markSaved();
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
        alert("Save-in-place failed. A download copy will be created instead.");
      }
    }
    downloadText(`${slugify(state.data.portfolio.name)}.json`, payload, "application/json");
    markSaved();
  }

  async function openPortfolio() {
    if ("showOpenFilePicker" in window) {
      try {
        const [handle] = await window.showOpenFilePicker({
          types: [{ description: "Portfolio JSON", accept: { "application/json": [".json"] } }]
        });
        const file = await handle.getFile();
        await loadPortfolioText(await file.text(), handle);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
        alert("Open-in-place failed. Use the file picker fallback.");
      }
    }
    appRoot.querySelector("#loadFile").click();
  }

  async function handleFileInput(event) {
    const file = event.target.files[0];
    if (!file) return;
    await loadPortfolioText(await file.text(), null);
  }

  async function loadPortfolioText(text, handle) {
    try {
      state.data = migratePortfolio(JSON.parse(text));
      state.fileHandle = handle;
      state.selectedUseCaseId = state.data.useCases[0]?.id || null;
      state.dirty = false;
      state.restoreCandidate = findRestoreCandidate();
      recomputeAll(false);
      render();
    } catch (err) {
      alert("This file could not be loaded as a Portfolio file.");
    }
  }

  function saveSnapshot() {
    try {
      const key = SNAPSHOT_PREFIX + state.data.portfolio.id;
      localStorage.setItem(key, JSON.stringify({ savedAt: now(), data: state.data }));
    } catch {
      return;
    }
  }

  function findRestoreCandidate() {
    try {
      let best = null;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith(SNAPSHOT_PREFIX)) continue;
        const snap = JSON.parse(localStorage.getItem(key));
        if (!snap || !snap.data) continue;
        const loadedUpdated = state.data?.portfolio?.updatedAt || "";
        if (snap.data.portfolio.id === state.data.portfolio.id && snap.data.portfolio.updatedAt > loadedUpdated) best = snap;
        if (!state.data.useCases.length && (!best || snap.savedAt > best.savedAt)) best = snap;
      }
      return best;
    } catch {
      return null;
    }
  }

  function restoreSnapshot() {
    if (!state.restoreCandidate) return;
    state.data = migratePortfolio(state.restoreCandidate.data);
    state.selectedUseCaseId = state.data.useCases[0]?.id || null;
    state.restoreCandidate = null;
    markDirty();
  }

  function clearDevice() {
    Object.keys(localStorage).filter(key => key.startsWith(SNAPSHOT_PREFIX)).forEach(key => localStorage.removeItem(key));
    state.restoreCandidate = null;
    alert("Recovery snapshots cleared from this browser profile.");
    render();
  }

  function generateMemo(uc) {
    uc.scoring.memoMarkdown = buildMemo(uc);
    audit("memo-generated", uc.id, "Deterministic memo generated.");
    markDirty();
  }

  function buildMemo(uc) {
    const failed = failedGates(uc);
    const verdict = failed.length ? `Stop: failed ${failed.map(key => config().gates[key].label).join(", ")}.` : uc.scoring.compositeScore >= 70 ? "Expand: strong harvestability." : uc.scoring.compositeScore >= 45 ? "Redesign: improve weak conditions before investment." : "Stop: value capture is not credible yet.";
    const gateRows = GATE_KEYS.map(key => {
      const gate = uc.scoring.gates[key];
      const status = gate.pass && String(gate.evidence || "").trim() ? "Pass" : "Fail";
      return `| ${config().gates[key].label} | ${status} | ${gate.evidence || ""} |`;
    }).join("\n");
    const conditionRows = CONDITION_KEYS.map(key => {
      const h = uc.scoring.harvestability[key];
      return `| ${prettyEnum(key)} | ${getEffectiveConditionScore(uc, key)} | ${h.rationale || ""} |`;
    }).join("\n");
    const why = [
      uc.scoring.harvestability.missionLinked.rationale,
      uc.scoring.harvestability.material.rationale,
      uc.scoring.harvestability.bankable.rationale
    ].filter(Boolean).join(" ");
    return `# Harvestability memo: ${uc.title || "Untitled use case"}

**Verdict:** ${verdict}

**Composite score:** ${uc.scoring.compositeScore}

## Gate table

| Gate | Status | Evidence |
| --- | --- | --- |
${gateRows}

## Harvestability Test

| Condition | Score | Rationale |
| --- | ---: | --- |
${conditionRows}

## Why value will or will not be captured

${why || "No rationale has been entered yet. The memo remains valid, but the case is not persuasive until evidence is added."}

## Recommended next step

${verdict}`;
  }

  function promoteUseCase(uc) {
    if (failedGates(uc).length) {
      alert("This use case is disqualified while any gate is failed or lacks required evidence.");
      return;
    }
    const previous = uc.status;
    uc.status = "portfolio";
    audit("status-transition", uc.id, `${previous} to portfolio`);
    markDirty();
  }

  function addCandidateMetric() {
    const uc = selectedUseCase();
    const select = appRoot.querySelector("[data-metric-choice]");
    if (!select || select.value === "") return;
    const metric = clone(config().metricTaxonomy[Number(select.value)]);
    uc.scoring.harvestability.measurable.candidateMetrics.push(metric);
    audit("score-change", uc.id, `Candidate metric added: ${metric.name}`);
    recomputeUseCase(uc, false);
    markDirty();
  }

  function renderCockpit() {
    const filtered = filteredUseCases();
    const banner = shouldShowPathology(filtered) ? `<div class="pathology-banner" role="alert"><strong>Portfolio pathology:</strong> ${escapeHtml(config().pathology.text)}</div>` : "";
    return `
      ${banner}
      <section class="cockpit-grid" aria-label="Portfolio cockpit">
        <div class="filters edit-only">
          ${filterSelect("status", "Status", ["", ...ENUMS.statuses])}
          ${filterSelect("wave", "Wave", ["", ...ENUMS.waves.map(String)])}
          ${filterSelect("benefitTier", "Benefit tier", ["", ...ENUMS.benefitTiers])}
          ${inputFilter("sponsorUnit", "Sponsor unit")}
          ${inputFilter("benefitOwner", "Benefit owner")}
          <div class="inline right">
            <button data-action="toggleBriefing">${t.briefingMode}</button>
            <button class="secondary" data-action="exportSvg">${t.exportSvg}</button>
          </div>
        </div>
        <div class="quadrant-wrap">${buildQuadrantSvg(filtered)}</div>
        <aside class="drawer">${renderCockpitDrawer()}</aside>
        <div class="summary-strip">
          <div class="panel"><header><h2>Wave balance</h2></header><div class="panel-body">${renderWaveStrip(filtered)}</div></div>
          <div class="panel"><header><h2>Stage-gate lane</h2></header><div class="panel-body">${renderStageLane(filtered)}</div></div>
        </div>
        <div class="table-wrap panel" aria-label="Cockpit chart data table">
          <table>
            <thead><tr><th>Use case</th><th>Value</th><th>Feasibility</th><th>Benefit tier</th><th>Status flag</th><th>Wave</th></tr></thead>
            <tbody>${filtered.map(uc => `<tr><td>${escapeHtml(uc.title)}</td><td>${uc.portfolioAttrs.valueScore}</td><td>${uc.portfolioAttrs.feasibilityScore}</td><td>${escapeHtml(prettyEnum(uc.portfolioAttrs.benefitTier || ""))}</td><td>${escapeHtml(uc.portfolioAttrs.statusFlag || "")}</td><td>${uc.portfolioAttrs.wave}</td></tr>`).join("")}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  function filterSelect(key, label, options) {
    return `
      <div class="field">
        <label>${escapeHtml(label)}</label>
        <select data-filter="${key}">${options.map(option => `<option value="${escapeHtml(option)}" ${String(state.filters[key]) === String(option) ? "selected" : ""}>${escapeHtml(option ? prettyEnum(option) : t.all)}</option>`).join("")}</select>
      </div>
    `;
  }

  function inputFilter(key, label) {
    return `
      <div class="field">
        <label>${escapeHtml(label)}</label>
        <input type="text" data-filter="${key}" value="${escapeHtml(state.filters[key] || "")}">
      </div>
    `;
  }

  function filteredUseCases() {
    return state.data.useCases.filter(uc => {
      if (uc.status === "disqualified" && !state.filters.status) return false;
      if (state.filters.status && uc.status !== state.filters.status) return false;
      if (state.filters.wave && String(uc.portfolioAttrs.wave) !== String(state.filters.wave)) return false;
      if (state.filters.benefitTier && uc.portfolioAttrs.benefitTier !== state.filters.benefitTier) return false;
      if (state.filters.sponsorUnit && !uc.sponsorUnit.toLowerCase().includes(state.filters.sponsorUnit.toLowerCase())) return false;
      const owner = `${uc.portfolioAttrs.benefitOwner.name} ${uc.portfolioAttrs.benefitOwner.role}`.toLowerCase();
      if (state.filters.benefitOwner && !owner.includes(state.filters.benefitOwner.toLowerCase())) return false;
      return true;
    });
  }

  function buildQuadrantSvg(useCases) {
    const w = 900;
    const h = 540;
    const pad = 62;
    const x = score => pad + clamp(score, 0, 10) / 10 * (w - pad * 2);
    const y = score => h - pad - clamp(score, 0, 10) / 10 * (h - pad * 2);
    const colors = { assistive: "#dfeee8", material: "#f0d786", transformational: "#99c4bb", null: "#e8e4dc" };
    const ring = { green: "#2f6f54", amber: "#b8860b", red: "#9b3d32", null: "#777" };
    const seen = new Map();
    const bubbles = useCases.map((uc, i) => {
      const key = `${Math.round(uc.portfolioAttrs.valueScore * 2)}-${Math.round(uc.portfolioAttrs.feasibilityScore * 2)}`;
      const count = seen.get(key) || 0;
      seen.set(key, count + 1);
      const angle = count * 1.7;
      const jitter = count ? Math.min(22, 6 + count * 4) : 0;
      const cx = x(uc.portfolioAttrs.feasibilityScore) + Math.cos(angle) * jitter;
      const cy = y(uc.portfolioAttrs.valueScore) + Math.sin(angle) * jitter;
      const material = getEffectiveConditionScore(uc, "material");
      const r = 10 + material * 4;
      const fill = colors[uc.portfolioAttrs.benefitTier || "null"];
      const stroke = ring[uc.portfolioAttrs.statusFlag || "null"];
      return `
        <g role="button" tabindex="0" data-bubble="${uc.id}" aria-label="${escapeHtml(uc.title)} value ${uc.portfolioAttrs.valueScore} feasibility ${uc.portfolioAttrs.feasibilityScore}">
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="4"></circle>
          ${uc.portfolioAttrs.overrides.valueScore || uc.portfolioAttrs.overrides.feasibilityScore ? `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="12" font-weight="700">*</text>` : ""}
          <title>${escapeHtml(uc.title)} (${uc.portfolioAttrs.valueScore}, ${uc.portfolioAttrs.feasibilityScore})</title>
        </g>
      `;
    }).join("");
    const q = config().quadrantLabels;
    return `
      <svg id="quadrantSvg" class="quadrant-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Value feasibility quadrant">
        <rect x="0" y="0" width="${w}" height="${h}" fill="#ffffff"></rect>
        <line x1="${pad}" y1="${h / 2}" x2="${w - pad}" y2="${h / 2}" stroke="#d9d4c8"></line>
        <line x1="${w / 2}" y1="${pad}" x2="${w / 2}" y2="${h - pad}" stroke="#d9d4c8"></line>
        <line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" stroke="#22231f"></line>
        <line x1="${pad}" y1="${h - pad}" x2="${pad}" y2="${pad}" stroke="#22231f"></line>
        <text x="${w / 2}" y="${h - 18}" text-anchor="middle" font-size="16">Feasibility</text>
        <text x="20" y="${h / 2}" transform="rotate(-90 20 ${h / 2})" text-anchor="middle" font-size="16">Value</text>
        <text x="${pad + 15}" y="${pad + 20}" font-size="15" fill="#5e625b">${escapeHtml(q.topLeft)}</text>
        <text x="${w / 2 + 15}" y="${pad + 20}" font-size="15" fill="#5e625b">${escapeHtml(q.topRight)}</text>
        <text x="${pad + 15}" y="${h / 2 + 24}" font-size="15" fill="#5e625b">${escapeHtml(q.bottomLeft)}</text>
        <text x="${w / 2 + 15}" y="${h / 2 + 24}" font-size="15" fill="#5e625b">${escapeHtml(q.bottomRight)}</text>
        ${bubbles}
      </svg>
    `;
  }

  function renderCockpitDrawer() {
    const uc = state.data.useCases.find(item => item.id === state.selectedCockpitId) || filteredUseCases()[0];
    if (!uc) return `<header><h2>Detail</h2></header><div class="panel-body"><p>No portfolio use cases match this view.</p></div>`;
    return `
      <header><h2>${escapeHtml(uc.title)}</h2></header>
      <div class="panel-body rail-section">
        ${renderScoreSummary(uc)}
        <div class="grid-2">
          ${numberField("Value score", "portfolioAttrs.valueScore", uc.portfolioAttrs.valueScore, 0, 10, "0.1")}
          ${numberField("Feasibility score", "portfolioAttrs.feasibilityScore", uc.portfolioAttrs.feasibilityScore, 0, 10, "0.1")}
          ${selectField("Benefit tier", "portfolioAttrs.benefitTier", uc.portfolioAttrs.benefitTier || "", ["", ...ENUMS.benefitTiers])}
          ${selectField("Wave", "portfolioAttrs.wave", uc.portfolioAttrs.wave, ENUMS.waves.map(String))}
          ${selectField("Status flag", "portfolioAttrs.statusFlag", uc.portfolioAttrs.statusFlag || "", ["", ...ENUMS.statusFlags])}
          ${selectField("Stage gate", "portfolioAttrs.stageGate", uc.portfolioAttrs.stageGate, config().stageGateLabels.map((_, i) => String(i)))}
          ${numberField("Delivery complexity", "portfolioAttrs.deliveryComplexity", uc.portfolioAttrs.deliveryComplexity, 0, 10, "1")}
          ${inputField("Benefit owner name", "portfolioAttrs.benefitOwner.name", uc.portfolioAttrs.benefitOwner.name)}
        </div>
        ${inputField("Benefit owner role", "portfolioAttrs.benefitOwner.role", uc.portfolioAttrs.benefitOwner.role)}
        ${textareaField("Portfolio notes", "portfolioAttrs.notes", uc.portfolioAttrs.notes)}
        <div class="inline">
          <button class="secondary" data-jump="scorer">${t.scorer}</button>
          <button class="secondary" data-jump="casebuilder">${t.caseBuilder}</button>
        </div>
        <p class="hint">An asterisk on a bubble indicates a manual value or feasibility override.</p>
      </div>
    `;
  }

  function renderWaveStrip(useCases) {
    const counts = { 1: 0, 2: 0, 3: 0 };
    useCases.forEach(uc => counts[uc.portfolioAttrs.wave] = (counts[uc.portfolioAttrs.wave] || 0) + 1);
    const total = Math.max(1, useCases.length);
    const colors = { 1: "#1f5c4d", 2: "#b8860b", 3: "#7d8f87" };
    return `
      <div class="wave-bar" aria-label="Wave balance">
        ${[1, 2, 3].map(wave => `<div class="wave-seg" style="width:${counts[wave] / total * 100}%; background:${colors[wave]}">${escapeHtml(config().waveLabels[wave])}: ${counts[wave]}</div>`).join("")}
      </div>
    `;
  }

  function renderStageLane(useCases) {
    const labels = config().stageGateLabels;
    return `<div class="stage-lane">${labels.map((label, i) => {
      const items = useCases.filter(uc => Number(uc.portfolioAttrs.stageGate) === i);
      const stalled = items.filter(uc => daysSince(uc.portfolioAttrs.lastStageChangeAt) > 90).length;
      return `<div class="stage-cell"><strong>${items.length}</strong><span>${escapeHtml(label)}</span>${stalled ? `<div class="stalled">${stalled} stalled</div>` : ""}</div>`;
    }).join("")}</div>`;
  }

  function daysSince(iso) {
    if (!iso) return 0;
    return (Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24);
  }

  function shouldShowPathology(useCases) {
    const bottomLeft = useCases.filter(uc => uc.portfolioAttrs.valueScore < 5 && uc.portfolioAttrs.feasibilityScore < 5).length;
    const highStalled = useCases.some(uc => uc.portfolioAttrs.valueScore >= 7 && uc.portfolioAttrs.feasibilityScore >= 7 && uc.portfolioAttrs.stageGate < 8 && daysSince(uc.portfolioAttrs.lastStageChangeAt) > 90);
    return bottomLeft > config().pathology.bottomLeftThreshold && highStalled;
  }

  function bindCockpit() {
    bindFields(appRoot.querySelector(".drawer") || appRoot);
    appRoot.querySelectorAll("[data-filter]").forEach(el => {
      el.addEventListener("change", () => {
        state.filters[el.dataset.filter] = el.value;
        render();
      });
      el.addEventListener("input", () => {
        state.filters[el.dataset.filter] = el.value;
      });
    });
    appRoot.querySelectorAll("[data-bubble]").forEach(el => {
      const pick = () => {
        state.selectedCockpitId = el.dataset.bubble;
        state.selectedUseCaseId = el.dataset.bubble;
        render();
      };
      el.addEventListener("click", pick);
      el.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") pick();
      });
    });
    appRoot.querySelectorAll("[data-jump]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.view = btn.dataset.jump;
        render();
      });
    });
  }

  function exportCockpitSvg() {
    const svg = appRoot.querySelector("#quadrantSvg");
    if (!svg) return;
    downloadText("portfolio-cockpit.svg", svg.outerHTML, "image/svg+xml");
  }

  function renderCaseBuilder() {
    const uc = selectedUseCase();
    const body = uc ? renderBusinessCase(uc) : `<section class="panel"><div class="panel-body"><p>${t.noUseCases}</p></div></section>`;
    return `<div class="layout">${renderCaseSidebar()}<div class="content-stack">${body}</div></div>`;
  }

  function renderBusinessCase(uc) {
    const completeness = caseCompleteness(uc);
    if (state.printMode) return renderCasePrintView(uc, completeness);
    return `
      <section class="panel">
        <header class="split">
          <h2>${t.caseBuilder}</h2>
          <span class="tag ${completeness.blockers.length ? "gold" : "green"}">${completeness.percent}% complete</span>
        </header>
        <div class="panel-body rail-section">
          <div class="case-progress" aria-label="Completeness ${completeness.percent} percent"><span style="width:${completeness.percent}%"></span></div>
          ${completeness.blockers.length ? `<div class="notice"><div><strong>Blocks export:</strong> ${completeness.blockers.map(escapeHtml).join(", ")}</div></div>` : ""}
          ${renderCaseBaseline(uc)}
          ${renderCaseBenefits(uc)}
          ${renderCaseCosts(uc)}
          ${renderCaseMeasurement(uc)}
          ${renderCaseDecision(uc)}
          ${renderCaseNarrative(uc)}
          <div class="inline right">
            <button class="secondary" data-action="printView">${t.printView}</button>
            <button class="secondary" data-action="exportCaseJson">${t.exportCaseJson}</button>
            <button data-action="exportCaseMd" ${completeness.blockers.length ? "disabled" : ""}>${t.exportCaseMd}</button>
            <button data-action="completeCase" ${completeness.blockers.length ? "disabled" : ""}>${t.completeCase}</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderCaseBaseline(uc) {
    const b = uc.businessCase.baseline;
    return `
      <section class="gate-card">
        <h3>Baseline</h3>
        ${textareaField("Process description", "businessCase.baseline.processDescription", b.processDescription)}
        <div class="grid-4">
          ${inputField("Volume metric", "businessCase.baseline.volumeMetric.name", b.volumeMetric.name)}
          ${numberField("Volume value", "businessCase.baseline.volumeMetric.value", b.volumeMetric.value, 0)}
          ${inputField("Volume unit", "businessCase.baseline.volumeMetric.unit", b.volumeMetric.unit)}
          ${inputField("Period", "businessCase.baseline.volumeMetric.period", b.volumeMetric.period)}
        </div>
        <div class="grid-2">
          ${numberField("Unit cost or effort", "businessCase.baseline.unitCostOrEffort.value", b.unitCostOrEffort.value, 0)}
          ${inputField("Unit", "businessCase.baseline.unitCostOrEffort.unit", b.unitCostOrEffort.unit)}
        </div>
        <div class="inline right"><button class="secondary" data-action="addServiceIndicator">${t.addServiceIndicator}</button></div>
        ${b.serviceIndicators.map((si, i) => `
          <div class="grid-3 metric-row">
            ${caseArrayInput("Service indicator", "businessCase.baseline.serviceIndicators", i, "name", si.name)}
            ${caseArrayInput("Current", "businessCase.baseline.serviceIndicators", i, "current", si.current)}
            ${caseArrayInput("Standard", "businessCase.baseline.serviceIndicators", i, "standard", si.standard)}
          </div>
        `).join("")}
      </section>
    `;
  }

  function renderCaseBenefits(uc) {
    const totals = benefitTotals(uc);
    return `
      <section class="gate-card">
        <div class="split"><h3>Benefits</h3><button class="secondary" data-action="addBenefit">${t.addBenefit}</button></div>
        <div class="grid-2">
          <div class="notice"><strong>${t.directConditional}:</strong> ${totals.bankable}</div>
          <div class="notice"><strong>${t.diffuseValue}:</strong> ${totals.diffuse}</div>
        </div>
        ${uc.businessCase.benefits.map((benefit, i) => renderBenefitRow(benefit, i)).join("") || `<p class="hint">No benefits entered yet.</p>`}
      </section>
    `;
  }

  function renderBenefitRow(benefit, i) {
    const ownerMissing = benefit.category === "expenditure-reduction" && !benefit.benefitOwner.trim();
    return `
      <div class="benefit-row">
        ${ownerMissing ? `<p class="tag red">${t.blocked}: expenditure-reduction benefits require a named benefit owner.</p>` : ""}
        <div class="grid-3">
          ${caseArraySelect("Category", "businessCase.benefits", i, "category", benefit.category, ENUMS.benefitCategories)}
          ${caseArrayInput("Description", "businessCase.benefits", i, "description", benefit.description)}
          ${caseArrayDatalist("Denomination", "businessCase.benefits", i, "denomination", benefit.denomination, config().bankableDenominations)}
          ${caseArrayNumber("Quantum value", "businessCase.benefits", i, "quantum.value", benefit.quantum.value)}
          ${caseArrayInput("Quantum unit", "businessCase.benefits", i, "quantum.unit", benefit.quantum.unit)}
          ${caseArraySelect("Confidence", "businessCase.benefits", i, "quantum.confidence", benefit.quantum.confidence, ["low", "medium", "high"])}
          ${caseArraySelect("Harvestability class", "businessCase.benefits", i, "harvestabilityClass", benefit.harvestabilityClass, ENUMS.harvestabilityClass)}
          ${caseArrayInput("Benefit owner", "businessCase.benefits", i, "benefitOwner", benefit.benefitOwner)}
          ${caseArrayInput("Realization horizon", "businessCase.benefits", i, "realizationHorizon", benefit.realizationHorizon)}
        </div>
        <div class="inline right"><button class="secondary" data-remove-array="businessCase.benefits:${i}">${t.remove}</button></div>
      </div>
    `;
  }

  function renderCaseCosts(uc) {
    const c = uc.businessCase.costs;
    return `
      <section class="gate-card">
        <h3>Costs</h3>
        <div class="grid-4">
          ${numberField("Build one-time", "businessCase.costs.buildOneTime", c.buildOneTime, 0)}
          ${numberField("Annual operate", "businessCase.costs.annualOperate", c.annualOperate, 0)}
          ${numberField("Annual license", "businessCase.costs.annualLicense", c.annualLicense, 0)}
          ${numberField("Change management", "businessCase.costs.changeManagement", c.changeManagement, 0)}
        </div>
        ${textareaField("Assumptions", "businessCase.costs.assumptions", c.assumptions)}
      </section>
    `;
  }

  function renderCaseMeasurement(uc) {
    const hasLeading = uc.businessCase.measurementPlan.some(m => m.leadLag === "leading" || m.leadLag === "mixed");
    return `
      <section class="gate-card">
        <div class="split"><h3>Measurement plan</h3><button class="secondary" data-action="addMetric">${t.addMetric}</button></div>
        ${!hasLeading && uc.businessCase.measurementPlan.length ? `<p class="tag gold">${t.warning}: add a leading indicator so the first review point can trigger action.</p>` : ""}
        <div class="table-wrap">
          <table>
            <thead><tr><th>Metric</th><th>Category</th><th>Lead/Lag</th><th>Baseline</th><th>Target</th><th>Owner</th><th>Linked benefit</th><th></th></tr></thead>
            <tbody>
              ${uc.businessCase.measurementPlan.map((m, i) => `
                <tr>
                  <td>${caseArrayDatalist("", "businessCase.measurementPlan", i, "metricName", m.metricName, config().metricTaxonomy.map(metric => metric.name))}</td>
                  <td>${caseArraySelect("", "businessCase.measurementPlan", i, "category", m.category, ENUMS.metricCategories)}</td>
                  <td>${caseArraySelect("", "businessCase.measurementPlan", i, "leadLag", m.leadLag, ENUMS.leadLag)}</td>
                  <td>${caseArrayInput("", "businessCase.measurementPlan", i, "baselineValue", m.baselineValue || "")}</td>
                  <td>${caseArrayInput("", "businessCase.measurementPlan", i, "target", m.target)}</td>
                  <td>${caseArrayInput("", "businessCase.measurementPlan", i, "owner", m.owner)}</td>
                  <td>${caseArrayBenefitLink(uc, i, m.linkedBenefitId)}</td>
                  <td><button class="secondary" data-remove-array="businessCase.measurementPlan:${i}">${t.remove}</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        <p class="hint">This is a plan, not a tracker. It records what will be measured, against what baseline, toward what target, and by whom.</p>
      </section>
    `;
  }

  function renderCaseDecision(uc) {
    const planNames = uc.businessCase.measurementPlan.map(m => m.metricName).filter(Boolean);
    const criteria = uc.businessCase.decisionRule;
    const mentionsMetric = planNames.some(name => [criteria.stopCriteria, criteria.redesignCriteria, criteria.expandCriteria].some(text => String(text || "").includes(name)));
    return `
      <section class="gate-card">
        <h3>Decision rule</h3>
        ${planNames.length && !mentionsMetric ? `<p class="tag gold">${t.warning}: no criterion references a planned metric.</p>` : ""}
        <div class="inline">${planNames.map(name => `<button class="secondary" data-insert-metric="${escapeHtml(name)}">${escapeHtml(name)}</button>`).join("")}</div>
        ${inputField("Review point", "businessCase.decisionRule.reviewPoint", criteria.reviewPoint)}
        ${textareaField("Stop criteria", "businessCase.decisionRule.stopCriteria", criteria.stopCriteria)}
        ${textareaField("Redesign criteria", "businessCase.decisionRule.redesignCriteria", criteria.redesignCriteria)}
        ${textareaField("Expand criteria", "businessCase.decisionRule.expandCriteria", criteria.expandCriteria)}
      </section>
    `;
  }

  function renderCaseNarrative(uc) {
    return `
      <section class="gate-card">
        <h3>Narrative</h3>
        ${textareaField("Narrative Markdown", "businessCase.narrativeMarkdown", uc.businessCase.narrativeMarkdown || "")}
        ${renderPracticeNarrativeAssist()}
      </section>
    `;
  }

  function renderPracticeNarrativeAssist() {
    /* @practice-start */
    if (!IS_PRACTICE) return "";
    return `<button class="secondary" data-action="llmNarrative">Draft narrative from structured entries</button>`;
    /* @practice-end */
    return "";
  }

  function caseArrayInput(label, path, index, key, value) {
    const id = `${path}-${index}-${key}`.replaceAll(".", "-");
    return `<div class="field">${label ? `<label for="${id}">${escapeHtml(label)}</label>` : ""}<input id="${id}" type="text" data-array="${path}:${index}:${key}" value="${escapeHtml(value || "")}"></div>`;
  }

  function caseArrayNumber(label, path, index, key, value) {
    const id = `${path}-${index}-${key}`.replaceAll(".", "-");
    return `<div class="field">${label ? `<label for="${id}">${escapeHtml(label)}</label>` : ""}<input id="${id}" type="number" min="0" data-array-number="${path}:${index}:${key}" value="${escapeHtml(value ?? 0)}"></div>`;
  }

  function caseArraySelect(label, path, index, key, value, options) {
    const id = `${path}-${index}-${key}`.replaceAll(".", "-");
    return `<div class="field">${label ? `<label for="${id}">${escapeHtml(label)}</label>` : ""}<select id="${id}" data-array="${path}:${index}:${key}">${options.map(option => `<option value="${escapeHtml(option)}" ${String(value ?? "") === String(option) ? "selected" : ""}>${escapeHtml(prettyEnum(option))}</option>`).join("")}</select></div>`;
  }

  function caseArrayDatalist(label, path, index, key, value, suggestions) {
    const id = `${path}-${index}-${key}`.replaceAll(".", "-");
    return `<div class="field">${label ? `<label for="${id}">${escapeHtml(label)}</label>` : ""}<input id="${id}" list="${id}-list" data-array="${path}:${index}:${key}" value="${escapeHtml(value || "")}"><datalist id="${id}-list">${suggestions.map(item => `<option value="${escapeHtml(item)}"></option>`).join("")}</datalist></div>`;
  }

  function caseArrayBenefitLink(uc, index, value) {
    const options = [`<option value="">${t.none}</option>`].concat(uc.businessCase.benefits.map(b => `<option value="${b.id}" ${value === b.id ? "selected" : ""}>${escapeHtml(b.description || b.id)}</option>`));
    return `<select data-array="businessCase.measurementPlan:${index}:linkedBenefitId">${options.join("")}</select>`;
  }

  function bindCaseBuilder() {
    bindFields();
    appRoot.querySelectorAll("[data-array]").forEach(el => {
      el.addEventListener("change", () => {
        const [path, index, key] = el.dataset.array.split(":");
        setArrayNested(path, Number(index), key, el.value);
      });
    });
    appRoot.querySelectorAll("[data-array-number]").forEach(el => {
      el.addEventListener("change", () => {
        const [path, index, key] = el.dataset.arrayNumber.split(":");
        setArrayNested(path, Number(index), key, Number(el.value));
      });
    });
    appRoot.querySelectorAll("[data-remove-array]").forEach(btn => btn.addEventListener("click", () => {
      const [path, index] = btn.dataset.removeArray.split(":");
      const uc = selectedUseCase();
      getAtPath(uc, path).splice(Number(index), 1);
      markDirty();
    }));
    appRoot.querySelectorAll("[data-insert-metric]").forEach(btn => {
      btn.addEventListener("click", () => {
        navigator.clipboard?.writeText(btn.dataset.insertMetric);
        alert(`Metric copied: ${btn.dataset.insertMetric}`);
      });
    });
  }

  function setArrayNested(path, index, key, value) {
    const uc = selectedUseCase();
    const item = getAtPath(uc, path)[index];
    setAtPath(item, key, value);
    markDirty();
  }

  function addBenefit(uc) {
    uc.businessCase.benefits.push({
      id: uuid(),
      category: "service-quality",
      description: "",
      denomination: "",
      quantum: { value: 0, unit: "", confidence: "medium" },
      harvestabilityClass: "conditional",
      benefitOwner: uc.portfolioAttrs.benefitOwner.name || "",
      realizationHorizon: ""
    });
    markDirty();
  }

  function addMeasurementMetric(uc) {
    const source = config().metricTaxonomy[0];
    uc.businessCase.measurementPlan.push({
      id: uuid(),
      metricName: source.name,
      category: source.category,
      leadLag: source.leadLag,
      baselineValue: null,
      target: "",
      owner: uc.portfolioAttrs.benefitOwner.name || "",
      linkedBenefitId: null
    });
    markDirty();
  }

  function addServiceIndicator(uc) {
    uc.businessCase.baseline.serviceIndicators.push({ name: "", current: "", standard: "" });
    markDirty();
  }

  function benefitTotals(uc) {
    return uc.businessCase.benefits.reduce((acc, b) => {
      const value = Number(b.quantum.value || 0);
      if (b.harvestabilityClass === "diffuse") acc.diffuse += value;
      else acc.bankable += value;
      return acc;
    }, { bankable: 0, diffuse: 0 });
  }

  function caseCompleteness(uc) {
    const blockers = [];
    const checks = [];
    const add = (ok, label, blocker = true) => {
      checks.push(Boolean(ok));
      if (!ok && blocker) blockers.push(label);
    };
    add(uc.businessCase.baseline.processDescription.trim(), "baseline");
    add(uc.businessCase.benefits.length > 0, "at least one benefit");
    add(uc.businessCase.benefits.every(b => b.denomination && !(b.category === "expenditure-reduction" && !b.benefitOwner.trim())), "benefit denomination and owners");
    add(uc.businessCase.measurementPlan.length > 0, "measurement plan");
    add(uc.businessCase.measurementPlan.every(m => m.metricName && m.target && m.owner), "measurement metric target and owner");
    add(uc.businessCase.measurementPlan.every(m => m.baselineValue !== null && String(m.baselineValue).trim() !== ""), "metric baselines", false);
    add(uc.businessCase.decisionRule.reviewPoint.trim(), "review point");
    add(uc.businessCase.decisionRule.stopCriteria.trim(), "stop criteria");
    add(uc.businessCase.decisionRule.redesignCriteria.trim(), "redesign criteria");
    add(uc.businessCase.decisionRule.expandCriteria.trim(), "expand criteria");
    return {
      percent: Math.round(checks.filter(Boolean).length / checks.length * 100),
      blockers
    };
  }

  function completeCase(uc) {
    const completeness = caseCompleteness(uc);
    if (completeness.blockers.length) return;
    uc.businessCase.completedAt = now();
    const previous = uc.status;
    uc.status = "case-built";
    audit("business-case-completion", uc.id, `Case completed. Status ${previous} to case-built.`);
    markDirty();
  }

  function exportCaseJson(uc) {
    downloadText(`case-${slugify(uc.title)}.json`, JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      exportedAt: now(),
      useCase: {
        id: uc.id,
        title: uc.title,
        sponsorUnit: uc.sponsorUnit,
        namedOwner: uc.namedOwner,
        status: uc.status,
        scoring: uc.scoring
      },
      businessCase: uc.businessCase
    }, null, 2), "application/json");
  }

  function exportCaseMarkdown(uc) {
    const completeness = caseCompleteness(uc);
    if (completeness.blockers.length) return;
    downloadText(`case-${slugify(uc.title)}.md`, buildCaseMarkdown(uc), "text/markdown");
  }

  function mdCell(value) {
    return String(value ?? "").replaceAll("|", "\\|").replaceAll("\n", "<br>");
  }

  function buildCaseMarkdown(uc) {
    const totals = benefitTotals(uc);
    const benefits = uc.businessCase.benefits.map(b => `| ${mdCell(b.category)} | ${mdCell(b.description)} | ${mdCell(b.denomination)} | ${mdCell(b.quantum.value)} ${mdCell(b.quantum.unit)} | ${mdCell(b.harvestabilityClass)} | ${mdCell(b.benefitOwner)} |`).join("\n");
    const metrics = uc.businessCase.measurementPlan.map(m => `| ${mdCell(m.metricName)} | ${mdCell(m.category)} | ${mdCell(m.leadLag)} | ${mdCell(m.baselineValue)} | ${mdCell(m.target)} | ${mdCell(m.owner)} |`).join("\n");
    const si = uc.businessCase.baseline.serviceIndicators.map(s => `| ${mdCell(s.name)} | ${mdCell(s.current)} | ${mdCell(s.standard)} |`).join("\n");
    return `---
portfolio: ${state.data.portfolio.name}
department: ${state.data.portfolio.department}
use_case_id: ${uc.id}
date: ${now().slice(0, 10)}
composite_score: ${uc.scoring.compositeScore}
schema_version: ${SCHEMA_VERSION}
---

# Benefits-Realization Case: ${uc.title}

## 1. Baseline

${uc.businessCase.baseline.processDescription || ""}

| Metric | Value | Unit | Period |
| --- | ---: | --- | --- |
| ${mdCell(uc.businessCase.baseline.volumeMetric.name)} | ${mdCell(uc.businessCase.baseline.volumeMetric.value)} | ${mdCell(uc.businessCase.baseline.volumeMetric.unit)} | ${mdCell(uc.businessCase.baseline.volumeMetric.period)} |

| Unit cost or effort | Unit |
| ---: | --- |
| ${mdCell(uc.businessCase.baseline.unitCostOrEffort.value)} | ${mdCell(uc.businessCase.baseline.unitCostOrEffort.unit)} |

| Service indicator | Current | Standard |
| --- | --- | --- |
${si || "|  |  |  |"}

## 2. Benefits

**Bankable value:** ${totals.bankable}

**Diffuse value:** ${totals.diffuse}

| Category | Description | Denomination | Quantum | Harvestability class | Benefit owner |
| --- | --- | --- | --- | --- | --- |
${benefits}

## 3. Costs

| Cost type | Amount |
| --- | ---: |
| Build one-time | ${uc.businessCase.costs.buildOneTime} |
| Annual operate | ${uc.businessCase.costs.annualOperate} |
| Annual license | ${uc.businessCase.costs.annualLicense} |
| Change management | ${uc.businessCase.costs.changeManagement} |

${uc.businessCase.costs.assumptions || ""}

## 4. Measurement Plan

| Metric | Category | Lead/Lag | Baseline | Target | Owner |
| --- | --- | --- | --- | --- | --- |
${metrics}

## 5. Decision Rule

**Review point:** ${uc.businessCase.decisionRule.reviewPoint}

**Stop:** ${uc.businessCase.decisionRule.stopCriteria}

**Redesign:** ${uc.businessCase.decisionRule.redesignCriteria}

**Expand:** ${uc.businessCase.decisionRule.expandCriteria}

## 6. Narrative

${uc.businessCase.narrativeMarkdown || ""}`;
  }

  function renderCasePrintView(uc, completeness) {
    const html = markdownToHtml(buildCaseMarkdown(uc));
    return `
      <section class="print-view">
        <div class="inline right edit-only"><button class="secondary" data-action="printView">Back to builder</button><button onclick="window.print()">Print</button></div>
        ${html}
        <footer><p class="hint">${escapeHtml(config().clientIdentity.licensingNotice || t.printFooter)}</p></footer>
      </section>
    `;
  }

  function markdownToHtml(md) {
    return md
      .split("\n")
      .filter(line => !line.startsWith("---") && !line.includes(": ") || line.startsWith("#") || line.startsWith("|") || line.startsWith("**") || line.trim() === "")
      .map(line => {
        if (line.startsWith("# ")) return `<h1>${escapeHtml(line.slice(2))}</h1>`;
        if (line.startsWith("## ")) return `<h2 class="print-break">${escapeHtml(line.slice(3))}</h2>`;
        if (line.startsWith("**")) return `<p>${escapeHtml(line)}</p>`;
        if (line.startsWith("|")) return `<pre>${escapeHtml(line)}</pre>`;
        if (!line.trim()) return "";
        return `<p>${escapeHtml(line)}</p>`;
      }).join("");
  }

  function renderSettings() {
    return `
      <section class="panel">
        <header><h2>${t.settings}</h2></header>
        <div class="panel-body rail-section">
          <div class="grid-2">
            ${portfolioField("Portfolio name", "portfolio.name", state.data.portfolio.name)}
            ${portfolioField("Department", "portfolio.department", state.data.portfolio.department)}
            ${configField("Product name", "productName", config().productName)}
            ${configField("Classification", "clientIdentity.classification", config().clientIdentity.classification)}
            ${configField("Client department name", "clientIdentity.departmentName", config().clientIdentity.departmentName)}
            ${configField("Licensing notice", "clientIdentity.licensingNotice", config().clientIdentity.licensingNotice)}
          </div>
          <div class="notice">${t.schemaNotice}</div>
          ${renderPracticeSettings()}
        </div>
      </section>
    `;
  }

  function renderPracticeSettings() {
    /* @practice-start */
    if (!IS_PRACTICE) return "";
    return `
      <section class="gate-card">
        <h3>Practice configuration</h3>
        <div class="grid-4">
          ${CONDITION_KEYS.map(key => configNumberField(`${prettyEnum(key)} weight`, `weights.${key}`, config().weights[key], 0, 100)).join("")}
        </div>
        <div class="grid-3">
          ${configField("LLM base URL", "llm.baseUrl", config().llm.baseUrl)}
          ${configField("LLM model", "llm.model", config().llm.model)}
          ${configNumberField("LLM temperature", "llm.temperature", config().llm.temperature, 0, 2, "0.1")}
        </div>
        <p class="hint">For Ollama from file URLs, set OLLAMA_ORIGINS="*" before starting the server if the browser reports a CORS failure.</p>
      </section>
    `;
    /* @practice-end */
    return "";
  }

  function portfolioField(label, path, value) {
    const id = path.replaceAll(".", "-");
    return `<div class="field"><label for="${id}">${escapeHtml(label)}</label><input id="${id}" type="text" data-portfolio-field="${escapeHtml(path)}" value="${escapeHtml(value || "")}"></div>`;
  }

  function configField(label, path, value) {
    const id = path.replaceAll(".", "-");
    return `<div class="field"><label for="${id}">${escapeHtml(label)}</label><input id="${id}" type="text" data-config-field="${escapeHtml(path)}" value="${escapeHtml(value || "")}"></div>`;
  }

  function configNumberField(label, path, value, min, max, step = "1") {
    const id = path.replaceAll(".", "-");
    return `<div class="field"><label for="${id}">${escapeHtml(label)}</label><input id="${id}" type="number" min="${min}" max="${max}" step="${step}" data-config-number="${escapeHtml(path)}" value="${escapeHtml(value ?? 0)}"></div>`;
  }

  function bindSettings() {
    appRoot.querySelectorAll("[data-portfolio-field]").forEach(el => {
      el.addEventListener("change", () => {
        setAtPath(state.data, el.dataset.portfolioField, el.value);
        audit("portfolio-edit", null, `${el.dataset.portfolioField} updated.`);
        markDirty();
      });
    });
    appRoot.querySelectorAll("[data-config-field]").forEach(el => {
      el.addEventListener("change", () => {
        setAtPath(config(), el.dataset.configField, el.value);
        audit("config-edit", null, `${el.dataset.configField} updated.`);
        markDirty();
      });
    });
    appRoot.querySelectorAll("[data-config-number]").forEach(el => {
      el.addEventListener("change", () => {
        setAtPath(config(), el.dataset.configNumber, Number(el.value));
        audit("config-edit", null, `${el.dataset.configNumber} updated.`);
        recomputeAll(false);
        markDirty();
      });
    });
  }

  function renderAudit() {
    return `
      <section class="panel">
        <header><h2>${t.audit}</h2></header>
        <div class="panel-body audit-log">
          ${state.data.auditLog.slice().reverse().map(row => `
            <div class="audit-row">
              <strong>${escapeHtml(row.action)}</strong> <span class="muted">${escapeHtml(formatDate(row.at))}</span>
              <div>${escapeHtml(row.detail || "")}</div>
              ${row.useCaseId ? `<div class="hint">Use case: ${escapeHtml(row.useCaseId)}</div>` : ""}
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  function buildPortfolioMarkdown() {
    return state.data.useCases.map(uc => uc.scoring.memoMarkdown || buildMemo(uc)).join("\n\n---\n\n");
  }

  /* @practice-start */
  async function llmCall(messages) {
    const cfg = config().llm;
    try {
      const response = await fetch(`${cfg.baseUrl.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: cfg.model,
          temperature: cfg.temperature,
          messages
        })
      });
      if (!response.ok) throw new Error(`Endpoint returned ${response.status}`);
      const json = await response.json();
      audit("llm-call", selectedUseCase()?.id || null, "Local LLM call completed.");
      return json.choices?.[0]?.message?.content || "";
    } catch (err) {
      alert(`Local LLM call failed. If using Ollama from a file URL, start it with OLLAMA_ORIGINS="*". Detail: ${err.message}`);
      audit("llm-call-failed", selectedUseCase()?.id || null, err.message);
      return "";
    }
  }

  async function llmIntakeAssist() {
    const raw = document.getElementById("assistRaw")?.value || "";
    if (!raw.trim()) return;
    const out = await llmCall([
      { role: "system", content: "Draft concise intake fields for the Pipeline Instrument. Preserve locked terms, avoid em dashes, and mark all content as draft." },
      { role: "user", content: raw }
    ]);
    const draft = document.getElementById("llmDraft");
    if (draft) draft.innerHTML = `<pre>${escapeHtml(out)}</pre><p class="hint">Copy only confirmed content into fields. LLM drafts are not saved automatically.</p>`;
  }

  async function llmMemoPolish() {
    const uc = selectedUseCase();
    if (!uc) return;
    const memo = uc.scoring.memoMarkdown || buildMemo(uc);
    const out = await llmCall([
      { role: "system", content: "Polish this memo while preserving every fact, score, verdict, and locked term. Use no em dashes." },
      { role: "user", content: memo }
    ]);
    const target = document.getElementById("memoDiff");
    if (target) target.innerHTML = `<div class="grid-2"><div><h3>Current</h3><pre>${escapeHtml(memo)}</pre></div><div><h3>Polished draft</h3><pre>${escapeHtml(out)}</pre><button data-accept-polished>Accept polished memo</button></div></div>`;
    target?.querySelector("[data-accept-polished]")?.addEventListener("click", () => {
      uc.scoring.memoMarkdown = out;
      audit("llm-acceptance", uc.id, "Polished memo accepted.");
      markDirty();
    });
  }

  async function llmNarrativeDraft() {
    const uc = selectedUseCase();
    if (!uc) return;
    const out = await llmCall([
      { role: "system", content: "Draft the Benefits-Realization Case narrative from structured data. Preserve locked terminology and use no em dashes." },
      { role: "user", content: JSON.stringify({ useCase: uc.title, scoring: uc.scoring, businessCase: uc.businessCase }, null, 2) }
    ]);
    if (!out) return;
    uc.businessCase.narrativeMarkdown = out;
    audit("llm-acceptance", uc.id, "Narrative draft accepted into the case builder.");
    markDirty();
  }
  /* @practice-end */

  window.addEventListener("beforeunload", event => {
    if (!state.dirty) return;
    event.preventDefault();
    event.returnValue = "";
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveSnapshot();
  });
  setInterval(saveSnapshot, 60000);

  state.restoreCandidate = findRestoreCandidate();
  render();
})();
