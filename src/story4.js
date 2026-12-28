// Fourth voyage: the people of the other shore, to whom we are the monster. Fifth voyage: the Night, and the sun it hid. Same shape as story.js, merged there.
const a = t => ({ who: 'ada', text: t }), p = t => ({ who: 'pusula', text: t }), m = t => ({ who: 'mira', text: t }), n = t => ({ who: 'nazim', text: t }), d = t => ({ who: 'derin', text: t }), y = t => ({ who: 'deniz', text: t }), z = t => ({ who: 'anlatici', text: t }), g = t => z('Gece: "' + t + '"');
export const before = {
  121: [p('Öteki kıyı. Hiçbir haritada yok.'), a('Işık var. Orada birileri yaşıyor.'), p('Evet. Üstümüze gemi gönderiyorlar.')],
  125: [z('Telsiz: "Canavar limana girdi! Yıldız hırsızı!"'), a('Kime diyor?'), p('Sanırım bize.')],
  126: [y('Ben Deniz. Buradan öteye geçemezsin, hırsız.'), a('Ben yıldız çalmadım.'), y('Herkes öyle der.')],
  130: [m('Koca bir balon bu. Rüzgârı da yanında getirmiş.')],
  131: [p('Gökyüzünde tren yolu var.'), m('Yıldızları bununla taşımışlar. Bizden kaçırmak için.')],
  135: [p('Rayın üstünde durma. Tren durmuyor.')],
  136: [p('Göl bizi gösteriyor.'), a('Yansımam bana ateş ediyor.'), p('O yansıman değil. O, Deniz.')],
  140: [y('Fenerinizi gördüm. Yıldızları yakıyordunuz.'), a('Artık yakmıyoruz.'), y('Kanıtla.')],
  141: [p('Mayınlı su. Kimse geçmesin diye.'), a('Kim kimden bu kadar korkmuş?')],
  145: [p('Dipte bir şey var. Sessizce bizi dinliyor.')],
  146: [p('Işıldaklara yakalanma. Işıkta kalırsan ateş ederler.')],
  150: [m('Bu kule otuz yıldır bir kez bile uyumamış.')],
  151: [n('Bu duvarı bizim yüzümüzden örmüşler, Ada. Benim yüzümden.')],
  155: [a('Bu topu kime karşı yaptılar?'), n('Bana.')],
  156: [y('Yıldızlar Karşı Fener\'de, kilit altında. Yakmıyoruz, saklıyoruz.'), a('Saklanan yıldız gökyüzünü göremez ki.')],
  160: [y('Fener kafesi kendisi kapattı. Açamıyorum!'), a('Geri çekil. Birlikte açarız.')],
  161: [z('Bütün yıldızlar geri döndü. Ama bu sabah güneş doğmadı.'), a('Saat on. Hâlâ gece.'), p('Belki uyuyakalmıştır.')],
  165: [p('Akşamdan beri bizi izliyor.'), a('Hiç göz kırpmadı.')],
  166: [p('Ada, gölgen sana uymuyor.'), a('Nasıl yani?'), p('Sen durdun. O durmadı.')],
  170: [a('Bütün hareketlerimi biliyor.'), p('Doğduğundan beri arkandaydı.')],
  171: [m('Burası unutulan rüyaların yeri.'), p('Şu benim. Uçan balık satıyorum.')],
  175: [p('Müziği hâlâ çalıyor. Binen kimse kalmamış.')],
  176: [d('Ay, Gece\'nin kapısıdır. Basamakları yavaş çık.')],
  180: [d('Ay denizi çeker. Seni de çekecek.')],
  181: [p('Sesim donuyor. Kısa konuşacağım.'), a('Mucize.')],
  185: [a('Uluyor ama kızgın değil.'), m('Yalnız kalmış.')],
  186: [n('Bu güneşler ben doğmadan önce sönmüş.'), p('Külleri hâlâ sıcak.')],
  190: [p('Yenince küle dönüyor. Sonra yeniden yanıyor.'), a('O zaman yine yeneriz.')],
  191: [g('Işığını kapat. Canımı yakıyor.'), a('Sen kimsin?'), g('Ben hep buradaydım.')],
  195: [d('Balina, Gece\'nin ninnisini söylüyor. Şarkının arasından geç.')],
  196: [y('Arkandayız, Ada.'), p('Herkes gelmiş. Eski düşmanlarımız bile.')],
  200: [g('Yaklaşma. Siz ışık buldunuz mu yakarsınız.'), a('Yakmaya gelmedim. Güneşi istemeye geldim.')],
};
export const after = {
  125: [p('Merak etme. Bütün pilotlar paraşütle atladı.'), a('İyi. Kimse ölmesin.')],
  135: [m('Vagonlar boş. İçinde çocuk battaniyeleri var.'), a('Yıldızlar üşümesin diye sarmışlar.')],
  150: [z('Kulenin defteri: "Karşı kıyıda bir fener yıldızları yakıyor. Kalanları saklayalım."'), a('Bizi en başından görmüşler.')],
  170: [z('Gölge: "Ben Gece değilim. O daha derinde. Senden korkuyor."'), a('Benden mi?')],
  190: [n('Gece\'nin ışıktan neden korktuğunu biliyorum. İlk feneri ben yaktım.')],
  195: [g('İlk güneşi ben sakladım. Onu da yakarsınız sandım.'), a('Güneş onda!')],
};
export const choices = {
  140: { speaker: 'pusula', text: 'Deniz\'in gemisi göle düşüyor. Ne yapıyoruz?',
    options: [{ id: 'mercy8', label: 'Yakala', hint: 'Deniz bundan sonra yanında uçar.' }, { id: 'take8', label: 'Yoluna devam et', hint: 'Hemen 600 yıldız kırığı kazanırsın.' }],
    reply: { mercy8: [y('Beni neden tuttun?'), a('Düşüyordun.')], take8: [p('Paraşütü açıldı. Ama arkamızdan bakıyor.')] } },
  160: { speaker: 'deniz', text: 'Kafes açıldı. Şimdi yıldızları kim koruyacak?',
    options: [{ id: 'endKafes', label: 'Bırak uçsunlar', hint: 'Yıldızlar kimsenin değil.' }, { id: 'endKopru', label: 'İkimiz birlikte', hint: 'Duvarı yıkalım, köprü yapalım.' }] },
  180: { speaker: 'derin', text: 'Gece uyandı. İlk fener yandığından beri ışıktan korkuyor.',
    options: [{ id: 'mercy9', label: 'Lambanı kıs', hint: 'Işık patlaması enerjin daha hızlı dolar.' }, { id: 'take9', label: 'Lambanı sonuna kadar aç', hint: 'Bütün silahların güçlenir.' }],
    reply: { mercy9: [d('Gördü. Biraz yaklaştı.')], take9: [d('Gördü. Bir adım geri çekildi.')] } },
  200: { speaker: 'ada', text: 'Gece güneşi avucunda tutuyor. "Verirsem bana ne kalır?" diye soruyor.',
    options: [{ id: 'endSafak', label: 'Sırayla tutun', hint: 'Bir gündüz, bir gece.' }, { id: 'endYildizli', label: 'Yıldızlar yanında kalsın', hint: 'Bir daha yalnız kalmazsın.' }] },
};
export const endings = {
  endKafes: { title: 'Açık Kafes', paragraphs: ['Kapı açıldı. Yıldızlar önce inanmadı, sonra hep birlikte havalandı.', 'O gece iki kıyı aynı gökyüzüne baktı.'] },
  endKopru: { title: 'Köprü', paragraphs: ['Duvarın taşlarından bir köprü yaptılar.', 'Ortasında çay içiliyor. Pusula herkese yol tarif ediyor, soran olmasa da.'] },
  endSafak: { title: 'Şafak', paragraphs: ['Gece avucunu açtı. Güneş doğdu.', 'Akşam olunca gökyüzünü Gece devraldı. O günden beri ikisi de hiç geç kalmadı.', 'Ada o sabah öğlene kadar uyudu.'] },
  endYildizli: { title: 'Yıldızlı Gece', paragraphs: ['Güneş doğdu. Gece giderken yıldızları da yanına aldı.', 'Her akşam hepsini geri getiriyor. Bir tane bile eksik çıkmadı.', 'Ada o sabah öğlene kadar uyudu.'] },
};
export const comms = {
  121: { 1: [p('Yeşil olanlar torpil atıyor. Önce yavaş gelir, sonra hızlanır.')] },
  124: { 0: [p('Işıldağın ışığında uzun kalma.')] },
  127: { 0: [p('Kanyona giriyoruz. Ortadan git.')] },
  131: { 0: [p('Zırhlılar kapalıyken az hasar alır. Ateş ederken vur.')] },
  161: { 0: [p('Pervaneler ışığını seviyor. Arkalarında toz bırakıyorlar.')] },
  162: { 1: [p('Gözler kapalıyken bekle. Açılınca vur.')] },
  166: { 0: [p('Gölgen az önce geçtiğin yerden geçiyor. Ona değme.')], 1: [p('Gölgeler görünmezken vurulmuyor.')] },
};
export const bossLines = {
  deniz: [null, [y('Fena uçmuyorsun.')]], karsifener: [null, null, [y('Az kaldı. Yıldızları görüyorum!')]],
  gece: [null, [g('Herkes benden kaçar. Sen neden kaçmıyorsun?')], [d('Ona kızma, Ada. Yalnızca korkuyor.')], [a('Güneşi görüyorum!')]],
};
export const codex = [['amiral', 'Kaptanı bizi durdurmaya yemin etmiş. Yemini tuttu, gemi tutmadı.'], ['zeplin', 'Çocuklar bunun içinden kâğıt uçak atarmış. Sonra bomba atmayı öğretmişler.'], ['tren', 'Yıldız taşırmış. Vagonlarında hâlâ küçük battaniyeler var.'], ['deniz', 'Öteki kıyının en iyi pilotu. Bunu bana kendisi söyledi. Üç kez.'],
  ['denizalti', 'Tek gözüyle yıllarca bizim denizi izlemiş. Gördüğüne pişman.'], ['kule', 'Otuz yıldır uyumayan bir kule. Işığını kapatınca ilk o rahatladı.'], ['karatop', 'Nazım Kaptan\'a karşı yapılmış. Hiç ateş etmemesi en iyisiydi.'], ['karsifener', 'Yıldızları yakmadı, sakladı. Kafes sıcaktı ama yine de kafesti.'],
  ['baykus', 'Geceyi ilk gören o. Bize haber vermeye gelmiş, biz ateş etmişiz.'], ['golgen', 'Beni benden iyi tanıyor. Barıştık. Yine peşimde ama artık kendi isteğiyle.'], ['atlikarinca', 'Unutulan bütün doğum günleri burada dönüyor.'], ['ay', 'Yakından bakınca yüzü yorgun. Denizi çekmek kolay iş değil.'],
  ['kurt', 'Uluması cevap bekliyordu. Pusula cevap verdi. Çok kötü uludu.'], ['anka', 'Sönmüş güneşlerin külünden doğmuş. Yenildiğini kabul etmiyor, haklı.'], ['balina', 'Dünyanın ilk ninnisini biliyor. Dinlerken az kalsın uyuyordum.'], ['gece', 'Kötü değildi. Herkes ondan korktu, o da herkesten.']];
