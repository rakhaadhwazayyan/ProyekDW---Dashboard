import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { fmt, pct, reduced } from '../lib/motion';

const BLUES = ['#0d47a1', '#1565c0', '#42a5f5', '#90caf9', '#e3f2fd'];
const short = (s, n) => (s.length > n ? s.slice(0, n) + '..' : s);

function Chart({ option, label, className }) {
  const ref = useRef(null);
  useEffect(() => {
    let chart;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || chart) return;
      chart = echarts.init(ref.current);
      chart.setOption({ animation: !reduced(), animationDuration: 1400, textStyle: { fontFamily: 'Manrope' }, ...option });
    }, { threshold: 0.25 });
    const ro = new ResizeObserver(() => chart?.resize());
    io.observe(ref.current);
    ro.observe(ref.current);
    return () => { io.disconnect(); ro.disconnect(); chart?.dispose(); };
  }, [option]);
  return <div ref={ref} role="img" aria-label={label} className={className} />;
}

const tip = (f) => ({ trigger: 'item', confine: true, valueFormatter: f });
const axisTip = (f) => ({ ...tip(f), trigger: 'axis' });
const grid = { left: 8, right: 36, top: 28, bottom: 8, containLabel: true };

export function options({ total, years, types, regions, matrix }) {
  const yearNames = years.map((y) => y.name);
  const share = (v) => (v / total) * 100;
  const top = ['KABUPATEN BEKASI CKRG', 'KABUPATEN BOGOR CIBINONG', 'KABUPATEN KARAWANG', 'KOTA BEKASI', 'KOTA DEPOK I'];
  const slices = top.map((n) => regions.find((r) => r.name === n));
  slices.push({ name: 'Lainnya', value: total - slices.reduce((s, r) => s + r.value, 0) });

  return {
    line: {
      grid, tooltip: axisTip(fmt),
      xAxis: { type: 'category', data: yearNames },
      yAxis: { type: 'value', min: 11e6, max: 17.6e6, interval: 1e6, axisLabel: { formatter: (v) => v / 1e6 + 'M' } },
      series: [{ type: 'line', color: '#4e79a7', symbolSize: 6, data: years.map((y, i) => ({ value: y.value, label: { show: i === 0 || i === years.length - 1, formatter: fmt(y.value), position: 'top' } })) }],
    },
    bar: {
      grid, tooltip: tip(fmt),
      xAxis: { type: 'category', data: types.map((t) => t.name), axisLabel: { interval: 0, fontSize: 10, formatter: (s) => short(s, 8) } },
      yAxis: { type: 'value', axisLabel: { formatter: (v) => v / 1e6 + 'M' } },
      series: [{ type: 'bar', data: types.map((t, i) => ({ value: t.value, itemStyle: { color: BLUES[i] } })), label: { show: true, position: 'top', fontSize: 10, formatter: (p) => fmt(p.value) } }],
    },
    hbar: {
      grid: { ...grid, top: 4, right: 48 }, tooltip: tip((v) => pct(v)),
      yAxis: { type: 'category', inverse: true, data: types.map((t) => t.name), axisLabel: { fontSize: 10, formatter: (s) => short(s, 18) } },
      xAxis: { type: 'value', max: 100, interval: 10, axisLabel: { fontSize: 10, formatter: (v) => (v && v < 100 ? v + '%' : '') } },
      series: [{ type: 'bar', data: types.map((t, i) => ({ value: share(t.value), itemStyle: { color: BLUES[i] } })), label: { show: true, position: 'right', formatter: (p) => pct(p.value) } }],
    },
    area: {
      grid: { ...grid, right: 8, top: 8 }, tooltip: axisTip((v) => pct(v)),
      xAxis: { type: 'category', boundaryGap: false, data: yearNames, axisLabel: { fontSize: 10, formatter: (v, i) => (i === 0 || i === yearNames.length - 1 ? '' : v) } },
      yAxis: { type: 'value', interval: 2, axisLabel: { formatter: (v) => (v ? v + '%' : '') } },
      series: types.map((t, i) => ({ name: t.name, type: 'line', stack: 'all', symbol: 'none', color: BLUES[i], areaStyle: { opacity: 0.6 }, lineStyle: { width: 1 }, data: matrix[t.name].map(share) })),
    },
    pie: {
      tooltip: tip((v) => `${fmt(v)} (${pct(share(v))})`),
      series: [{ type: 'pie', radius: '50%', startAngle: 90, clockwise: true,
        data: slices.map((s, i) => ({ ...s, itemStyle: { color: ['#e3f2fd', '#a3d1f8', '#64b0f2', '#2f89dd', '#1560bb', '#0d47a1'][i] },
          label: { show: [1, 4, 5].includes(i) }, labelLine: { show: false } })),
        label: { fontSize: 10, width: 90, overflow: 'break', formatter: (p) => `${p.name}\n${pct(share(p.value))}` } }],
    },
  };
}

