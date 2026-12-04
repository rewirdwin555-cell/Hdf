import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  calculateFattyAcidATP,
  CATEGORY_LABELS,
  FATTY_ACIDS,
  FattyAcidCategory,
  formatATP,
  POConvention,
} from './data/fattyAcids';
import { MolecularChainDiagram } from './components/MolecularChainDiagram';
import { BiochemicalLedger } from './components/BiochemicalLedger';
import { CustomFattyAcidCalculator } from './components/CustomFattyAcidCalculator';
import { ComparisonExplorer } from './components/ComparisonExplorer';

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<
    FattyAcidCategory | 'all'
  >('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>('palmitic');
  const [poConvention, setPoConvention] = useState<POConvention>('modern');
  const [includePeroxisomeForVLCFA, setIncludePeroxisomeForVLCFA] =
    useState<boolean>(true);

  const filteredFattyAcids = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FATTY_ACIDS.filter((fa) => {
      const matchesCat =
        selectedCategory === 'all' || fa.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        fa.arabicName.toLowerCase().includes(q) ||
        fa.englishName.toLowerCase().includes(q) ||
        fa.notation.toLowerCase().includes(q) ||
        (fa.omegaNotation && fa.omegaNotation.toLowerCase().includes(q)) ||
        fa.sources.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const selectedFattyAcid = useMemo(() => {
    return (
      FATTY_ACIDS.find((fa) => fa.id === selectedId) ?? FATTY_ACIDS[6] // Default Palmitic
    );
  }, [selectedId]);

  const selectedBreakdown = useMemo(() => {
    return calculateFattyAcidATP({
      carbons: selectedFattyAcid.carbons,
      doubleBonds: selectedFattyAcid.doubleBonds,
      poConvention,
      includePeroxisomalLoss:
        includePeroxisomeForVLCFA &&
        Boolean(selectedFattyAcid.usesPeroxisomePhysiologically),
    });
  }, [selectedFattyAcid, poConvention, includePeroxisomeForVLCFA]);

  const handleSelectFromComparison = (id: string) => {
    setSelectedId(id);
    const explorerEl = document.getElementById('explorer');
    if (explorerEl) {
      explorerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToCustom = () => {
    const el = document.getElementById('custom-calculator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#explorer"
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            ميزان الطاقة الحيوية
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#explorer"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              المستكشف التفاعلي
            </a>
            <a
              href="#custom-calculator"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              الحاسبة المخصصة
            </a>
            <a
              href="#comparison"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              المقارنة البيانية
            </a>
            <a
              href="#equations"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              الأسس والمعادلات
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={scrollToCustom}
              className="px-4 py-2 text-xs font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              بناء حمض مخصص
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-10">
        {/* Compact Hero & Global Workspace Calibration Bar */}
        <section id="explorer" className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="max-w-2xl">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight [text-wrap:balance]">
                إنتاج جزيئات ATP من أكسدة الأحماض الدهنية حسب النوع والبنية
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                استعرض صافي الطاقة الحيوية، عدد دورات أكسدة بيتا، وحدات Acetyl-CoA، ومكافئات NADH و FADH₂ لأكثر من 22 حمضاً دهنياً مشبعاً وغير مشبع وفردي السلسلة.
              </p>
            </div>

            {/* P/O Ratio Convention Switcher in Workspace Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-500">
                  معامل الفسفرة التأكسدية (P/O Ratio)
                </span>
                <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setPoConvention('modern')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      poConvention === 'modern'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    الحديث (2.5 / 1.5)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPoConvention('classic')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      poConvention === 'classic'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    الكلاسيكي (3.0 / 2.0)
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Category Filter Strip */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl">
            {(
              Object.keys(CATEGORY_LABELS) as Array<FattyAcidCategory | 'all'>
            ).map((catKey) => {
              const active = selectedCategory === catKey;
              return (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => setSelectedCategory(catKey)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-sky-700 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {CATEGORY_LABELS[catKey]}
                </button>
              );
            })}
          </div>

          {/* Main Asymmetric Split Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Right Sidebar (in RTL): Fatty Acid Library List */}
            <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-3.5 border-b border-slate-200 bg-slate-50/60 space-y-2.5">
                <div>
                  <label
                    htmlFor="fatty-acid-select"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    اختر نوع الحمض الدهني من القائمة:
                  </label>
                  <select
                    id="fatty-acid-select"
                    value={selectedFattyAcid.id}
                    onChange={(e) => setSelectedId(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 cursor-pointer"
                  >
                    {FATTY_ACIDS.map((fa) => (
                      <option key={fa.id} value={fa.id}>
                        {fa.arabicName} ({fa.notation}) — {fa.carbons} كربون
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="تصفية بالاسم أو الصيغة (مثل C16:0 أو أوميغا)..."
                    aria-label="البحث في الأحماض الدهنية"
                    className="w-full pr-9 pl-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                  />
                </div>
              </div>

              <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
                {filteredFattyAcids.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    لا توجد أحماض دهنية مطابقة لبحثك. جرّب مسح النص أو اختيار تصنيف آخر.
                  </div>
                ) : (
                  filteredFattyAcids.map((fa) => {
                    const faCalc = calculateFattyAcidATP({
                      carbons: fa.carbons,
                      doubleBonds: fa.doubleBonds,
                      poConvention,
                      includePeroxisomalLoss:
                        includePeroxisomeForVLCFA &&
                        Boolean(fa.usesPeroxisomePhysiologically),
                    });
                    const isSelected = fa.id === selectedFattyAcid.id;

                    return (
                      <button
                        key={fa.id}
                        type="button"
                        onClick={() => setSelectedId(fa.id)}
                        className={`w-full text-right p-3.5 transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-sky-50/90'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-sm font-semibold truncate ${
                                isSelected ? 'text-sky-900' : 'text-slate-900'
                              }`}
                            >
                              {fa.arabicName}
                            </span>
                          </div>
                          {/* Unboxed typographic metadata with · separators */}
                          <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-1.5">
                            <span className="font-mono-num font-medium text-slate-700" dir="ltr">
                              {fa.notation}
                            </span>
                            {fa.omegaNotation && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-num" dir="ltr">
                                  {fa.omegaNotation}
                                </span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span>{fa.categoryLabel}</span>
                          </div>
                        </div>

                        <div className="text-left shrink-0">
                          <div
                            className={`font-mono-num text-base font-bold ${
                              isSelected ? 'text-sky-700' : 'text-slate-900'
                            }`}
                            dir="ltr"
                          >
                            {formatATP(faCalc.netATP)}
                            <span className="text-[11px] font-normal text-slate-500 ml-1">
                              ATP
                            </span>
                          </div>
                          <div className="text-[11px] font-mono-num text-slate-400" dir="ltr">
                            {faCalc.betaCycles}β · {faCalc.acetylCoACount} AcCoA
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Left Main Viewport: Interactive Detail Stage */}
            <div className="lg:col-span-8 space-y-5">
              {/* Selected Fatty Acid Identity + Biochemical Context */}
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                      <span>{selectedFattyAcid.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num" dir="ltr">
                        {selectedFattyAcid.englishName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num" dir="ltr">
                        {selectedFattyAcid.systematicName}
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                      {selectedFattyAcid.arabicName}{' '}
                      <span
                        className="font-mono-num text-base sm:text-lg font-semibold text-sky-700 mr-1"
                        dir="ltr"
                      >
                        ({selectedFattyAcid.notation})
                      </span>
                    </h2>
                  </div>

                  {/* Peroxisomal toggle when applicable for VLCFA */}
                  {selectedFattyAcid.usesPeroxisomePhysiologically && (
                    <label className="inline-flex items-center gap-2.5 px-3 py-2 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-amber-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includePeroxisomeForVLCFA}
                        onChange={(e) =>
                          setIncludePeroxisomeForVLCFA(e.target.checked)
                        }
                        className="h-4 w-4 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                      />
                      <span>احتساب فقد البيروكسيسوم الحراري</span>
                    </label>
                  )}
                </div>

                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  {selectedFattyAcid.biochemicalNote}
                </p>
                <div className="mt-2.5 text-xs text-slate-500">
                  <strong className="font-medium text-slate-700">
                    المصادر الشائعة:
                  </strong>{' '}
                  {selectedFattyAcid.sources}
                </div>

                {/* 4-Column Precision KPI Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-100">
                  <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3.5">
                    <div className="text-xs text-sky-800">صافي إنتاج الطاقة</div>
                    <div
                      className="text-2xl sm:text-3xl font-bold font-mono-num text-sky-700 mt-1"
                      dir="ltr"
                    >
                      {formatATP(selectedBreakdown.netATP)}
                      <span className="text-xs font-medium text-sky-600 ml-1">
                        ATP
                      </span>
                    </div>
                    <div className="text-xs text-sky-800 mt-1 font-mono-num" dir="ltr">
                      قبل التنشيط: {formatATP(selectedBreakdown.grossATP)}
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                    <div className="text-xs text-slate-500">
                      دورات β و Acetyl-CoA
                    </div>
                    <div
                      className="text-lg sm:text-xl font-bold font-mono-num text-slate-900 mt-1"
                      dir="ltr"
                    >
                      {selectedBreakdown.betaCycles} β ·{' '}
                      {selectedBreakdown.acetylCoACount} AcCoA
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {selectedBreakdown.propionylCoACount > 0
                        ? '+ 1 Propionyl-CoA نهائي'
                        : 'انشطار كامل إلى أسيتيل CoA'}
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                    <div className="text-xs text-slate-500">
                      إجمالي NADH و FADH₂
                    </div>
                    <div
                      className="text-lg sm:text-xl font-bold font-mono-num text-slate-900 mt-1"
                      dir="ltr"
                    >
                      {formatATP(selectedBreakdown.totalNADH)} ·{' '}
                      {formatATP(selectedBreakdown.totalFADH2)}
                    </div>
                    <div className="text-xs text-slate-500 mt-1" dir="ltr">
                      NADH / FADH₂ (+ {selectedBreakdown.totalGTP} GTP)
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                    <div className="text-xs text-slate-500">الكفاءة الطاقية</div>
                    <div
                      className="text-lg sm:text-xl font-bold font-mono-num text-slate-900 mt-1"
                      dir="ltr"
                    >
                      {selectedBreakdown.atpPerCarbon.toFixed(2)}
                      <span className="text-xs font-normal text-slate-500 ml-1">
                        ATP/C
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1 font-mono-num" dir="ltr">
                      {selectedBreakdown.molesATPPer100g.toFixed(1)} mol/100g
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Molecular Chain Visualizer */}
              <MolecularChainDiagram
                carbons={selectedFattyAcid.carbons}
                doubleBonds={selectedFattyAcid.doubleBonds}
                breakdown={selectedBreakdown}
              />

              {/* Step-by-Step Mathematical Equations + Ledger */}
              <BiochemicalLedger breakdown={selectedBreakdown} />
            </div>
          </div>
        </section>

        {/* Section 2: Custom Fatty Acid Lab Builder */}
        <CustomFattyAcidCalculator poConvention={poConvention} />

        {/* Section 3: Visual Comparison Charts & Full Table */}
        <ComparisonExplorer
          poConvention={poConvention}
          includePeroxisomeForVLCFA={includePeroxisomeForVLCFA}
          selectedId={selectedFattyAcid.id}
          onSelectFattyAcid={handleSelectFromComparison}
        />

        {/* Section 4: Scientific Reference & Equations */}
        <section
          id="equations"
          className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
        >
          <div className="pb-4 border-b border-slate-200">
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900">
              الأسس البيوكيميائية ومعادلات الحساب
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              لماذا يختلف إنتاج الـ ATP من حمض دهني لآخر؟ القواعد الأربع الحاكمة لميزان الطاقة الخلوي:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
            <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-slate-900">
                01. المعادلة العامة للأحماض المشبعة زوجية السلسلة
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                لأي حمض دهني مشبع بعدد ذرات كربون زوجي (n): ينقسم إلى (n/2) وحدة أسيتيل CoA عبر (n/2 − 1) دورة أكسدة بيتا. كل دورة تعطي 4 ATP حديثاً، وكل أسيتيل CoA يعطي 10 ATP في دورة كريبس، مع طرح 2 ATP للتنشيط الأولي:
              </p>
              <div
                className="mt-3 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono-num text-slate-800"
                dir="ltr"
              >
                Net ATP (Modern) = 7n − 6 &nbsp;|&nbsp; Net ATP (Classic) = 8.5n − 7
              </div>
            </div>

            <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-slate-900">
                02. أثر الروابط المزدوجة (الدهون غير المشبعة)
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                الروابط المزدوجة الطبيعية (cis) تقلل صافي الطاقة لأنها تحتاج إنزيمات مساعدة: الرابطة ذات الموضع الفردي (مثل Δ9) تتجاوز نازعة الهيدروجين عبر Isomerase فتخصم 1 FADH₂ (−1.5 ATP)، والرابطة الزوجية (مثل Δ12) تستهلك 1 NADPH عبر Reductase (−2.5 ATP).
              </p>
              <div
                className="mt-3 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono-num text-slate-800"
                dir="ltr"
              >
                Δ-odd: −1 FADH₂ (−1.5 ATP) &nbsp;|&nbsp; Δ-even: −1 NADPH (−2.5 ATP)
              </div>
            </div>

            <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-slate-900">
                03. الأحماض فردية السلسلة (Odd-Chain)
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                تتوقف أكسدة بيتا عند آخر 3 ذرات كربون على هيئة Propionyl-CoA، والذي يُحوّل بإنزيم الكربوكسيلاز (بتكلفة 1 ATP) وفيتامين B12 إلى Succinyl-CoA ليدخل دورة كريبس ويعوض الأوكسالوأسيتات (+1 GTP + 1 FADH₂ + 1 NADH).
              </p>
              <div
                className="mt-3 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono-num text-slate-800"
                dir="ltr"
              >
                Propionyl-CoA → OAA: −1 + 1 + 1.5 + 2.5 = +4.0 ATP (Modern)
              </div>
            </div>

            <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-slate-900">
                04. السلاسل الطويلة جداً والبيروكسيسوم (VLCFA)
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                الأحماض الدهنية ذات 22 ذرة كربون فأكثر لا يعالجها ناقل الكارنيتين الميتوكوندري مباشرة، فتبدأ الأكسدة في البيروكسيسوم حتى تقصر إلى C8:0. في البيروكسيسوم لا يُنتج FADH₂ للطاقة بل تُنقل الإلكترونات للأكسجين (H₂O₂) وتتحرر كحرارة.
              </p>
              <div
                className="mt-3 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono-num text-slate-800"
                dir="ltr"
              >
                Peroxisome Loss = Peroxisomal Cycles × 1.5 ATP (Modern)
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            ميزان الطاقة الحيوية — مرجع تفاعلي لحسابات أكسدة الأحماض الدهنية وإنتاج ATP
          </span>
          <span className="font-mono-num" dir="ltr">
            Modern P/O: 2.5 / 1.5 · Classic P/O: 3.0 / 2.0
          </span>
        </div>
      </footer>
    </div>
  );
}
