import { useState, useEffect, useRef } from "react";
import { recipes } from "./data/recipes";

// ── Typewriter hook ──────────────────────────────────────────────────────────
function useTypewriter(text, active, speed = 18) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    setDisplayed("");
    setDone(false);
    if (!active || !text) return;
    let i = 0;
    ref.current = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) { clearInterval(ref.current); setDone(true); }
    }, speed);
    return () => clearInterval(ref.current);
  }, [text, active, speed]);

  return { displayed, done };
}

// ── Macro bar ────────────────────────────────────────────────────────────────
function MacroBar({ label, value, max, color, unit = "g" }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-slate-300">{label}</span>
        <span className="font-semibold text-white">{Number.isInteger(value) ? value : value.toFixed(1)}{unit}</span>
      </div>
      <div className="h-2 rounded-full bg-white/10">
        <div className="h-2 rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

// ── Micro row ────────────────────────────────────────────────────────────────
function MicroRow({ name, value, unit, pct, source, multiplier }) {
  const adjusted = value * multiplier;
  const adjustedPct = pct * multiplier;
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
      <div>
        <span className="text-sm text-white">{name}</span>
        <span className="text-xs text-slate-400 ml-2">{source}</span>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className="text-sm text-slate-300">
          {adjusted < 1 ? adjusted.toFixed(2) : adjusted.toFixed(1)}{unit}
        </span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${adjustedPct >= 15 ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>
          {Math.round(adjustedPct)}%
        </span>
      </div>
    </div>
  );
}

// ── Collapsible section ──────────────────────────────────────────────────────
function CollapsibleSection({ title, defaultOpen = false, children, badge }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="mb-4">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-2 group"
      >
        <div className="flex items-center gap-2">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest group-hover:text-slate-300 transition-colors">
            {title}
          </h4>
          {badge && <span className="text-xs px-2 py-0.5 rounded-full bg-[#1a2f4a] text-slate-400">{badge}</span>}
        </div>
        <span className={`text-slate-500 text-sm transition-transform duration-200 ${open ? "rotate-180" : ""}`}>▼</span>
      </button>
      {open && <div className="mt-1">{children}</div>}
    </div>
  );
}

