#!/usr/bin/env python3
"""Membuat data/doa.json (dzikir + doa pilihan) dari data MIT fitrahive/dua-dhikr.
Pakai: python3 -I scripts/buat-data-doa.py <folder data/dua-dhikr>
Hanya salah ketik (spasi, harakat, ejaan) yang dirapikan; bacaan tidak diubah."""
import json, os, re, sys

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'doa.json')
LISENSI = ('Teks dzikir dan doa dari github.com/fitrahive/dua-dhikr, MIT License, Copyright (c) 2023 Fitrahive. '
  'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files '
  '(the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, '
  'publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, '
  'subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or '
  'substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING '
  'BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE '
  'AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, '
  'ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.')
AR = [('الْكُفْرِوَالْفَقْرِ', 'الْكُفْرِ وَالْفَقْرِ'), ('وَبَرَكَا تُهُ', 'وَبَرَكَاتُهُ'), ('أَعُوذُبِكَ', 'أَعُوذُ بِكَ'),
      ('للِه', 'لِلَّهِ'), ('خَلْقَهِ', 'خَلْقِهِ'), ('أَسْتَغْفِرُ الله', 'أَسْتَغْفِرُ اللهَ')]
TX = [('keselaatan', 'keselamatan'), ('wahai tuhan yang pemilik', 'wahai Rabb pemilik'), ("bini' matika", "bini'matika"), ('Shahiib', 'Shahih'), ('Shahiih', 'Shahih'), ('al-Bukari', 'al-Bukhari'), ('al-Abadul Mufrad', 'al-Adabul Mufrad'),
      ('jangan diserahkan kepadaku', 'jangan Engkau serahkan aku kepada diriku'), ("wa anna 'abduka", "wa anā 'abduka"), ("wa anna 'abduk", "wa anā 'abduk")]
dipakai = {}

def rapi(s, daftar):
    s = (s or '').strip()
    for a, b in daftar:
        if a in s:
            if b in s and a in b: continue
            dipakai[a] = dipakai.get(a, 0) + s.count(a); s = s.replace(a, b)
    return s

def muat(nama):
    out = []
    for x in json.load(open(os.path.join(SRC, nama, 'id.json'), encoding='utf-8')):
        ar = rapi(x['arabic'], AR)
        ar = re.sub(r' {2,}', ' ', re.sub(r'اللهََ', 'اللهَ', ar))
        ar = re.sub(r'([،,])(?=[\u0621-\u064A])', r'\1 ', ar)
        n = re.search(r'(\d+)\s*x', x.get('notes') or '')
        o = {'t': rapi(x['title'], TX), 'ar': ar, 'l': rapi(x['latin'], TX), 'i': rapi(x['translation'], TX), 'n': int(n.group(1)) if n else 1}
        for k, f in (('c', 'notes'), ('f', 'fawaid'), ('s', 'source')):
            v = rapi(x.get(f), TX)
            if v: o[k] = v
        if re.fullmatch(r'Dibaca \d+x', o.get('c', '')): del o['c']
        if nama == 'evening-dhikr' and 'c' in o: o['c'] = o['c'].replace(' di pagi hari', '')
        out.append(o)
    return out

data = {'lisensi': LISENSI, 'pagi': muat('morning-dhikr'), 'petang': muat('evening-dhikr'), 'sholat': muat('dhikr-after-salah'),
        'harian': muat('daily-dua'), 'pilihan': muat('selected-dua')}
json.dump(data, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v) for k, v in data.items()}, os.path.getsize(OUT)); print(dipakai)
