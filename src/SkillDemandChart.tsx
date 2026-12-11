import { useEffect, useMemo, useRef } from 'react';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([BarChart, GridComponent, TooltipComponent, CanvasRenderer]);

type Datum = { name: string; value: number };
type Scope = { semester: string; department: string; skill: string; role: string };
type Props = { data: Datum[]; scope: Scope; selectedSkill: string; onSelect: (name: string) => void };

export default function SkillDemandChart({ data, scope, selectedSkill, onSelect }: Props) {
  const element = useRef<HTMLDivElement>(null);
  const chart = useRef<echarts.EChartsType | null>(null);
  const onSelectRef = useRef(onSelect);
  const unavailableBreakdown = scope.semester !== 'All semesters' || scope.department !== 'All departments' || scope.role !== 'All roles';
  const visible = useMemo(() => {
    if (unavailableBreakdown) return [];
    const scopeFiltered = scope.skill === 'All skills' ? data : data.filter((item) => item.name === scope.skill);
    return selectedSkill ? scopeFiltered.filter((item) => item.name === selectedSkill) : scopeFiltered;
  }, [data, scope.skill, selectedSkill, unavailableBreakdown]);
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  useEffect(() => {
    if (!element.current) return;
    const instance = echarts.init(element.current, undefined, { renderer: 'canvas' });
    chart.current = instance;
    instance.on('click', (params) => { if (typeof params.name === 'string') onSelectRef.current(params.name); });
    const observer = new ResizeObserver(() => instance.resize());
    observer.observe(element.current);
    return () => { observer.disconnect(); instance.dispose(); chart.current = null; };
  }, []);

  useEffect(() => {
    const instance = chart.current;
    if (!instance) return;
    instance.setOption({
      animationDuration: 450,
      animationDurationUpdate: 520,
      animationEasingUpdate: 'cubicOut',
      grid: { left: 142, right: 34, top: 12, bottom: 28 },
      xAxis: { type: 'value', min: 0, max: 100, axisLabel: { color: '#a6b6d1', fontSize: 12 }, splitLine: { lineStyle: { color: 'rgba(166,182,209,.12)' } }, axisLine: { show: false }, axisTick: { show: false } },
      yAxis: { type: 'category', inverse: true, data: visible.map((item) => item.name), axisLabel: { color: '#f4f6ef', fontSize: 13 }, axisLine: { show: false }, axisTick: { show: false } },
      tooltip: { trigger: 'item', backgroundColor: '#07152f', borderColor: 'rgba(227,243,62,.45)', textStyle: { color: '#f4f6ef', fontSize: 14 }, formatter: (params: any) => `${params.name}<br/><b>${params.value}</b> illustrative requests<br/><small>Supplied example; not live CRM data</small>` },
      series: [{ type: 'bar', data: visible.map((item) => ({ name: item.name, value: item.value, itemStyle: { color: selectedSkill === item.name ? '#f4f6ef' : '#e3f33e', borderRadius: [0, 3, 3, 0], shadowBlur: selectedSkill === item.name ? 12 : 0, shadowColor: '#e3f33e' } })), barWidth: 18, showBackground: true, backgroundStyle: { color: 'rgba(166,182,209,.07)', borderRadius: [0, 3, 3, 0] }, label: { show: true, position: 'right', color: '#e3f33e', fontSize: 13, formatter: '{c}' }, emphasis: { focus: 'self', itemStyle: { color: '#f4f6ef' } } }],
      graphic: visible.length === 0 ? [{ type: 'text', left: 'center', top: 'middle', style: { text: 'No source breakdown for this filter.\nConnect CRM records to render results.', fill: '#a6b6d1', font: '14px Inter, sans-serif', textAlign: 'center', lineHeight: 22 } }] : [],
    }, { notMerge: true, lazyUpdate: true });
  }, [visible, selectedSkill]);

  return <div className="echarts-skill-wrap" aria-label="Interactive ECharts skill request bars">
    <div ref={element} className="echarts-skill-chart" role="img" aria-label={unavailableBreakdown ? 'No sourced breakdown for the selected semester, department or role' : `${visible.length} illustrative skill request bars. Select a bar for detail.`} />
    {unavailableBreakdown && <span className="chart-scope-hint">FILTERED SCOPE HAS NO SOURCE BREAKDOWN</span>}
  </div>;
}