// ── Equipment modal ──────────────────────────────────────────────────────────
function EquipmentModal({ recipe, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative bg-[#0d1b2e] border border-[#1e3a5f] rounded-2xl p-6 max-w-md w-full shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-white">Equipment</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-xl leading-none">×</button>
        </div>
        <div className="space-y-3">
          {recipe.equipment.map((eq, i) => (
            <div key={i} className="flex gap-3">
              <div className="mt-1 w-2 h-2 rounded-full bg-[#4a90d9] shrink-0" />
              <div>
                <div className="text-sm font-semibold text-white">{eq.item}</div>
                <div className="text-xs text-slate-400">{eq.note}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Recipe card ──────────────────────────────────────────────────────────────
const BAR_BATCHES = [6, 12, 24, 48];

function RecipeCard({ recipe }) {
  const [expanded, setExpanded] = useState(false);
  const [showMethod, setShowMethod] = useState(false);
  const [showEquipment, setShowEquipment] = useState(false);
  const [multiplier, setMultiplier] = useState(1);

  // Bars: macros/micros always per bar (static). Slider only scales ingredients.
  const isBars = recipe.id === "protein-bars";
  const barCount = isBars ? BAR_BATCHES[multiplier - 1] : null;
  const ingredientMultiplier = isBars ? barCount / 12 : multiplier;
  const macroMultiplier = isBars ? 1 : multiplier;

  const ingredientText = recipe.ingredients
    .map(i => `${i.unit ? `${(i.amount * ingredientMultiplier % 1 === 0 ? i.amount * ingredientMultiplier : (i.amount * ingredientMultiplier).toFixed(1))}${i.unit} ` : `${Math.round(i.amount * ingredientMultiplier)} `}${i.name}`)
    .join("\n");

  const methodText = recipe.method
    .map(m => `Step ${m.step}: ${m.title}\n${m.detail}`)
    .join("\n\n");

  const { displayed: ingDisplayed, done: ingDone } = useTypewriter(ingredientText, expanded && !showMethod);
  const { displayed: methDisplayed } = useTypewriter(methodText, showMethod, 12);

  const m = recipe.macros;
  const maxMacro = Math.max(m.protein * macroMultiplier, m.carbs * macroMultiplier, m.fat * macroMultiplier, m.calories * macroMultiplier / 10);

  return (
    <>
      {showEquipment && <EquipmentModal recipe={recipe} onClose={() => setShowEquipment(false)} />}

      <div className={`rounded-2xl border transition-all duration-300 overflow-hidden
        ${expanded ? "border-[#4a90d9] bg-[#0a1628]" : "border-[#1e3a5f] bg-[#0d1b2e] hover:border-[#2e5a8f]"}`}>

        {/* Card header */}
        <button className="w-full text-left p-5 flex items-start gap-4" onClick={() => { setExpanded(e => !e); setShowMethod(false); }}>
          <div className="shrink-0 w-20 h-20 rounded-xl bg-[#1a2f4a] border border-[#1e3a5f] flex flex-col items-center justify-center text-3xl">
            {recipe.emoji}
            <span className="text-[9px] text-slate-500 mt-1 text-center leading-tight px-1">photo coming</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide
                ${recipe.tab === "hot" ? "bg-orange-500/20 text-orange-300" :
                  recipe.tab === "cold" ? "bg-sky-500/20 text-sky-300" :
                  "bg-purple-500/20 text-purple-300"}`}>
                {recipe.tab}
              </span>
              <span className="text-xs text-slate-400">{recipe.baseServings > 1 ? `${recipe.baseServings} ${recipe.servingLabel}` : `per ${recipe.servingLabel}`}</span>
            </div>
            <h3 className="font-bold text-white text-base leading-tight mb-1">{recipe.name}</h3>
            <p className="text-sm text-[#4a90d9] italic">{recipe.tagline}</p>
          </div>
          <div className="shrink-0 text-slate-400 text-xl">{expanded ? "−" : "+"}</div>
        </button>

        {/* Expanded content */}
        {expanded && (
          <div className="px-5 pb-6 border-t border-[#1e3a5f]">

            <p className="text-sm text-slate-300 mt-4 mb-5 leading-relaxed">{recipe.description}</p>

            {/* Serving selector */}
            <div className="mb-5 bg-[#0a1628] rounded-xl p-4 border border-[#1e3a5f]">
              {isBars ? (
                <>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-semibold text-white">Batch size</span>
                    <span className="text-xs text-slate-400">Macros always shown per bar</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {BAR_BATCHES.map((n, i) => (
                      <button
                        key={n}
                        onClick={() => setMultiplier(i + 1)}
                        className={`py-2 rounded-xl text-sm font-semibold transition-all
                          ${multiplier === i + 1 ? "bg-[#4a90d9] text-white" : "bg-[#1a2f4a] text-slate-300 hover:bg-[#1e3a5f]"}`}
                      >
                        {n} bars
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-semibold text-white">Servings</span>
                    <span className="text-sm font-bold text-[#4a90d9]">{multiplier}× serving</span>
                  </div>
                  <input
                    type="range" min="1" max="6" step="1"
                    value={multiplier}
                    onChange={e => setMultiplier(Number(e.target.value))}
                    className="w-full accent-[#4a90d9]"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-1">
                    {Array.from({ length: 6 }, (_, i) => <span key={i}>{i + 1}×</span>)}
                  </div>
                </>
              )}
            </div>

            {/* ── Macros — collapsible ── */}
            <CollapsibleSection title="Macros" defaultOpen={true}>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {[
                  { label: isBars ? "Calories / bar" : "Calories", val: Math.round(m.calories * macroMultiplier), unit: "kcal", bg: "bg-[#1a2f4a]" },
                  { label: isBars ? "Protein / bar" : "Protein", val: Math.round(m.protein * macroMultiplier), unit: "g", bg: "bg-emerald-900/30" },
                  { label: "Carbs", val: Math.round(m.carbs * macroMultiplier), unit: "g", bg: "bg-[#1a2f4a]" },
                  { label: "Fat", val: +(m.fat * macroMultiplier).toFixed(1), unit: "g", bg: "bg-[#1a2f4a]" },
                ].map(({ label, val, unit, bg }) => (
                  <div key={label} className={`${bg} rounded-xl p-3 text-center border border-white/5`}>
                    <div className="text-xl font-bold text-white">{val}<span className="text-xs font-normal ml-0.5 text-slate-400">{unit}</span></div>
                    <div className="text-xs text-slate-400 mt-0.5">{label}</div>
                  </div>
                ))}
              </div>
              <MacroBar label="Protein" value={m.protein * macroMultiplier} max={maxMacro} color="#10b981" />
              <MacroBar label="Carbohydrates" value={m.carbs * macroMultiplier} max={maxMacro} color="#4a90d9" />
              <MacroBar label="Fat" value={m.fat * macroMultiplier} max={maxMacro} color="#f59e0b" />
              <MacroBar label="Fibre" value={m.fibre * macroMultiplier} max={maxMacro} color="#8b5cf6" />
              <p className="text-xs text-slate-500 mt-2">Sugars: {+(m.sugar * macroMultiplier).toFixed(1)}g · Saturated: {+(m.saturated * macroMultiplier).toFixed(1)}g</p>
            </CollapsibleSection>

            {/* ── Micros — collapsible ── */}
            <CollapsibleSection title="Key Micronutrients" defaultOpen={false} badge="% of daily reference intake">
              <div className="bg-[#0a1628] rounded-xl border border-[#1e3a5f] px-4 py-2">
                {recipe.micros.map((micro, i) => (
                  <MicroRow key={i} {...micro} multiplier={macroMultiplier} />
                ))}
              </div>
              <div className="flex gap-4 mt-2 text-xs text-slate-500">
                <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-emerald-500/60" /> ≥15% RI</span>
                <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-amber-500/60" /> &lt;15% RI</span>
              </div>
            </CollapsibleSection>

            {/* Action buttons */}
            <div className="flex gap-2 flex-wrap mb-4 mt-2">
              <button
                onClick={() => setShowMethod(false)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all
                  ${!showMethod ? "bg-[#4a90d9] text-white" : "bg-[#1a2f4a] text-slate-300 hover:bg-[#1e3a5f]"}`}
              >
                Ingredients
              </button>
              <button
                onClick={() => setShowMethod(true)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all
                  ${showMethod ? "bg-[#4a90d9] text-white" : "bg-[#1a2f4a] text-slate-300 hover:bg-[#1e3a5f]"}`}
              >
                Method
              </button>
              <button
                onClick={() => setShowEquipment(true)}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#1a2f4a] text-slate-300 hover:bg-[#1e3a5f] transition-all"
              >
                Equipment
              </button>
            </div>

            {/* Typewriter output */}
            <div className="bg-[#050e1a] rounded-xl border border-[#1e3a5f] p-4 min-h-[120px]">
              {!showMethod ? (
                <div>
                  <h4 className="text-xs font-semibold text-[#4a90d9] uppercase tracking-widest mb-3">
                    Ingredients {isBars ? `(${barCount} bars)` : `(${multiplier}× serving)`}
                  </h4>
                  <pre className="text-sm text-slate-200 font-mono whitespace-pre-wrap leading-relaxed">
                    {ingDisplayed}{!ingDone && <span className="animate-pulse text-[#4a90d9]">▋</span>}
                  </pre>
                </div>
              ) : (
                <div>
                  <h4 className="text-xs font-semibold text-[#4a90d9] uppercase tracking-widest mb-3">Method</h4>
                  <pre className="text-sm text-slate-200 font-mono whitespace-pre-wrap leading-relaxed">
                    {methDisplayed}<span className="animate-pulse text-[#4a90d9]">▋</span>
                  </pre>
                </div>
              )}
            </div>

            {/* Customise — collapsible */}
            <CollapsibleSection title="Customise" defaultOpen={false}>
              <div className="bg-[#0a1628] rounded-xl border border-[#1e3a5f] p-4">
                <div className="space-y-2">
                  {recipe.swaps.map((swap, i) => (
                    <div key={i} className="flex gap-2 text-sm">
                      <span className="text-[#4a90d9] shrink-0">→</span>
                      <span className="text-slate-300">{swap}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CollapsibleSection>

          </div>
        )}
      </div>
    </>
  );
}

// ── Daily totals banner ──────────────────────────────────────────────────────
function DailyTotals() {
  const totals = recipes.reduce(
    (acc, r) => ({ cal: acc.cal + r.macros.calories, protein: acc.protein + r.macros.protein, carbs: acc.carbs + r.macros.carbs, fat: acc.fat + r.macros.fat }),
    { cal: 0, protein: 0, carbs: 0, fat: 0 }
  );
  return (
    <div className="rounded-2xl border border-[#1e3a5f] bg-gradient-to-r from-[#0d1b2e] to-[#0a1628] p-5 mb-8">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Daily totals — one of each</h3>
      <div className="grid grid-cols-4 gap-3 text-center">
        {[
          { label: "Calories", val: `~${totals.cal}`, unit: "kcal" },
          { label: "Protein", val: `~${totals.protein}g`, unit: "" },
          { label: "Carbs", val: `~${totals.carbs}g`, unit: "" },
          { label: "Fat", val: `~${totals.fat}g`, unit: "" },
        ].map(({ label, val, unit }) => (
          <div key={label}>
            <div className="text-xl font-bold text-[#4a90d9]">{val}<span className="text-xs text-slate-400 ml-0.5">{unit}</span></div>
            <div className="text-xs text-slate-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState("all");
  const tabs = ["all", "hot", "cold", "snacks"];
  const filtered = activeTab === "all" ? recipes : recipes.filter(r => r.tab === activeTab);

  return (
    <div className="min-h-screen bg-[#060f1c] text-white">

      <header className="relative overflow-hidden border-b border-[#1e3a5f]">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `linear-gradient(#4a90d9 1px, transparent 1px), linear-gradient(90deg, #4a90d9 1px, transparent 1px)`,
          backgroundSize: "48px 48px"
        }} />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-[#4a90d9]/10 rounded-full blur-3xl" />

        <div className="relative max-w-2xl mx-auto px-4 py-10 text-center">
          <div className="inline-block mb-3 px-3 py-1 rounded-full border border-[#4a90d9]/40 bg-[#4a90d9]/10 text-xs text-[#4a90d9] font-semibold tracking-widest uppercase">
            High Protein · Modular Recipes
          </div>
          <h1 className="font-black text-3xl sm:text-4xl leading-tight tracking-tight mb-2">
            <span className="text-white">Guy From The Lane's</span>
            <br />
            <span className="text-[#4a90d9]">Dessert Recipes</span>
          </h1>
          <p className="text-slate-400 text-sm mt-3 max-w-sm mx-auto">
            Modular &amp; Customisable!
          </p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex gap-2 mb-6 flex-wrap">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all
                ${activeTab === tab
                  ? "bg-[#4a90d9] text-white shadow-lg shadow-[#4a90d9]/20"
                  : "bg-[#0d1b2e] text-slate-300 border border-[#1e3a5f] hover:border-[#4a90d9]/50"}`}
            >
              {tab === "all" ? "All Recipes" : tab === "hot" ? "🔥 Hot" : tab === "cold" ? "❄️ Cold" : "🍫 Snacks"}
            </button>
          ))}
        </div>

        {activeTab === "all" && <DailyTotals />}

        <div className="space-y-4">
          {filtered.map(recipe => <RecipeCard key={recipe.id} recipe={recipe} />)}
        </div>

        <p className="text-center text-xs text-slate-600 mt-10 pb-4">
          Nutritional values are estimates. Adjust to your exact ingredients.
        </p>
      </main>
    </div>
  );
}