// Positions traced from the reference (x, y, w, h); the 15 largest regions, in rank order.
const RECTS = [[0,0,180,125],[0,125,180,120],[0,245,180,116],[180,0,101,119],[281,0,91,119],[372,0,72,119],[180,119,100,82],[180,201,100,80],[180,281,100,80],
  [280,119,57,125],[337,119,54,125],[391,119,53,125],[280,244,110,60],[280,304,110,57],[390,244,54,117]];
const LABELLED = [0,1,2,3,4,6,7,8,10,12,13];

export function Treemap({ regions }) {
  return (
    <svg className="treemap" viewBox="0 0 444 361" role="img" aria-label="Treemap 15 wilayah terbesar">
      {RECTS.map(([x, y, w, h], i) => {
        const r = regions[i];
        const words = (i === 10 ? 'KOTA' : r.name).split(' ');
        const lines = w > 150 ? [r.name] : [words[0], words.slice(1, 3).join(' '), words.slice(3).join(' ')].filter(Boolean);
        if ([0,1,2,3,4,12].includes(i)) lines.push(fmt(r.value));
        return (
          <g key={r.name} className="tile">
            <title>{`${r.name}: ${fmt(r.value)}`}</title>
            <rect x={x} y={y} width={w} height={h} stroke="#fff" fill={i < 3 ? BLUES[0] : i < 6 ? '#4aa6f3' : i < 9 ? '#85c4f8' : '#9dd0f9'} />
            {LABELLED.includes(i) && <text fontSize="9.5" fill={i < 3 ? '#fff' : '#10233f'}>{lines.map((l, j) => <tspan key={j} x={x + 7} y={y + 17 + j * 13}>{l}</tspan>)}</text>}
          </g>
        );
      })}
    </svg>
  );
}

export function Dashboard({ data }) {
  const o = useRef(null);
  o.current ??= options(data);
  const c = o.current;
  const Fig = ({ area, title, children }) => <figure className={area}><figcaption>{title}</figcaption>{children}</figure>;
  return (
    <div className="board">
      <h2>Pola Perkembangan Jumlah Kendaraan bermotor terdaftar di Jawa Barat</h2>
      <ul className="legend"><li>Jenis Kendaraan</li>{[...data.types].reverse().map((t, i) => <li key={t.name}><i style={{ background: BLUES[4 - i] }} />{t.name}</li>)}</ul>
      {Fig({ area: 'a', title: 'Jumlah kendaraan berdasarkan tahun', children: <Chart option={c.line} label="Grafik garis per tahun" className="h-96" /> })}
      {Fig({ area: 'b', title: 'Jumlah kendaraan berdasarkan jenis', children: <Chart option={c.bar} label="Grafik batang per jenis" className="h-96" /> })}
      {Fig({ area: 'c', title: 'Persentase kendaraan berdasarkan jenis', children: <Chart option={c.hbar} label="Persentase per jenis" className="h-44" /> })}
      {Fig({ area: 'd', title: 'Jumlah kendaraan berdasarkan wilayah', children: <Treemap regions={data.regions} /> })}
      {Fig({ area: 'e', title: 'Persentase kendaraan berdasarkan wilayah', children: <Chart option={c.pie} label="Persentase per wilayah" className="h-96" /> })}
      {Fig({ area: 'f', title: 'Persentase kendaraan berdasarkan tahun', children: <Chart option={c.area} label="Area bertumpuk per tahun" className="h-48" /> })}
    </div>
  );
}
