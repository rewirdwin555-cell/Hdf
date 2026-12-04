import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  calculateFattyAcidATP,
  DoubleBond,
  formatATP,
  POConvention,
} from '../data/fattyAcids';
import { MolecularChainDiagram } from './MolecularChainDiagram';
import { BiochemicalLedger } from './BiochemicalLedger';

interface CustomFattyAcidCalculatorProps {
  poConvention: POConvention;
}

export const CustomFattyAcidCalculator: React.FC<CustomFattyAcidCalculatorProps> = ({
  poConvention,
}) => {
  const [carbons, setCarbons] = useState<number>(18);
  const [oddDoubleBonds, setOddDoubleBonds] = useState<number>(1);
  const [evenDoubleBonds, setEvenDoubleBonds] = useState<number>(1);
  const [usePeroxisome, setUsePeroxisome] = useState<boolean>(false);
  const [showCustomLedger, setShowCustomLedger] = useState<boolean>(true);

  // Max safe non-conjugated double bonds based on carbon chain length
  const maxPossibleDoubleBonds = Math.max(0, Math.floor((carbons - 4) / 3));

  const handleCarbonsChange = (nextCarbons: number) => {
    setCarbons(nextCarbons);
    const nextMax = Math.max(0, Math.floor((nextCarbons - 4) / 3));
    if (oddDoubleBonds + evenDoubleBonds > nextMax) {
      const clampedOdd = Math.min(oddDoubleBonds, nextMax);
      const clampedEven = Math.min(evenDoubleBonds, nextMax - clampedOdd);
      setOddDoubleBonds(clampedOdd);
      setEvenDoubleBonds(clampedEven);
    }
    if (nextCarbons < 22) {
      setUsePeroxisome(false);
    }
  };

  const handleOddChange = (nextOdd: number) => {
    const allowedEven = Math.max(0, maxPossibleDoubleBonds - nextOdd);
    setOddDoubleBonds(nextOdd);
    if (evenDoubleBonds > allowedEven) {
      setEvenDoubleBonds(allowedEven);
    }
  };

  const handleEvenChange = (nextEven: number) => {
    const allowedOdd = Math.max(0, maxPossibleDoubleBonds - nextEven);
    setEvenDoubleBonds(nextEven);
    if (oddDoubleBonds > allowedOdd) {
      setOddDoubleBonds(allowedOdd);
    }
  };

  // Generate representative non-overlapping Delta positions for visualization
  const syntheticDoubleBonds: DoubleBond[] = useMemo(() => {
    const bonds: DoubleBond[] = [];
    const usedPositions = new Set<number>();

    // Place odd positions starting from C5, C7, C9, C11...
    let oddCandidate = 5;
    for (let i = 0; i < oddDoubleBonds; i++) {
      while (
        oddCandidate < carbons - 1 &&
        (usedPositions.has(oddCandidate) ||
          usedPositions.has(oddCandidate - 1) ||
          usedPositions.has(oddCandidate + 1))
      ) {
        oddCandidate += 2;
      }
      if (oddCandidate < carbons) {
        bonds.push({ position: oddCandidate, config: 'cis' });
        usedPositions.add(oddCandidate);
        oddCandidate += 4;
      }
    }

    // Place even positions starting from C4, C6, C8, C10...
    let evenCandidate = 4;
    for (let i = 0; i < evenDoubleBonds; i++) {
      while (
        evenCandidate < carbons - 1 &&
        (usedPositions.has(evenCandidate) ||
          usedPositions.has(evenCandidate - 1) ||
          usedPositions.has(evenCandidate + 1))
      ) {
        evenCandidate += 2;
      }
      if (evenCandidate < carbons) {
        bonds.push({ position: evenCandidate, config: 'cis' });
        usedPositions.add(evenCandidate);
        evenCandidate += 4;
      }
    }

    return bonds.sort((a, b) => a.position - b.position);
  }, [carbons, oddDoubleBonds, evenDoubleBonds]);

  const breakdown = useMemo(
    () =>
      calculateFattyAcidATP({
        carbons,
        doubleBonds: syntheticDoubleBonds,
        poConvention,
        includePeroxisomalLoss: carbons >= 22 && usePeroxisome,
      }),
    [carbons, syntheticDoubleBonds, poConvention, usePeroxisome]
  );

  // Reference comparison against Palmitic Acid (C16:0)
  const palmitateBaseline = useMemo(
    () =>
      calculateFattyAcidATP({
        carbons: 16,
        doubleBonds: [],
        poConvention,
      }),
    [poConvention]
  );

  const deltaFromPalmitate = breakdown.netATP - palmitateBaseline.netATP;
  const totalDoubleBonds = oddDoubleBonds + evenDoubleBonds;

  const resetDefaults = () => {
    setCarbons(18);
    setOddDoubleBonds(1);
    setEvenDoubleBonds(1);
    setUsePeroxisome(false);
  };

  return (
    <section
      id="custom-calculator"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-slate-900">
            الحاسبة المخصصة لبناء حمض دهني
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            اضبط عدد ذرات الكربون ومواضع الروابط المزدوجة لحساب صافي الـ ATP لأي حمض دهني افتراضي أو حقيقي.
          </p>
        </div>

        <button
          type="button"
          onClick={resetDefaults}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>إعادة القيم الافتراضية</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-5 space-y-5 bg-slate-50/70 border border-slate-200 rounded-xl p-4 sm:p-5">
          {/* Carbon chain slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="custom-carbons"
                className="text-sm font-medium text-slate-800"
              >
                طول السلسلة الكربونية
              </label>
              <span className="font-mono-num text-sm font-semibold text-sky-700" dir="ltr">
                {carbons} C ({carbons % 2 === 0 ? 'زوجي' : 'فردي'})
              </span>
            </div>
            <input
              id="custom-carbons"
              type="range"
              min={4}
              max={26}
              step={1}
              value={carbons}
              onChange={(e) => handleCarbonsChange(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />
            <div className="flex justify-between text-[11px] font-mono-num text-slate-400 mt-1" dir="ltr">
              <span>C4</span>
              <span>C10</span>
              <span>C16</span>
              <span>C20</span>
              <span>C26</span>
            </div>
          </div>

          {/* Odd-position double bonds */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="custom-odd-bonds"
                className="text-sm font-medium text-slate-800"
              >
                روابط مزدوجة فردية الموضع (Δ فردي)
              </label>
              <span className="font-mono-num text-sm font-semibold text-amber-700">
                {oddDoubleBonds} رابطة
              </span>
            </div>
            <input
              id="custom-odd-bonds"
              type="range"
              min={0}
              max={Math.min(4, maxPossibleDoubleBonds)}
              step={1}
              value={oddDoubleBonds}
              onChange={(e) => handleOddChange(Number(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />
            <p className="text-xs text-slate-500 mt-1">
              كل رابطة فردية (مثل Δ9) تخصم <span className="font-mono-num font-medium" dir="ltr">1 FADH₂</span> عبر إنزيم Isomerase.
            </p>
          </div>

          {/* Even-position double bonds */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="custom-even-bonds"
                className="text-sm font-medium text-slate-800"
              >
                روابط مزدوجة زوجية الموضع (Δ زوجي)
              </label>
              <span className="font-mono-num text-sm font-semibold text-amber-700">
                {evenDoubleBonds} رابطة
              </span>
            </div>
            <input
              id="custom-even-bonds"
              type="range"
              min={0}
              max={Math.min(4, maxPossibleDoubleBonds)}
              step={1}
              value={evenDoubleBonds}
              onChange={(e) => handleEvenChange(Number(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />
            <p className="text-xs text-slate-500 mt-1">
              كل رابطة زوجية (مثل Δ12) تستهلك <span className="font-mono-num font-medium" dir="ltr">1 NADPH</span> عبر إنزيم Reductase.
            </p>
          </div>

          {/* Peroxisomal toggle when C >= 22 */}
          <div className="pt-3 border-t border-slate-200">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={usePeroxisome}
                disabled={carbons < 22}
                onChange={(e) => setUsePeroxisome(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500 disabled:opacity-40"
              />
              <span className={carbons < 22 ? 'opacity-50' : ''}>
                <span className="block text-sm font-medium text-slate-800">
                  احتساب الأكسدة الأولية في البيروكسيسوم (للسلاسل ≥ 22 كربون)
                </span>
                <span className="block text-xs text-slate-500 mt-0.5">
                  {carbons < 22
                    ? 'يُفعّل تلقائياً عند اختيار 22 ذرة كربون فأكثر.'
                    : 'يخصم إنتاج FADH₂ في الدورات الأولية التي تقصّر السلسلة حتى C8 داخل البيروكسيسوم.'}
                </span>
              </span>
            </label>
          </div>
        </div>

        {/* Live Output Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <div className="text-xs text-slate-500">الصيغة الرمزية</div>
              <div
                className="text-xl font-bold font-mono-num text-slate-900 mt-1"
                dir="ltr"
              >
                C{carbons}:{totalDoubleBonds}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {totalDoubleBonds === 0
                  ? 'مشبع'
                  : totalDoubleBonds === 1
                  ? 'أحادي عدم الإشباع'
                  : 'متعدد عدم الإشباع'}
              </div>
            </div>

            <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3.5">
              <div className="text-xs text-sky-800">صافي الـ ATP</div>
              <div
                className="text-2xl font-bold font-mono-num text-sky-700 mt-1"
                dir="ltr"
              >
                {formatATP(breakdown.netATP)}
              </div>
              <div className="text-xs text-sky-700 mt-0.5 font-mono-num" dir="ltr">
                {deltaFromPalmitate >= 0 ? '+' : ''}
                {formatATP(deltaFromPalmitate)} vs C16:0
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <div className="text-xs text-slate-500">لكل ذرة كربون</div>
              <div
                className="text-xl font-bold font-mono-num text-slate-900 mt-1"
                dir="ltr"
              >
                {breakdown.atpPerCarbon.toFixed(2)}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">ATP / ذرة C</div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <div className="text-xs text-slate-500">الناتج الجزيئي</div>
              <div
                className="text-xl font-bold font-mono-num text-slate-900 mt-1"
                dir="ltr"
              >
                {breakdown.acetylCoACount} AcCoA
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {breakdown.betaCycles} دورات β
                {breakdown.isOddChain ? ' + 1 Propionyl' : ''}
              </div>
            </div>
          </div>

          <MolecularChainDiagram
            carbons={carbons}
            doubleBonds={syntheticDoubleBonds}
            breakdown={breakdown}
          />
        </div>
      </div>

      {/* Expandable Step-by-Step Mathematical Breakdown for Custom Fatty Acid */}
      <div className="mt-6 pt-5 border-t border-slate-200">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="text-sm font-semibold text-slate-900">
            الخطوات الحسابية التفصيلية للحمض المخصص (C{carbons}:{totalDoubleBonds})
          </div>
          <button
            type="button"
            onClick={() => setShowCustomLedger(!showCustomLedger)}
            className="px-3 py-1.5 text-xs font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showCustomLedger ? 'إخفاء التفصيل الحسابي' : 'عرض التفصيل الحسابي'}
          </button>
        </div>
        {showCustomLedger && <BiochemicalLedger breakdown={breakdown} />}
      </div>
    </section>
  );
};
