<?php
namespace App\Http\Controllers;

use Inertia\Inertia;

class DashboardController extends Controller
{
    private function csv(string $name): array
    {
        $lines = file(database_path("data/$name.csv"), FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        $head = str_getcsv(preg_replace('/^\xEF\xBB\xBF/', '', array_shift($lines)), ';', '"', '');
        return array_map(fn ($l) => array_combine($head, str_getcsv($l, ';', '"', '')), $lines);
    }

    public function __invoke()
    {
        $region = array_column($this->csv('dim_wilayah'), 'cabang_pelayanan', 'id_wilayah');
        $year = array_column($this->csv('dim_waktu'), 'tahun', 'id_waktu');
        $type = array_column($this->csv('dim_kendaraan'), 'jenis_kendaraan', 'id_kendaraan');
        $years = $types = $regions = $matrix = [];

        foreach ($this->csv('fact_kendaraan') as $r) {
            $y = $year[$r['id_waktu']];
            $t = $type[$r['id_kendaraan']];
            $w = $region[$r['id_wilayah']];
            $n = (int) $r['jumlah_kendaraan'];
            $years[$y] = ($years[$y] ?? 0) + $n;
            $types[$t] = ($types[$t] ?? 0) + $n;
            $regions[$w] = ($regions[$w] ?? 0) + $n;
            $matrix[$t][$y] = ($matrix[$t][$y] ?? 0) + $n;
        }
        ksort($years);
        arsort($types);
        arsort($regions);
        foreach ($matrix as &$m) ksort($m);
        $list = fn ($a) => array_map(fn ($k, $v) => ['name' => (string) $k, 'value' => $v], array_keys($a), $a);

        return Inertia::render('Home', ['data' => [
            'total' => array_sum($years),
            'years' => $list($years),
            'types' => $list($types),
            'regions' => $list($regions),
            'matrix' => array_map('array_values', $matrix),
        ]]);
    }
}
