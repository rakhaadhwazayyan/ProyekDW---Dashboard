import { useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import Nav from '../Components/Nav';
import { Dashboard } from '../Components/Charts';
import { useMotion, goTo, fmt, pct } from '../lib/motion';

export default function Home({ data }) {
  const root = useRef(null);
  useMotion(root);
  const { total, years, types, regions } = data;
  const first = years[0], last = years.at(-1);
  const growth = (last.value / first.value - 1) * 100;
  const y = Object.fromEntries(years.map((d) => [d.name, d.value]));
  const drop = (1 - y[2020] / y[2019]) * 100;
  const motor = (types[0].value / total) * 100;
  const top3 = (regions.slice(0, 3).reduce((s, r) => s + r.value, 0) / total) * 100;
  const spark = years.map((d, i) => `${(i / (years.length - 1)) * 1000},${90 - ((d.value - first.value) / (last.value - first.value)) * 80}`).join(' ');

  const stats = [
    [last.value, 0, `Kendaraan terdaftar pada ${last.name}`, 'Angka tahunan terbaru dalam dataset.'],
    [motor, 2, 'Porsi sepeda motor dan skuter', `Dari seluruh catatan ${first.name}–${last.name}.`],
    [regions[0].value, 0, regions[0].name, `Jumlah gabungan ${years.length} tahun, tertinggi di antara ${regions.length} wilayah.`],
    [growth, 1, `Kenaikan ${first.name}–${last.name}`, `Dari ${fmt(first.value)} menjadi ${fmt(last.value)}.`],
  ];
  const findings = [
    ['Naik cepat, lalu mendatar', `Jumlah tahunan naik dari ${fmt(first.value)} (${first.name}) ke ${fmt(y[2017])} (2017). Angka ${last.name} hanya ${fmt(last.value - y[2017])} unit di atas puncak 2017 tersebut.`],
    ['Penurunan pada 2020', `Total turun ${pct(drop, 1)} dari 2019 ke 2020. Dataset ini tidak menjelaskan penyebabnya.`],
    ['Sepeda motor mendominasi', `Sepeda motor mencakup ${pct(motor)} catatan, jauh di atas mobil penumpang (${pct((types[1].value / total) * 100)}).`],
    ['Tiga wilayah teratas', `${regions.slice(0, 3).map((r) => r.name).join(', ')} bersama-sama menyumbang ${pct(top3)} dari ${regions.length} wilayah.`],
  ];
  const method = [
    ['Sumber', 'Dataset hasil ETL Kelompok 10 (tabel fakta dan tiga tabel dimensi). Penerbit data asli tidak tercantum.'],
    ['Periode', `${first.name}–${last.name}`],
    ['Cakupan', `${regions.length} cabang pelayanan di Jawa Barat`],
    ['Kategori', types.map((t) => t.name).join('; ')],
    ['Perhitungan', `Persentase = nilai ÷ ${fmt(total)}, yaitu penjumlahan seluruh tahun.`],
    ['Keterbatasan', 'Jumlah gabungan antartahun bukan jumlah kendaraan unik: satu kendaraan dapat tercatat di beberapa tahun. Treemap menampilkan 15 wilayah terbesar.'],
  ];

  return (
    <div ref={root}>
      <Nav />
      <header id="overview" className="hero">
        <p className="intro">DATA INSIGHT / WEST JAVA</p>
        <h1>{'Pola Perkembangan Jumlah Kendaraan Bermotor Terdaftar di Jawa Barat'.split(' ').map((w, i) => <span key={i}><span className="word"><span>{w}</span></span> </span>)}</h1>
        <div className="intro lead">
          <p>Membaca perubahan jumlah, jenis, dan sebaran kendaraan selama {years.length} tahun.<br /><small>Kelompok 10: Rakha Adhwa Zayyan dan Wirdatun Nabilah</small></p>
          <button onClick={() => goTo('statistics')}>Explore Data <ArrowDown size={16} /></button>
        </div>
        <svg className="intro spark" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><polyline points={spark} /></svg>
        <div className="intro axis"><span>{first.name}</span><span>Gulir ke bawah</span><span>{last.name}</span></div>
      </header>

      <section id="context" className="context">
        <h2 className="reveal">Apa yang dicatat data ini?</h2>
        <div className="reveal">
          <p>Dataset ini memuat jumlah kendaraan bermotor terdaftar menurut cabang pelayanan, tahun, dan jenis kendaraan di Jawa Barat, {first.name} sampai {last.name}.</p>
          <p>Ada lima kategori: sepeda motor, mobil penumpang, truk dan pick up, bus, serta alat berat. Melihat ketiganya bersama (waktu, jenis, wilayah) menunjukkan di mana dan pada kendaraan apa pendaftaran terkonsentrasi.</p>
        </div>
      </section>

      <section id="statistics" className="stats">
        {stats.map(([v, d, label, note]) => <div key={label} className="reveal"><strong data-count={v} data-digits={d}>{d ? pct(v, d) : fmt(v)}</strong><h3>{label}</h3><p>{note}</p></div>)}
      </section>

      <section id="visualization">
        <Dashboard data={data} />
        <p className="note">Grafik jenis dan wilayah menjumlahkan data {first.name}–{last.name}, bukan jumlah kendaraan pada satu tahun.</p>
      </section>

      <section id="findings" className="findings">
        <h2 className="reveal">Temuan utama</h2>
        {findings.map(([h, t]) => <article key={h} className="reveal"><h3>{h}</h3><p>{t}</p></article>)}
      </section>

      <section id="about" className="method">
        <h2 className="reveal">Metodologi dan sumber data</h2>
        <dl>{method.map(([k, v]) => <div key={k} className="reveal"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>

      <footer>
        <b>Pola Perkembangan Jumlah Kendaraan Bermotor Terdaftar di Jawa Barat</b>
        <p>Data Insight. Sumber: dataset ETL Kelompok 10. © 2026 Rakha Adhwa Zayyan dan Wirdatun Nabilah.</p>
        <p>{['overview', 'visualization', 'about'].map((id) => <a key={id} href={'#' + id} onClick={(e) => { e.preventDefault(); goTo(id); }}>{id}</a>)}</p>
      </footer>
    </div>
  );
}
