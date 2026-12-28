// Third voyage: Pusula, the voice of the ship, finds out who made it and what lights it. Same shape as story.js, merged there.
const a = t => ({ who: 'ada', text: t }), p = t => ({ who: 'pusula', text: t }), m = t => ({ who: 'mira', text: t }), z = t => ({ who: 'anlatici', text: t }), h = t => z('Haritacı: "' + t + '"');
export const before = {
  81: [p('Ada, dün gece rüya gördüm.'), a('Sen gemisin, Pusula.'), p('Rüyada değildim. Biri beni çağırıyordu. Buradan.')],
  85: [p('Bu kâğıtlardaki yazı benim. Yazdığımı hatırlamıyorum.')],
  86: [p('Haritanın burası silinmiş. Biri bilerek silmiş.')],
  90: [a('Çizdiği çizgi duvara dönüşüyor.'), p('O hâlde bizi çizmesine izin vermeyelim.')],
  91: [m('Burada insanlar yaşamış. Fener yokken.'), a('Yıldız ışığı yetiyormuş.')],
  95: [p('Heykel az önce başını çevirdi. Umarım rüzgârdandır.')],
  96: [p('Bütün saatler aynı anda durmuş. Benim yapıldığım gün.')],
  100: [p('Gece yarısı. İki kol da bizi gösteriyor.')],
  101: [p('İğnem durmadan dönüyor. İlk kez yönümü bilmiyorum.'), a('Ben biliyorum. Dümdüz.')],
  105: [m('İki kutbu var. İkisi de bizi istiyor.')],
  106: [p('Bu ağ bir harita. Her düğüm bir yıldız.')],
  110: [a('Haritayı ören o.'), p('Bizi de haritaya eklemek istiyor.')],
  111: [p('Burayı hatırlıyorum. Ben eskiden oyuncaktım.'), a('Ne oyuncağı?'), p('Konuşan bir pusula. Gülme.')],
  115: [p('Onu da aynı usta yapmış. Kimse oynamaya gelmemiş.')],
  116: [h('Pusula. Sonunda eve döndün.'), p('Rüyamdaki ses bu.')],
  120: [h('Seni ben yaptım. Kıvılcımımı geri ver.'), a('O kimsenin malı değil.'), p('Duydun kaptanımı.')],
};
export const after = {
  100: [z('Saatin içinden bir not çıktı: "Pusula bir yıldız kıvılcımıyla çalışır. Yakılan bir yıldızdan aldım."'), p('Demek içimde bir yıldız var.')],
};
export const choices = {
  100: { speaker: 'pusula', text: 'İçimdeki ışık başkasının, Ada. Ben o zaman kimim?',
    options: [{ id: 'mercy7', label: 'Sen Pusula\'sın', hint: 'Pusula gemiden ayrılıp yanında savaşır, daha sık ateş eder.' }, { id: 'take7', label: 'Kıvılcımı ölçelim', hint: 'Pusula yanında savaşır. Hemen 500 yıldız kırığı kazanırsın.' }],
    reply: { mercy7: [p('Peki. O hâlde biraz da dışarıda uçayım.')], take7: [p('Ölçtük. Çok parlakmışım. Dışarıda daha iyi görünür.')] } },
  120: { speaker: 'pusula', text: 'Haritacı durdu. Artık gerçek bir yıldız olabilirim. Sen ne dersin?',
    options: [{ id: 'endKuzey', label: 'Gökyüzüne çık', hint: 'Yerin orası.' }, { id: 'endPusula', label: 'Benimle kal', hint: 'Yolu kiminle bulacağım?' }] },
};
export const endings = {
  endKuzey: { title: 'Kuzey', paragraphs: ['Pusula göğe yükseldi. Yolunu kaybeden herkes artık ona bakıyor.', 'Ada her gece yukarı bakıp yol soruyor. Cevabı hâlâ biraz alaycı.'] },
  endPusula: { title: 'Pusula', paragraphs: ['Pusula kaldı. İlk iş olarak "Sağa dön," dedi.', 'Ada sola döndü. İkisi de çok mutluydu.'] },
};
export const comms = {
  81: { 0: [p('Üstünde simge taşıyan düşman bonus bırakır. Kristal kabukları onunla kır.')] },
  82: { 0: [p('Duvarlar geliyor. Boşluktan geç, duvara değme.')] },
  84: { 0: [p('Mercek seni ince çizgiyle işaretler. Çizgiden çekil.')] },
  86: { 0: [p('Mürekkep yaratığı arkasında damla bırakır. Damlalar bir süre asılı kalır.')] },
  92: { 0: [p('Bu duvarlar taş. Kırılan tuğlaları vur, yol aç.')] },
  96: { 0: [p('Zaman takılıyor. Duran mermiler birazdan yeniden hareket edecek.')] },
  97: { 0: [p('Kapılar açılıp kapanıyor. Acele etme, açılınca geç.')] },
  101: { 0: [p('Yanındayım. Bu kez gerçekten.')] },
};
export const bossLines = { haritaci: [null, null, [p('Ben eşya değilim!')]] };
export const codex = [['kagitejder', 'Biri onu katlamış, sonra açmayı unutmuş.'], ['karakalem', 'Ucu hiç bitmiyor. Çizdiği her şey gerçek oluyor.'], ['heykel', 'Şehir battıktan sonra da nöbeti bırakmamış.'], ['geceyarisi', 'Hep on ikiyi gösteriyor. Yanlış saat bile değil, inatçı saat.'], ['ikizkutup', 'İki yarısı birbirini hiç sevmemiş. Ayrılamıyorlar da.'], ['dokumaci', 'Yıldızların yerini ağına işliyor. En güzel harita onunki.'], ['kutucu', 'Kolunu çevirip bekledim. Beklemesem daha iyiydi.'], ['haritaci', 'Pusula\'yı yapan usta. Her yerin haritasını çizdi, kendi evininkini kaybetti.']];
