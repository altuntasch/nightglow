// The whole script, kept short on purpose: at most three short lines a scene, scenes only at a sector's start and around its boss.
// before[n] / after[n]: scenes around level n. comms[n]: one-line hints during level n (wave index -> lines), only where something new appears.
const a = t => ({ who: 'ada', text: t }), p = t => ({ who: 'pusula', text: t }), n = t => ({ who: 'nazim', text: t }), m = t => ({ who: 'mira', text: t }), d = t => ({ who: 'derin', text: t }), f = t => ({ who: 'fener', text: t }), z = t => ({ who: 'anlatici', text: t });

export const before = {
  1: [z('Yıldızlar birer birer sönüyor. Altı bin yıldızdan on dokuzu kaldı.'), n('Derinden gelen yaratıklar onları çalıyor, Ada. Durdur onları.'), p('Ben geminin sesi, Pusula. Motorlar hazır. Ben pek değilim.')],
  5: [a('Ablam Mira bu yaratığın peşindeyken kayboldu.')],
  6: [p('Ses ileriden geldi. Haritada "Geçilmez" yazıyor. Altına Mira not düşmüş: "Geçiliyor."')],
  10: [n('Kıskaç Kral yolu kapatmış. Buradan kimse geçemedi.')],
  11: [p('Aşağıda devler uyuyor. Sessiz olalım.'), a('Dakikada dört yüz mermi atıyoruz.')],
  15: [p('Garip. Yıldızları yemiyorlar. Bir yere taşıyorlar.')],
  16: [p('Bunlar bizim gemilerimiz. Hepsini aynı ışık yakmış.'), a('Yaratıkların böyle bir ışığı yok ki.')],
  20: [a('Biri vurulunca öbürü önüne geçiyor.'), p('Kardeş gibi.')],
  21: [p('Burada bir yıldız varmış. Biri içini boşaltmış.')],
  25: [n('O yıldızın son bekçisi bu.'), a('Bekçi mi? Dün hırsız diyordun.')],
  26: [m('Ada, buradayım! Yıldızları yakan bizim Büyük Fener.'), a('Mira! O zaman hırsız biziz.')],
  30: [m('O, kalan yıldızları koruyor. Kabuğunu aç, kalbini kırma.')],
  31: [a('Fener yıldızları yakıt diye yakıyor, kaptan.'), n('Biliyorum. Sönerse Dünya karanlıkta kalır.')],
  35: [n('Geçmene izin veremem.'), a('Bana uçmayı sen öğrettin.')],
  36: [a('Kayıp yıldızlar burada. Hepsi sağ.'), d('Düşenleri sakladık. Siz yakmayın diye.')],
  40: [f('Yakıt gerekiyor. Kalan yakıt: on dokuz yıldız.'), a('Onlar yakıt değil.'), m('Yanındayım, Ada.')],
};
export const after = {
  5: [m('Ada... onlar hırsız değil...'), a('Bu Mira\'nın sesi!')],
  15: [d('Yıldızları siz yakıyorsunuz. Biz düşenleri topluyoruz.'), p('O az önce konuştu mu?')],
  25: [p('Boruların üstünde bizim damgamız var. Yıldızı insanlar boşaltmış.')],
  35: [n('İlk yıldızı çocuklar karanlıktan korkmasın diye yaktım. Sonra Fener\'i durduramadım.'), n('Sen durdur.')],
};
export const choices = {
  10: { speaker: 'pusula', text: 'Tahtın altında yaralı bir yavru var.',
    options: [{ id: 'mercy1', label: 'Bırak gitsin', hint: 'Bundan sonra daha çok silah ve kalkan düşer.' }, { id: 'take1', label: 'Işığını al', hint: 'Hemen 150 yıldız kırığı kazanırsın.' }],
    reply: { mercy1: [p('Sanırım teşekkür etti.')], take1: [p('Hazne doldu. Nedense ağırlaştık.')] } },
  20: { speaker: 'ada', text: 'Mira\'nın defterini bulduk. Şu yazıyor: "Yıldızları çalan onlar değil. Nazım Kaptan gerçeği biliyor."',
    options: [{ id: 'mercy2', label: 'Mira\'ya güven', hint: 'Her bölüme bir fazla kalkanla başlarsın.' }, { id: 'take2', label: 'Nazım\'a sor', hint: 'Bütün silahların güçlenir.' }],
    reply: { mercy2: [a('Sana inanıyorum, abla.')], take2: [n('Defteri yak. Sana daha iyi silah gönderiyorum.')] } },
  30: { speaker: 'nazim', text: 'Buzun altında üç yıldız uyuyor. Onları Fener\'e getir, Ada.',
    options: [{ id: 'mercy3', label: 'Emre karşı gel', hint: 'Işık patlaması enerjin daha hızlı dolar.' }, { id: 'take3', label: 'Emri uygula', hint: 'Hemen 400 yıldız kırığı kazanırsın.' }],
    reply: { mercy3: [a('Bu gece kimse yanmıyor, kaptan.')], take3: [m('Ada, ne yaptın?')] } },
  40: { speaker: 'derin', text: 'Fener sustu. Dünya\'yı şimdi kim aydınlatsın?',
    options: [{ id: 'endFener', label: 'Yeni bir fener yak', hint: 'Yıldız yakmadan, kendi emeğinle.' }, { id: 'endDip', label: 'Geceyi olduğu gibi bırak', hint: 'Yıldızlar iyileşene kadar karanlık.' }, { id: 'endYakamoz', label: 'Yıldızları geri as', hint: 'Derinlilerle birlikte.', needs: 2 }] },
};
export const endings = {
  endFener: { title: 'Nöbet', paragraphs: ['Feneri her gece kendi elinle yakıyorsun.', 'Işığı az, ama kimseyi yakmıyor.'] },
  endDip: { title: 'Uzun Gece', paragraphs: ['Gökyüzü karardı. İnsanlar önce korktu, sonra gözleri alıştı.', 'Bir gece, tek bir yıldız geri geldi. Sonra bir tane daha.'] },
  endYakamoz: { title: 'Yakamoz', paragraphs: ['Her Derinli bir yıldız aldı ve göğe yüzdü.', 'Dünya\'da bir çocuk yukarıyı gösterdi: "Yakamoz gökyüzüne çıkmış!"'] },
};
export const comms = {
  1: { 1: [p('Altın renkli balık silah taşıyor. Vur, düşeni topla.')] },
  2: { 0: [p('Fenerli balığın ışığına girme, gemini kapar.')], 1: [n('Gemini kaparsa onu vur. Geri alırsan çift ateş edersin.')] },
  6: { 0: [p('Taşlar kırılıyor. Büyükleri ikiye bölünüyor.')], 3: [p('İnce çizgi çıkan şeritten çekil.')] },
  7: { 0: [p('Balonlar patlayınca diken saçıyor. Uzaktan vur.')] },
  12: { 0: [p('Ön sıra parlayınca hep birlikte ateş ediyorlar.')] },
  14: { 0: [p('Uzun bir şey geliyor. Başını vur.')] },
  17: { 0: [p('Yengeç yanındakileri koruyor. Önce onu vur.')] },
  19: { 0: [p('İnce bir çizgi görürsen orada durma.')] },
  21: { 0: [p('Akıntı bizi itiyor.')] },
  31: { 0: [p('Fener\'in ışını geliyor. Önce ince çizgi, sonra ateş.')] },
};
export const controls = (dev, coop) => [
  coop ? (dev === 'touch' ? p('Birinci pilot parmağıyla uçar. İkinci pilot klavyede ok tuşları, Enter ve sağ Shift ya da oyun kolu kullanır.')
    : dev === 'pad' ? p('Tek kol varsa ikinci pilotundur, birinci pilot klavyede uçar. Kolda sağ tetik ateş, B kaçış, Y ışık patlaması.')
    : p('Birinci pilot: WASD, Boşluk, sol Shift, E. İkinci pilot: ok tuşları, Enter, sağ Shift, geri silme.'))
  : dev === 'touch' ? p('Parmağını sürükle, gemi onu izler ve ateş eder. Oklu düğme hızlı kaçış, yıldızlı düğme ışık patlaması.')
  : dev === 'pad' ? p('Sol çubukla uç, sağ tetikle ateş et. B hızlı kaçış, Y ışık patlaması.')
  : p('Ok tuşlarıyla uç, Boşluk ile ateş et. Shift hızlı kaçış, E ışık patlaması.'),
  n('Kırmızı ve pembe mermilerden kaç. Altın parçalar kırılan yıldızlardan, topla. Sıkışırsan ışık patlaması bütün mermileri siler.')];
