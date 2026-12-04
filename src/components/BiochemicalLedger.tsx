import React from 'react';
import { ATPBreakdown, formatATP } from '../data/fattyAcids';

interface BiochemicalLedgerProps {
  breakdown: ATPBreakdown;
}

interface LedgerRow {
  stage: string;
  detail: string;
  molecules: string;
  atpEffect: number;
  type: 'cost' | 'yield' | 'neutral';
}

export const BiochemicalLedger: React.FC<BiochemicalLedgerProps> = ({
  breakdown,
}) => {
  const {
    carbons,
    isOddChain,
    nadhFactor,
    fadhFactor,
    gtpFactor,
    betaCycles,
    acetylCoACount,
    propionylCoACount,
    activationCostATP,
    betaOxidationFADH2Raw,
    betaOxidationNADH,
    isomeraseFADH2Loss,
    reductaseNADPHCost,
    peroxisomeFADH2Loss,
    tcaNADH,
    tcaFADH2,
    tcaGTP,
    propionylCarboxylaseCostATP,
    propionylGTP,
    propionylFADH2,
    propionylNADH,
    totalNADH,
    totalFADH2,
    totalGTP,
    netATP,
    grossATP,
    requiresCarnitine,
    peroxisomalCycles,
  } = breakdown;

  const betaNetFADH2 =
    betaOxidationFADH2Raw - isomeraseFADH2Loss - peroxisomeFADH2Loss;
  const betaNetNADH = betaOxidationNADH - reductaseNADPHCost;

  const betaYieldATP =
    betaOxidationNADH * nadhFactor + betaOxidationFADH2Raw * fadhFactor;
  const tcaYieldATP =
    tcaNADH * nadhFactor + tcaFADH2 * fadhFactor + tcaGTP * gtpFactor;

  const rows: LedgerRow[] = [
    {
      stage: '1. التنشيط السيتوبلازمي',
      detail: 'تحويل الحمض الدهني إلى Acyl-CoA (تحلل ATP إلى AMP + PPi)',
      molecules: '-2 روابط فوسفات عالية الطاقة',
      atpEffect: -activationCostATP,
      type: 'cost',
    },
    {
      stage: '2. العبور للميتوكوندريا',
      detail: requiresCarnitine
        ? 'يتطلب نظام ناقل الكارنيتين (CPT-I و CPT-II)'
        : 'سلسلة قصيرة/متوسطة تعبر الغشاء مباشرة دون كارنيتين',
      molecules: 'لا يستهلك ATP',
      atpEffect: 0,
      type: 'neutral',
    },
  ];

  if (betaCycles > 0) {
    rows.push({
      stage: '3. دورات أكسدة بيتا (β-Oxidation)',
      detail: `${betaCycles} دورة انشطار (توليد ${betaOxidationNADH} NADH و ${betaOxidationFADH2Raw} FADH₂ مبدئياً)`,
      molecules: `+${betaOxidationNADH} NADH · +${betaOxidationFADH2Raw} FADH₂`,
      atpEffect: betaYieldATP,
      type: 'yield',
    });
  }

  if (isomeraseFADH2Loss > 0) {
    rows.push({
      stage: '4أ. تعديل الروابط المزدوجة الفردية',
      detail: `إنزيم Enoyl-CoA Isomerase يتجاوز نازعة الهيدروجين (${isomeraseFADH2Loss} رابطة فردية)`,
      molecules: `-${isomeraseFADH2Loss} FADH₂`,
      atpEffect: -(isomeraseFADH2Loss * fadhFactor),
      type: 'cost',
    });
  }

  if (reductaseNADPHCost > 0) {
    rows.push({
      stage: '4ب. اختزال الروابط المزدوجة الزوجية',
      detail: `إنزيم 2,4-Dienoyl-CoA Reductase يستهلك NADPH (${reductaseNADPHCost} رابطة زوجية)`,
      molecules: `-${reductaseNADPHCost} NADPH (≈ NADH)`,
      atpEffect: -(reductaseNADPHCost * nadhFactor),
      type: 'cost',
    });
  }

  if (peroxisomeFADH2Loss > 0) {
    rows.push({
      stage: '4ج. الأكسدة الأولية في البيروكسيسوم',
      detail: `أول ${peroxisomalCycles} دورات تنقل إلكترونات FAD للأكسجين (H₂O₂) فتُفقد كحرارة`,
      molecules: `-${peroxisomeFADH2Loss} FADH₂`,
      atpEffect: -(peroxisomeFADH2Loss * fadhFactor),
      type: 'cost',
    });
  }

  if (acetylCoACount > 0) {
    rows.push({
      stage: '5. دورة كريبس (TCA) لأسيتيل CoA',
      detail: `أكسدة ${acetylCoACount} وحدة Acetyl-CoA (كل وحدة تعطي 3 NADH + 1 FADH₂ + 1 GTP)`,
      molecules: `+${tcaNADH} NADH · +${tcaFADH2} FADH₂ · +${tcaGTP} GTP`,
      atpEffect: tcaYieldATP,
      type: 'yield',
    });
  }

  if (propionylCoACount > 0) {
    const propionylNet =
      propionylGTP * gtpFactor +
      propionylFADH2 * fadhFactor +
      propionylNADH * nadhFactor -
      propionylCarboxylaseCostATP;
    rows.push({
      stage: '6. مسار Propionyl-CoA (للسلسلة الفردية)',
      detail:
        'تحويل Propionyl-CoA إلى Succinyl-CoA (-1 ATP) ثم استكمال المسار حتى الأوكسالوأسيتات',
      molecules: `-1 ATP · +1 GTP · +1 FADH₂ · +1 NADH`,
      atpEffect: propionylNet,
      type: propionylNet >= 0 ? 'yield' : 'cost',
    });
  }

  return (
    <div className="space-y-4">
      {/* Step-by-Step Mathematical Formula Walkthrough */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              تفصيل الخطوات الحسابية للوصول إلى صافي الـ ATP
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              المعادلات التطبيقية المباشرة لحساب الدورات، جزيئات Acetyl-CoA، والمكافئات المختزلة (NADH و FADH₂)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-4">
          {/* Step 1: Beta Oxidation Cycles */}
          <div className="bg-slate-50/70 border border-slate-200 rounded-lg p-3.5">
            <div className="text-xs font-semibold text-slate-800">
              الخطوة 1: عدد دورات أكسدة بيتا (β-Oxidation)
            </div>
            <div
              className="mt-2 text-xs font-mono-num text-slate-700 bg-white border border-slate-200 rounded-md px-3 py-2"
              dir="ltr"
            >
              {isOddChain
                ? `Cycles = (n - 3) / 2 = (${carbons} - 3) / 2 = ${betaCycles}`
                : `Cycles = (n / 2) - 1 = (${carbons} / 2) - 1 = ${betaCycles}`}
            </div>
            <div className="mt-2 text-xs text-slate-600 leading-relaxed">
              تنتج هذه الدورات:{' '}
              <span className="font-mono-num font-semibold text-slate-900" dir="ltr">
                {betaNetNADH} NADH
              </span>{' '}
              و{' '}
              <span className="font-mono-num font-semibold text-slate-900" dir="ltr">
                {betaNetFADH2} FADH₂
              </span>
              {(isomeraseFADH2Loss > 0 ||
                reductaseNADPHCost > 0 ||
                peroxisomeFADH2Loss > 0) && (
                <span className="text-amber-700">
                  {' '}
                  (بعد خصم{' '}
                  {isomeraseFADH2Loss + peroxisomeFADH2Loss > 0
                    ? `${isomeraseFADH2Loss + peroxisomeFADH2Loss} FADH₂`
                    : ''}
                  {isomeraseFADH2Loss + peroxisomeFADH2Loss > 0 &&
                  reductaseNADPHCost > 0
                    ? ' و '
                    : ''}
                  {reductaseNADPHCost > 0
                    ? `${reductaseNADPHCost} NADPH`
                    : ''}
                  )
                </span>
              )}
              .
            </div>
          </div>

          {/* Step 2: Acetyl-CoA & TCA */}
          <div className="bg-slate-50/70 border border-slate-200 rounded-lg p-3.5">
            <div className="text-xs font-semibold text-slate-800">
              الخطوة 2: جزيئات Acetyl-CoA ودورة كريبس (TCA)
            </div>
            <div
              className="mt-2 text-xs font-mono-num text-slate-700 bg-white border border-slate-200 rounded-md px-3 py-2"
              dir="ltr"
            >
              {isOddChain
                ? `Acetyl-CoA = (n - 3) / 2 = ${acetylCoACount} (+ 1 Propionyl-CoA)`
                : `Acetyl-CoA = n / 2 = ${carbons} / 2 = ${acetylCoACount}`}
            </div>
            <div className="mt-2 text-xs text-slate-600 leading-relaxed">
              من دورة كريبس:{' '}
              <span className="font-mono-num font-semibold text-slate-900" dir="ltr">
                {acetylCoACount} × (3 NADH + 1 FADH₂ + 1 GTP) = {tcaNADH} NADH +{' '}
                {tcaFADH2} FADH₂ + {tcaGTP} GTP
              </span>
              {propionylCoACount > 0 && (
                <span className="text-emerald-700">
                  {' '}
                  + (1 NADH + 1 FADH₂ + 1 GTP - 1 ATP من Propionyl-CoA)
                </span>
              )}
              .
            </div>
          </div>

          {/* Step 3: Total NADH & FADH2 */}
          <div className="bg-slate-50/70 border border-slate-200 rounded-lg p-3.5">
            <div className="text-xs font-semibold text-slate-800">
              الخطوة 3: إجمالي جزيئات NADH و FADH₂ و GTP
            </div>
            <div
              className="mt-2 text-xs font-mono-num text-slate-700 bg-white border border-slate-200 rounded-md px-3 py-2 space-y-1"
              dir="ltr"
            >
              <div>
                Total NADH = {betaOxidationNADH} + {tcaNADH}
                {propionylNADH > 0 ? ` + ${propionylNADH}` : ''}
                {reductaseNADPHCost > 0 ? ` - ${reductaseNADPHCost}` : ''} ={' '}
                <strong className="text-slate-900">{formatATP(totalNADH)}</strong>
              </div>
              <div>
                Total FADH₂ = {betaOxidationFADH2Raw} + {tcaFADH2}
                {propionylFADH2 > 0 ? ` + ${propionylFADH2}` : ''}
                {isomeraseFADH2Loss > 0 ? ` - ${isomeraseFADH2Loss}` : ''}
                {peroxisomeFADH2Loss > 0 ? ` - ${peroxisomeFADH2Loss}` : ''} ={' '}
                <strong className="text-slate-900">{formatATP(totalFADH2)}</strong>
              </div>
              <div>
                Total GTP = <strong className="text-slate-900">{totalGTP}</strong>
              </div>
            </div>
          </div>

          {/* Step 4: Final ATP Summation */}
          <div className="bg-sky-50/60 border border-sky-200 rounded-lg p-3.5">
            <div className="text-xs font-semibold text-sky-900">
              الخطوة 4: الحساب النهائي للـ ATP (بعد طرح التنشيط)
            </div>
            <div
              className="mt-2 text-xs font-mono-num text-sky-900 bg-white border border-sky-200 rounded-md px-3 py-2 space-y-1"
              dir="ltr"
            >
              <div>
                Gross = ({formatATP(totalNADH)} × {nadhFactor}) + (
                {formatATP(totalFADH2)} × {fadhFactor}) + ({totalGTP} × 1) ={' '}
                <strong>{formatATP(grossATP)} ATP</strong>
              </div>
              <div>
                Net ATP = {formatATP(grossATP)} - {activationCostATP} (Activation)
                {propionylCarboxylaseCostATP > 0
                  ? ` - ${propionylCarboxylaseCostATP} (Carboxylase)`
                  : ''}{' '}
                = <strong className="text-sky-700 text-sm">{formatATP(netATP)} ATP</strong>
              </div>
            </div>
            <div className="mt-2 text-xs text-sky-800">
              معاملات التحويل المستخدمة: <span className="font-mono-num" dir="ltr">NADH = {nadhFactor}</span> ·{' '}
              <span className="font-mono-num" dir="ltr">FADH₂ = {fadhFactor}</span> ·{' '}
              <span className="font-mono-num" dir="ltr">GTP = 1</span>.
            </div>
          </div>
        </div>
      </div>

      {/* Stage-by-Stage Biochemical Ledger Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50/60">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              الجدول التفصيلي للمسارات الحيوية
            </h3>
            <p className="text-xs text-slate-500">
              المعاملات المعتمدة:{' '}
              <span className="font-mono-num" dir="ltr">
                NADH = {nadhFactor} ATP · FADH₂ = {fadhFactor} ATP · GTP = 1 ATP
              </span>
            </p>
          </div>
          <div className="text-xs text-slate-600 font-mono-num" dir="ltr">
            Gross: {formatATP(grossATP)} ATP | Cost: -
            {formatATP(activationCostATP + propionylCarboxylaseCostATP)} ATP
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50/40">
                <th className="py-2.5 px-4">المرحلة الحيوية</th>
                <th className="py-2.5 px-4">المكافئات المختزلة</th>
                <th className="py-2.5 px-4 text-left">صافي الأثر (ATP)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rows.map((row) => (
                <tr
                  key={row.stage}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900">{row.stage}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {row.detail}
                    </div>
                  </td>
                  <td
                    className="py-3 px-4 text-xs font-mono-num text-slate-600 whitespace-nowrap"
                    dir="ltr"
                  >
                    {row.molecules}
                  </td>
                  <td className="py-3 px-4 text-left whitespace-nowrap">
                    <span
                      className={`font-mono-num font-semibold text-sm ${
                        row.type === 'yield'
                          ? 'text-emerald-700'
                          : row.type === 'cost'
                          ? 'text-rose-700'
                          : 'text-slate-500'
                      }`}
                      dir="ltr"
                    >
                      {row.atpEffect > 0
                        ? `+${formatATP(row.atpEffect)}`
                        : row.atpEffect < 0
                        ? formatATP(row.atpEffect)
                        : '0'}{' '}
                      ATP
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200">
                <td className="py-3.5 px-4 font-semibold text-slate-900">
                  صافي إنتاج الطاقة النهائي (Net Yield)
                </td>
                <td
                  className="py-3.5 px-4 text-xs font-mono-num text-slate-700 whitespace-nowrap"
                  dir="ltr"
                >
                  {formatATP(totalNADH)} NADH · {formatATP(totalFADH2)} FADH₂ ·{' '}
                  {totalGTP} GTP
                </td>
                <td className="py-3.5 px-4 text-left whitespace-nowrap">
                  <span
                    className="font-mono-num text-lg font-bold text-sky-700"
                    dir="ltr"
                  >
                    {formatATP(netATP)} ATP
                  </span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
