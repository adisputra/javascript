// Seri video Teman Belajar (sumber: sheet "Status Video Teman Belajar", per 26 Nov 2026).
// Isi `youtube` dengan ID video YouTube (bagian setelah "v=" atau "/shorts/") agar video tertanam.
// Selama kosong, kartu video menautkan ke kanal YouTube.

const video = [
  { no: '01', seri: 'Seri bernomor', judul: 'Jiritsu vs Jiritsu', jp: '自立 と 自律', artikel: 'martabat-dan-hak-asasi', kotoba: ['自立', '自律'], youtube: '' },
  { no: '02', seri: 'Seri bernomor', judul: 'Jiritsu Seikatsu (hidup mandiri)', jp: '自立生活', artikel: 'martabat-dan-hak-asasi', kotoba: ['自立', '自己決定'], youtube: '' },
  { no: '03', seri: 'Seri bernomor', judul: 'Normalisasi', jp: 'ノーマライゼーション', artikel: 'martabat-dan-hak-asasi', kotoba: ['ノーマライゼーション'], youtube: '' },
  { no: '04', seri: 'Seri bernomor', judul: 'Barrier Free vs Universal Design', jp: 'バリアフリー と ユニバーサルデザイン', artikel: 'martabat-dan-hak-asasi', kotoba: ['バリアフリー', 'ユニバーサルデザイン'], youtube: '' },
  { no: '05', seri: 'Seri bernomor', judul: 'Sejarah hak penyandang disabilitas', jp: '障害者の権利の歴史', artikel: 'martabat-dan-hak-asasi', kotoba: ['合理的配慮'], youtube: '' },
  { no: '06', seri: 'Seri bernomor', judul: 'Pasal 25 UUD Jepang, hak hidup', jp: '憲法第25条・生存権', artikel: 'martabat-dan-hak-asasi', kotoba: ['生存権'], youtube: '' },
  { no: '07', seri: 'Seri bernomor', judul: 'Kaigo Hoken 1: siapa pesertanya', jp: '介護保険①被保険者', artikel: null, kotoba: ['介護保険', '第1号被保険者', '第2号被保険者'], youtube: '' },
  { no: 'A1', seri: 'Seri animasi', judul: 'Kenri yōgo (perlindungan hak)', jp: '権利擁護', artikel: 'perwalian-dan-perlindungan-hak', kotoba: ['権利擁護', '成年後見制度'], youtube: '' },
  { no: 'A2', seri: 'Seri animasi', judul: 'Kekerasan terhadap lansia', jp: '高齢者虐待', artikel: 'kekerasan-terhadap-lansia-dan-disabilitas', kotoba: ['虐待', '身体的虐待'], youtube: '' },
  { no: 'A3', seri: 'Seri animasi', judul: 'Kekerasan terhadap lansia: kewajiban melapor', jp: '高齢者虐待の通報', artikel: 'kekerasan-terhadap-lansia-dan-disabilitas', kotoba: ['通報', '市町村'], youtube: '' },
  { no: 'A4', seri: 'Seri animasi', judul: 'Data kekerasan terhadap lansia 2024', jp: '高齢者虐待のデータ（2024）', artikel: 'kekerasan-terhadap-lansia-dan-disabilitas', kotoba: ['虐待'], youtube: '' },
  { no: 'A5', seri: 'Seri animasi', judul: 'Kekerasan terhadap penyandang disabilitas', jp: '障害者虐待', artikel: 'kekerasan-terhadap-lansia-dan-disabilitas', kotoba: ['障害者', '虐待'], youtube: '' },
  { no: 'A6', seri: 'Seri animasi', judul: 'Data kekerasan terhadap penyandang disabilitas 2024', jp: '障害者虐待のデータ（2024）', artikel: 'kekerasan-terhadap-lansia-dan-disabilitas', kotoba: ['障害者'], youtube: '' },
];

module.exports = { video };