export const bossLines = { // story only, no hints
  muhafiz: [null, [n('Hâlâ geç dönüyorsun, Ada.')]], buyukfener: [null, null, [m('Kalbi bir yıldız. Onu da kurtar.')]],
};
export const tips = ['Hızlı kaçışta sana hiçbir şey dokunamaz. Mermilerin içinden bile geçersin.', 'Mermileri kıl payı sıyırmak ışık patlaması enerjini doldurur.', 'Işık patlaması bütün mermileri siler. Son ana saklama.', 'Aynı silahı üst üste almak seviyesini yükseltir.', 'Yengeç bağlı olduğu düşmanları korur. Önce onu vur ya da Mızrak kullan.', 'Dalışta vurulan düşman iki kat puan verir.', 'Topladığın yıldız kırıklarıyla bölge aralarında atölyede gemini güçlendirirsin.', 'Zor geliyorsa ayarlardan otomatik ateşi aç, sen yalnızca kaç.'];
export const credits = ['Son Yıldız Bekçisi', '# Fikir ve yön', 'Ahmet Altuntaş', '# Tasarım, kod, müzik ve hikâye', 'Claude', '# Modeller ve sesler', 'Hepsi kodla üretildi, tek bir hazır dosya yok', '# Üç boyutlu çizim', 'three.js', '', '', 'Oynadığın için teşekkürler'];
import * as two from './story2.js'; import * as three from './story3.js'; import * as four from './story4.js';
for (const v of [two, three, four]) { Object.assign(before, v.before); Object.assign(after, v.after); Object.assign(choices, v.choices); Object.assign(endings, v.endings); Object.assign(comms, v.comms); Object.assign(bossLines, v.bossLines); }
