import React, { useMemo, useState } from 'react';
import { ArrowUpDown } from 'lucide-react';
import {
  calculateFattyAcidATP,
  FATTY_ACIDS,
  FattyAcid,
  formatATP,
  POConvention,
} from '../data/fattyAcids';

interface ComparisonExplorerProps {
  poConvention: POConvention;
  includePeroxisomeForVLCFA: boolean;
  selectedId: string;
  onSelectFattyAcid: (id: string) => void;
}

type MetricView = 'netATP' | 'atpPerCarbon' | 'molesATPPer100g';
type SortField = 'carbons' | 'doubleBonds' | 'netATP' | 'atpPerCarbon' | 'molesATPPer100g';

const REPRESENTATIVE_IDS = [
  'butyric',
  'caprylic',
  'lauric',
  'pentadecanoic',
  'palmitic',
  'palmitoleic',
  'stearic',
  'oleic',
  'linoleic',
  'ala',
  'arachidonic',
  'epa',
  'dha',
  'lignoceric',
];

export const ComparisonExplorer: React.FC<ComparisonExplorerProps> = ({
  poConvention,
  includePeroxisomeForVLCFA,
  selectedId,
  onSelectFattyAcid,
}) => {
  const [metricView, setMetricView] = useState<MetricView>('netATP');
  const [sortField, setSortField] = useState<SortField>('netATP');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const computedList = useMemo(() => {
    return FATTY_ACIDS.map((fa) => {
      const breakdown = calculateFattyAcidATP({
        carbons: fa.carbons,
        doubleBonds: fa.doubleBonds,
        poConvention,
        includePeroxisomalLoss:
          includePeroxisomeForVLCFA && Boolean(fa.usesPeroxisomePhysiologically),
      });
      return { fa, breakdown };
    });
  }, [poConvention, includePeroxisomeForVLCFA]);

  const chartItems = useMemo(() => {
    return computedList
      .filter((item) => REPRESENTATIVE_IDS.includes(item.fa.id))
      .sort((a, b) => b.breakdown[metricView] - a.breakdown[metricView]);
  }, [computedList, metricView]);

  const maxChartValue = useMemo(() => {
    return Math.max(...chartItems.map((i) => i.breakdown[metricView]), 1);
  }, [chartItems, metricView]);

  const sortedTableRows = useMemo(() => {
    const copy = [...computedList];
    copy.sort((a, b) => {
      let valA = 0;
      let valB = 0;
      if (sortField === 'carbons') {
        valA = a.fa.carbons;
        valB = b.fa.carbons;
      } else if (sortField === 'doubleBonds') {
        valA = a.fa.doubleBonds.length;
        valB = b.fa.doubleBonds.length;
      } else {
        valA = a.breakdown[sortField];
        valB = b.breakdown[sortField];
      }
      return sortAsc ? valA - valB : valB - valA;
    });
    return copy;
  }, [computedList, sortField, sortAsc]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const getMetricUnit = (m: MetricView) => {
    if (m === 'netATP') return 'ATP';
    if (m === 'atpPerCarbon') return 'ATP / C';
    return 'مول ATP / 100غ';
  };

  const getBarColorClass = (fa: FattyAcid, isSelected: boolean) => {
    if (isSelected) return 'bg-sky-700';
    if (fa.category === 'odd_chain') return 'bg-emerald-600';
    if (fa.doubleBonds.length > 0) return 'bg-amber-600';
    return 'bg-sky-600';
  };

  return (
    <section id="comparison" className="space-y-6">
      {/* Visual Horizontal Bar Comparison */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900">
              المقارنة البيانية لإنتاج الطاقة عبر الأنواع
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              قارن بين صافي الطاقة الإجمالي، الكفاءة لكل ذرة كربون، والكثافة الطاقية لكل 100 غرام.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setMetricView('netATP')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                metricView === 'netATP'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              صافي ATP الكلي
            </button>
            <button
              type="button"
              onClick={() => setMetricView('atpPerCarbon')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                metricView === 'atpPerCarbon'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              لكل ذرة كربون
            </button>
            <button
              type="button"
              onClick={() => setMetricView('molesATPPer100g')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                metricView === 'molesATPPer100g'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              لكل 100 غرام
            </button>
          </div>
        </div>

        {/* Color Legend (paired with explicit text labels) */}
        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600 mt-4 mb-5">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-sky-600 inline-block" />
            <span>أحماض مشبعة زوجية السلسلة</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-amber-600 inline-block" />
            <span>أحماض غير مشبعة (أحادية / متعددة)</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-xs bg-emerald-600 inline-block" />
            <span>أحماض فردية السلسلة</span>
          </span>
        </div>

        <div className="space-y-2.5">
          {chartItems.map(({ fa, breakdown }) => {
            const val = breakdown[metricView];
            const pct = Math.max(4, (val / maxChartValue) * 100);
            const isSelected = fa.id === selectedId;

            return (
              <button
                key={fa.id}
                type="button"
                onClick={() => onSelectFattyAcid(fa.id)}
                className={`w-full text-right group grid grid-cols-12 items-center gap-3 p-2 rounded-lg transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-sky-50/80 ring-1 ring-sky-200'
                    : 'hover:bg-slate-50'
                }`}
              >
                <div className="col-span-5 sm:col-span-4 flex items-center justify-between gap-2 min-w-0">
                  <span className="text-xs sm:text-sm font-medium text-slate-900 truncate">
                    {fa.arabicName}
                  </span>
                  <span
                    className="text-xs font-mono-num text-slate-500 shrink-0"
                    dir="ltr"
                  >
                    {fa.notation.split(' ')[0]}
                  </span>
                </div>

                <div className="col-span-5 sm:col-span-6 h-5 bg-slate-100 rounded-md overflow-hidden flex items-center">
                  <div
                    className={`h-full rounded-md transition-all duration-200 ${getBarColorClass(
                      fa,
                      isSelected
                    )}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div
                  className="col-span-2 text-left font-mono-num text-xs sm:text-sm font-semibold text-slate-900 whitespace-nowrap"
                  dir="ltr"
                >
                  {metricView === 'netATP'
                    ? formatATP(val)
                    : val.toFixed(2)}{' '}
                  <span className="text-[11px] font-normal text-slate-500">
                    {getMetricUnit(metricView)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Complete Sortable Data Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              الجدول المرجعي الشامل لجميع الأحماض الدهنية ({FATTY_ACIDS.length} حمضاً)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              اضغط على أي رأس عمود للترتيب، أو اضغط على أي صف لعرض تفصيل تفاعلاته في الأعلى.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">الحمض الدهني</th>
                <th className="py-3 px-4 whitespace-nowrap">التصنيف</th>
                <th className="py-3 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('carbons')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>الكربون</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('doubleBonds')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>الروابط المزدوجة</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 whitespace-nowrap">دورات β · أسيتيل CoA</th>
                <th className="py-3 px-4 whitespace-nowrap">NADH · FADH₂</th>
                <th className="py-3 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('netATP')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>صافي ATP</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('atpPerCarbon')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>ATP / كربون</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('molesATPPer100g')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>مول ATP / 100غ</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sortedTableRows.map(({ fa, breakdown }) => {
                const isSelected = fa.id === selectedId;
                return (
                  <tr
                    key={fa.id}
                    onClick={() => onSelectFattyAcid(fa.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">
                        {fa.arabicName}
                      </div>
                      <div className="text-xs text-slate-500 font-mono-num" dir="ltr">
                        {fa.notation} {fa.omegaNotation ? `· ${fa.omegaNotation}` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {fa.categoryLabel}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-slate-800" dir="ltr">
                      {fa.carbons}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-slate-700" dir="ltr">
                      {fa.doubleBonds.length}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono-num text-slate-600 whitespace-nowrap" dir="ltr">
                      {breakdown.betaCycles} β · {breakdown.acetylCoACount} AcCoA
                      {breakdown.propionylCoACount > 0 ? ' + 1 Prop' : ''}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono-num text-slate-700 whitespace-nowrap" dir="ltr">
                      {formatATP(breakdown.totalNADH)} NADH · {formatATP(breakdown.totalFADH2)} FADH₂
                    </td>
                    <td className="py-3 px-4 font-mono-num font-bold text-sky-700 whitespace-nowrap" dir="ltr">
                      {formatATP(breakdown.netATP)} ATP
                    </td>
                    <td className="py-3 px-4 font-mono-num text-slate-700" dir="ltr">
                      {breakdown.atpPerCarbon.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-slate-700" dir="ltr">
                      {breakdown.molesATPPer100g.toFixed(1)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
