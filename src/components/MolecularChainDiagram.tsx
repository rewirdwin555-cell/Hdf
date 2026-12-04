import React, { useState } from 'react';
import { ATPBreakdown, DoubleBond } from '../data/fattyAcids';

interface MolecularChainDiagramProps {
  carbons: number;
  doubleBonds: DoubleBond[];
  breakdown: ATPBreakdown;
}

export const MolecularChainDiagram: React.FC<MolecularChainDiagramProps> = ({
  carbons,
  doubleBonds,
  breakdown,
}) => {
  const [selectedBond, setSelectedBond] = useState<DoubleBond | null>(null);
  const [selectedCleavage, setSelectedCleavage] = useState<number | null>(null);

  // Map double bonds by starting carbon index (e.g., Delta-9 is bond between C9 and C10)
  const bondMap = new Map<number, DoubleBond>();
  for (const db of doubleBonds) {
    bondMap.set(db.position, db);
  }

  // SVG Layout geometry (drawn Left-to-Right chemically: C1 carboxyl on left -> Cn methyl on right)
  const leftPadding = 54;
  const rightPadding = 34;
  const stepX = carbons > 20 ? 34 : carbons > 14 ? 40 : 48;
  const svgWidth = Math.max(460, leftPadding + rightPadding + (carbons - 1) * stepX);
  const svgHeight = 148;
  const baseY = 74;
  const zigzagOffset = 14;

  const getPos = (index: number) => {
    const cNum = index + 1; // 1-indexed C1..Cn
    const x = leftPadding + index * stepX;
    const y = baseY + (index % 2 === 0 ? -zigzagOffset : zigzagOffset);
    return { cNum, x, y };
  };

  const points = Array.from({ length: carbons }, (_, i) => getPos(i));

  // Cleavage sites happen after C2, C4, C6... up to 2 * betaCycles
  const cleavageIndices: number[] = [];
  for (let cycle = 1; cycle <= breakdown.betaCycles; cycle++) {
    cleavageIndices.push(cycle * 2); // between C(2*cycle) and C(2*cycle + 1)
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            البنية الكربونية ومواقع الانشطار في أكسدة بيتا
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            اضغط على أي رابطة مزدوجة أو خط انشطار لمعاينة المسار الإنزيمي الدقيق
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-sky-600 inline-block" />
            <span>انشطار أسيتيل CoA (2 كربون)</span>
          </span>
          {doubleBonds.length > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-1 border-y border-amber-600 inline-block" />
              <span>رابطة مزدوجة (Δ)</span>
            </span>
          )}
          {breakdown.isOddChain && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-100 border border-emerald-600 inline-block" />
              <span>بروبيونيل CoA (3 كربون)</span>
            </span>
          )}
        </div>
      </div>

      {/* Horizontal scrollable scientific viewport */}
      <div className="overflow-x-auto pb-2" dir="ltr">
        <svg
          width={svgWidth}
          height={svgHeight}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="mx-auto block select-none"
          role="img"
          aria-label={`مخطط السلسلة الكربونية للحمض الدهني المكون من ${carbons} ذرة كربون`}
        >
          {/* Propionyl-CoA terminal highlight for odd chains */}
          {breakdown.isOddChain && carbons >= 3 && (
            <g>
              <rect
                x={points[carbons - 3].x - 14}
                y={26}
                width={points[carbons - 1].x - points[carbons - 3].x + 28}
                height={96}
                rx={8}
                className="fill-emerald-50/70 stroke-emerald-300"
                strokeDasharray="4 3"
              />
              <text
                x={(points[carbons - 3].x + points[carbons - 1].x) / 2}
                y={136}
                textAnchor="middle"
                className="fill-emerald-700 text-[10px] font-mono font-semibold"
              >
                Propionyl-CoA (3C)
              </text>
            </g>
          )}

          {/* Carboxyl Group at C1 */}
          <g>
            <text
              x={points[0].x - 24}
              y={points[0].y + 4}
              textAnchor="middle"
              className="fill-slate-700 text-[11px] font-mono font-semibold"
            >
              HOOC
            </text>
            <line
              x1={points[0].x - 8}
              y1={points[0].y}
              x2={points[0].x}
              y2={points[0].y}
              className="stroke-slate-400"
              strokeWidth={2}
            />
          </g>

          {/* Carbon-Carbon Bonds */}
          {points.slice(0, -1).map((pt, idx) => {
            const nextPt = points[idx + 1];
            const cStart = pt.cNum;
            const db = bondMap.get(cStart);
            const dx = nextPt.x - pt.x;
            const dy = nextPt.y - pt.y;
            const len = Math.hypot(dx, dy);
            const nx = (-dy / len) * 3.2;
            const ny = (dx / len) * 3.2;

            if (db) {
              const isSelected = selectedBond?.position === db.position;
              return (
                <g
                  key={`bond-${cStart}`}
                  className="cursor-pointer"
                  onClick={() => {
                    setSelectedBond(isSelected ? null : db);
                    setSelectedCleavage(null);
                  }}
                >
                  <line
                    x1={pt.x + nx}
                    y1={pt.y + ny}
                    x2={nextPt.x + nx}
                    y2={nextPt.y + ny}
                    className={isSelected ? 'stroke-amber-700' : 'stroke-amber-500'}
                    strokeWidth={isSelected ? 3 : 2.5}
                  />
                  <line
                    x1={pt.x - nx}
                    y1={pt.y - ny}
                    x2={nextPt.x - nx}
                    y2={nextPt.y - ny}
                    className={isSelected ? 'stroke-amber-700' : 'stroke-amber-500'}
                    strokeWidth={isSelected ? 3 : 2.5}
                  />
                  {/* Invisible wider hit area for touch/click */}
                  <line
                    x1={pt.x}
                    y1={pt.y}
                    x2={nextPt.x}
                    y2={nextPt.y}
                    stroke="transparent"
                    strokeWidth={18}
                  />
                  <text
                    x={(pt.x + nextPt.x) / 2}
                    y={Math.min(pt.y, nextPt.y) - 12}
                    textAnchor="middle"
                    className="fill-amber-700 text-[10px] font-mono font-bold"
                  >
                    Δ{db.position}
                  </text>
                </g>
              );
            }

            return (
              <line
                key={`bond-${cStart}`}
                x1={pt.x}
                y1={pt.y}
                x2={nextPt.x}
                y2={nextPt.y}
                className="stroke-slate-400"
                strokeWidth={2.2}
              />
            );
          })}

          {/* Beta-oxidation cleavage dashed dividers */}
          {cleavageIndices.map((afterCarbon, cycleIdx) => {
            const p1 = points[afterCarbon - 1];
            const p2 = points[afterCarbon];
            if (!p1 || !p2) return null;
            const midX = (p1.x + p2.x) / 2;
            const isPeroxisomal = cycleIdx < breakdown.peroxisomalCycles;
            const isSelected = selectedCleavage === cycleIdx + 1;

            return (
              <g
                key={`cleave-${afterCarbon}`}
                className="cursor-pointer"
                onClick={() => {
                  setSelectedCleavage(isSelected ? null : cycleIdx + 1);
                  setSelectedBond(null);
                }}
              >
                <line
                  x1={midX}
                  y1={24}
                  x2={midX}
                  y2={120}
                  className={
                    isPeroxisomal
                      ? 'stroke-amber-600'
                      : isSelected
                      ? 'stroke-sky-700'
                      : 'stroke-sky-500'
                  }
                  strokeWidth={isSelected ? 2.2 : 1.3}
                  strokeDasharray="3 3"
                />
                <rect
                  x={midX - 10}
                  y={24}
                  width={20}
                  height={96}
                  fill="transparent"
                />
                <text
                  x={midX}
                  y={18}
                  textAnchor="middle"
                  className={`text-[9px] font-mono font-semibold ${
                    isPeroxisomal ? 'fill-amber-700' : 'fill-sky-700'
                  }`}
                >
                  #{cycleIdx + 1}
                </text>
              </g>
            );
          })}

          {/* Carbon Nodes */}
          {points.map((pt) => {
            const isCarboxyl = pt.cNum === 1;
            const hasOddBond = bondMap.has(pt.cNum);
            return (
              <g key={`c-${pt.cNum}`}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isCarboxyl ? 5.5 : 4}
                  className={
                    isCarboxyl
                      ? 'fill-slate-900'
                      : hasOddBond
                      ? 'fill-amber-500 stroke-white'
                      : 'fill-white stroke-slate-600'
                  }
                  strokeWidth={1.5}
                />
                <text
                  x={pt.x}
                  y={pt.cNum % 2 === 1 ? pt.y - 11 : pt.y + 18}
                  textAnchor="middle"
                  className="fill-slate-500 text-[9px] font-mono"
                >
                  {pt.cNum}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive contextual readout */}
      <div className="mt-2 pt-3 border-t border-slate-100 text-xs text-slate-600 min-h-[2.25rem] flex items-center justify-between gap-4">
        {selectedBond ? (
          <div className="flex items-center gap-2 text-amber-900 bg-amber-50/70 border border-amber-200 rounded-lg px-3 py-1.5 w-full">
            <span className="font-mono font-semibold" dir="ltr">
              Δ{selectedBond.position} ({selectedBond.config})
            </span>
            <span>—</span>
            <span>
              {selectedBond.position % 2 !== 0
                ? 'رابطة في موقع فردي: يتدخل إنزيم Enoyl-CoA Isomerase لتعديلها، مما يتجاوز خطوة إنتاج FADH₂ في تلك الدورة (خصم 1 FADH₂).'
                : 'رابطة في موقع زوجي: يتدخل إنزيم 2,4-Dienoyl-CoA Reductase ويستهلك 1 NADPH (يعادل تكلفة 1 NADH) قبل عمل Isomerase.'}
            </span>
          </div>
        ) : selectedCleavage !== null ? (
          <div className="flex items-center gap-2 text-sky-900 bg-sky-50/70 border border-sky-200 rounded-lg px-3 py-1.5 w-full">
            <span className="font-semibold">
              دورة الأكسدة رقم {selectedCleavage}:
            </span>
            <span>
              {selectedCleavage <= breakdown.peroxisomalCycles
                ? 'تحدث في البيروكسيسوم (تنتج NADH و Acetyl-CoA، لكن إلكترونات FAD تنتقل للأكسجين وتُفقد كحرارة بدل إنتاج ATP).'
                : `تفصل جزيء Acetyl-CoA مكوناً من ذرتي كربون (C${
                    selectedCleavage * 2 - 1
                  }–C${selectedCleavage * 2}) وتنتج 1 NADH و 1 FADH₂ في الميتوكوندريا.`}
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between w-full gap-2 text-slate-500">
            <span>
              طول السلسلة:{' '}
              <strong className="font-mono-num text-slate-800">{carbons}</strong>{' '}
              كربون ·{' '}
              <strong className="font-mono-num text-slate-800">
                {breakdown.betaCycles}
              </strong>{' '}
              دورات أكسدة بيتا ·{' '}
              <strong className="font-mono-num text-slate-800">
                {breakdown.acetylCoACount}
              </strong>{' '}
              وحدة Acetyl-CoA
              {breakdown.propionylCoACount > 0 && (
                <>
                  {' '}
                  ·{' '}
                  <strong className="font-mono-num text-emerald-700">1</strong>{' '}
                  Propionyl-CoA
                </>
              )}
            </span>
            <span>
              {breakdown.requiresCarnitine
                ? 'النقل: عبر ناقل الكارنيتين (CPT-I/II)'
                : 'النقل: دخول مباشر للميتوكوندريا دون كارنيتين'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
