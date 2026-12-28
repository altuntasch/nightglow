// Second voyage: finding Çoban, the first star that was ever burnt. Same shape as story.js, merged there.
// After each planet's boss one sentence of his is heard; the seven together are his story, and at 80 Ada gives him his name back.
const a = t => ({ who: 'ada', text: t }), p = t => ({ who: 'pusula', text: t }), m = t => ({ who: 'mira', text: t }), d = t => ({ who: 'derin', text: t }), n = t => ({ who: 'nazim', text: t }), z = t => ({ who: 'anlatici', text: t }), ses = t => z('Uzaktan bir ses: "' + t + '"');
export const before = {
  41: [d('Yıldızlar yuvaya döndü. Biri hariç: ilk yakılan.'), a('O zaman onu bulalım.')],
  45: [p('Kum kıpırdıyor. Kum kıpırdamamalı.')],
  46: [p('Burada bitkiler ışık saçıyor. Bir kısmı da ateş ediyor.')],
  50: [m('Çok güzel.'), p('Çok da dişli.')],
  51: [p('İnce çizgiyi görünce çekil. Arkasından şimşek geliyor.')],
  55: [a('O bulutun kanatları var.')],
  56: [p('Mermiler kenardan sekiyor.'), a('Sekiyor.'), p('O sen miydin, yankı mı?')],
  60: [a('Bu benim gemim.'), p('Camdan olanı. Senin gibi uçuyor.')],
  61: [p('Büyük Fener bu fabrikada yapılmış. Makineler durmayı unutmuş.')],
  65: [z('Nazım\'ın eski kaydı: "İlk yıldız yandı. Bağırıyor gibiydi. Rapora yazmadım."'), a('Yazsaydın, kaptan.')],
  66: [m('Ocağı söndürmüşler ama hâlâ yanıyor.'), p('Ona haber veren olmamış.')],
  70: [p('Şu yanardağ yürüyor.')],
  71: [m('Çocukken böyle bir yere gelmek isterdik.'), a('Geldik işte.')],
  75: [d('İncisini koruyor. Kimseye güvenmiyor.')],
  76: [a('Kara Güneş. Ses buradan geliyor. Aradığımız yıldız bu.'), p('Bizi kendine çekiyor. Kenara doğru bas.')],
  80: [d('Adı Çoban\'dı. Yolunu kaybedenler ona bakardı. Hatırlat ona.'), a('Çoban! Seni duyduk.')],
};
export const after = {
  45: [ses('Üşüyorum.'), a('Bu, aradığımız yıldız. Yaşıyor!')], 50: [ses('Beni yaktılar.')], 55: [ses('Bağırdım.')], 60: [ses('Kimse duymadı.')], 65: [ses('Yolumu kaybettim.')], 70: [ses('Adımı unuttum.')], 75: [ses('Beni bulun.')],
};
export const choices = {
  60: { speaker: 'mira', text: 'Camdaki yansıman kırıldı ama hâlâ seni taklit ediyor.',
    options: [{ id: 'mercy5', label: 'Yanına al', hint: 'Her bölüme bir fazla kalkanla başlarsın.' }, { id: 'take5', label: 'Camı topla', hint: 'Hemen 500 yıldız kırığı kazanırsın.' }],
    reply: { mercy5: [p('Artık iki Ada var. Biri hiç laf yetiştirmiyor.')], take5: [p('Hazne doldu. Aynaya bir süre bakmayalım.')] } },
  80: { speaker: 'derin', text: 'Çoban\'ın içinde tek bir kıvılcım kaldı.',
    options: [{ id: 'endCoban', label: 'Işığını paylaş', hint: 'Yeniden yansın, bu kez kendi isteğiyle.' }, { id: 'endUyku', label: 'Bırak uyusun', hint: 'Çok yoruldu. Dinlensin.' }] },
};
export const endings = {
  endCoban: { title: 'Çoban', paragraphs: ['Alevini ikiye böldün.', 'Sekiz gezegende aynı anda sabah oldu.'] },
  endUyku: { title: 'Uyku', paragraphs: ['Lambanı kıstın.', 'Çoban ilk kez üşümeden uyudu.'] },
};
export const comms = {};
export const bossLines = { karagunes: [null, null, [a('Çoban! Buradayız.')]] };
export const codex = [['kumakrebi', 'Kumun altında ne kadar beklediğini bilmiyorum. Kuyruğunu kaldırınca gölgesi iki tepeyi örtüyor.'], ['gececicegi', 'Yalnız gece açıyor. Burada hep gece.'], ['firtinakusu', 'Kanat çırpınca önce sessizlik geliyor, sonra gök gürültüsü.'], ['camada', 'Benim gibi uçuyordu. Bir an önceki ben gibi.'], ['basusta', 'Vardiya zili çalmayalı yüz yıl olmuş. O yine de mesaiye kalmış.'], ['ocaksirti', 'Bir ada sandım. Sonra ada başını kaldırdı.'], ['incimana', 'İncisini kimse çalmasın diye açılmayı unutmuş.'], ['karagunes', 'Adı Çoban. İlk yakılan yıldız. Bin yıl boyunca biri özür dilesin diye bekledi.']];
