
(() => {
  const money = n => "Rp" + Math.round(Number(n)||0).toLocaleString("id-ID");
  const label = s => String(s ?? "").replaceAll("_"," ").replace(/\b\w/g, c=>c.toUpperCase());
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const form = document.querySelector('form[action="/cek/"], form[action="/cek"]');
  if (form) form.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(form), d = Object.fromEntries(fd.entries());
    const numeric = ["jangka_waktu","pokok","total","bunga","biaya_admin","biaya_layanan","denda"];
    numeric.forEach(k => d[k] = Number(d[k] || 0));
    if (!d.nama_platform?.trim()) return alert("Nama platform atau keterangan transaksi wajib diisi.");
    if (!Number.isInteger(d.jangka_waktu) || d.jangka_waktu<1 || d.jangka_waktu>600) return alert("Jangka waktu harus antara 1 sampai 600 bulan.");
    if (!Number.isInteger(d.pokok) || d.pokok<=0 || !Number.isInteger(d.total) || d.total<d.pokok) return alert("Periksa nominal pokok dan total pembayaran.");
    if (numeric.slice(3).some(k=>!Number.isInteger(d[k]) || d[k]<0)) return alert("Nominal komponen harus berupa angka rupiah bulat dan tidak negatif.");
    d.platform=d.nama_platform.trim(); delete d.nama_platform;
    sessionStorage.setItem("ribacheck-result", JSON.stringify(d));
    location.href="/hasil/";
  });

  const root = document.getElementById("result-root");
  if (!root) return;
  let d;
  try { d=JSON.parse(sessionStorage.getItem("ribacheck-result")||"null"); } catch {}
  if (!d) { root.innerHTML='<section class="page-head"><span class="eyebrow">HASIL PEMERIKSAAN</span><h1>Belum ada data pemeriksaan</h1><p>Silakan isi formulir terlebih dahulu.</p><a class="btn primary" href="/cek/">Mulai pemeriksaan</a></section>'; return; }

  const f=[], c=[]; let strongQ=false, strongDelay=false;
  const addF=(level,title,detail)=>f.push({level,title,detail});
  const addC=(title,detail)=>c.push({title,detail});
  const {pokok,total}=d, tambahan=total-pokok, persen=pokok?tambahan/pokok*100:0;
  const akad=d.jenis_akad;
  if(d.bunga>0){
    if(akad==="qardh"){addF("strong","Komponen bunga pada akad qardh",`Anda mencatat bunga ${money(d.bunga)}. Jika bunga ini diwajibkan sebagai keuntungan atas pinjaman qardh, karakteristiknya termasuk riba qardh dan bertentangan dengan prinsip pengembalian pokok dalam QS. Al-Baqarah ayat 278–279.`);strongQ=true;}
    else addC("Komponen yang disebut bunga perlu diperiksa berdasarkan akad",`Tercatat bunga ${money(d.bunga)}. Periksa substansi akad, dasar perhitungan, dan penerima manfaat. Ketentuan qardh tidak boleh diterapkan otomatis pada semua akad.`);
  }
  if(akad==="qardh"){
    if(d.tambahan_disyaratkan==="ya"&&d.manfaat_pemberi==="ya"){addF("strong","Tambahan disyaratkan dan menjadi manfaat pemberi pinjaman","Pada akad qardh, tambahan yang disyaratkan sebagai manfaat pemberi pinjaman merupakan indikator kuat riba qardh.");strongQ=true;}
    else if(d.tambahan_disyaratkan==="tidak_tahu"||d.manfaat_pemberi==="tidak_tahu")addC("Sifat tambahan pada akad qardh belum jelas","Periksa akad untuk memastikan apakah tambahan diwajibkan sejak awal dan siapa yang menerima manfaatnya.");
  } else if(["murabahah","ijarah","lainnya"].includes(akad)) addC("Akad memerlukan pemeriksaan tersendiri","Murabahah, ijarah, dan akad lainnya memiliki karakteristik berbeda dari qardh. Periksa objek akad, proses transaksi, harga atau ujrah, dan pelaksanaan akad berdasarkan ketentuan masing-masing.");
  else addC("Jenis akad belum diketahui","Tanpa mengetahui akad yang digunakan, status komponen pembayaran belum dapat dinilai secara memadai.");

  if(d.biaya_admin>0){
    if(d.dasar_admin==="pokok_waktu")addC("Biaya administrasi dihitung dari pokok atau waktu","Dasar tersebut perlu diteliti. Pastikan nominal mencerminkan kebutuhan administrasi yang nyata dan bukan tambahan keuntungan atas pinjaman.");
    else if(d.dasar_admin==="tidak_jelas")addC("Dasar biaya administrasi belum jelas","Minta rincian kebutuhan administrasi, dasar perhitungan, kewajaran biaya, dan bukti biaya yang mendasarinya.");
    else if(d.dasar_admin==="biaya_riil")addF("info","Biaya administrasi dinyatakan sebagai biaya riil","Biaya ini tidak otomatis riba apabila benar-benar berkaitan dengan kebutuhan administrasi, wajar, transparan, dan sesuai akad. Pernyataan biaya riil tetap perlu didukung rincian atau bukti.");
  }
  if(d.biaya_layanan>0){
    if(d.dasar_layanan==="pokok_waktu")addC("Biaya layanan dihitung berdasarkan pokok atau waktu","Periksa apakah terdapat jasa nyata yang diberikan. Biaya yang pada substansinya merupakan tambahan atas utang tidak dapat dibenarkan hanya dengan nama biaya layanan.");
    else if(d.dasar_layanan==="tidak_jelas")addC("Dasar biaya layanan belum jelas","Perlu diketahui jenis jasa, pihak yang memberikan jasa, dasar perhitungan, kewajaran, dan keterbukaan biaya sebelum akad.");
    else if(d.dasar_layanan==="jasa_nyata")addF("info","Biaya layanan dinyatakan sebagai imbalan jasa","Biaya dapat dibedakan dari bunga apabila jasa benar-benar diberikan, imbalan wajar dan transparan, serta sesuai akad (ujrah/ijarah). Pastikan biaya bukan keuntungan terselubung dari pinjaman.");
  }
  if(d.denda>0){
    if(d.penerima_denda==="pemberi"&&d.tujuan_denda==="keuntungan"){addC("Denda menjadi keuntungan pemberi pinjaman","Tambahan utang yang muncul karena penundaan pembayaran dan menjadi keuntungan pemberi pinjaman memiliki karakteristik riba nasi'ah/riba jahiliyah. Ini merupakan indikasi serius yang harus dicocokkan dengan akad dan ketentuan syariah.");strongDelay=true;}
    else if(d.tujuan_denda==="keuntungan")addC("Tujuan denda tercatat sebagai keuntungan","Pastikan siapa penerima manfaat denda. Tambahan karena keterlambatan tidak boleh disamarkan sebagai biaya atau keuntungan; periksa dasar akad dan ketentuan syariah.");
    if(d.dasar_tawidh==="tidak_ada"&&!["sosial","keuntungan"].includes(d.tujuan_denda))addC("Dasar denda belum diklasifikasikan","Periksa apakah denda merupakan sanksi ta'zir atau ganti rugi ta'widh. Keduanya memiliki syarat dan tujuan yang berbeda dalam proposal.");
    if(d.dasar_tawidh==="berdasarkan_waktu")addC("Ganti rugi dihitung berdasarkan lamanya keterlambatan","Ta'widh dalam proposal ditujukan untuk mengganti kerugian nyata, bukan tambahan keuntungan yang dihitung berdasarkan waktu keterlambatan. Periksa kembali dasar perhitungannya.");
    else if(d.dasar_tawidh==="kerugian_nyata"){
      if(d.bukti_kerugian==="ya"&&d.tujuan_denda==="biaya_riil")addF("info","Ta'widh dinyatakan berdasarkan kerugian nyata","Penggantian kerugian nyata dapat dibedakan dari tambahan keuntungan apabila kerugian benar-benar terjadi, dapat dirinci atau dibuktikan, dan penggantian tidak melampaui kerugian yang relevan.");
      else addC("Dasar ta'widh belum didukung informasi yang cukup","Pastikan kerugian benar-benar terjadi, dapat dirinci atau dibuktikan, dan pembayaran hanya mengganti kerugian nyata sesuai ketentuan ta'widh.");
    }
    if(d.tujuan_denda==="sosial"&&d.penerima_denda==="sosial"){
      if(d.kondisi_peminjam==="mampu_sengaja")addF("info","Denda diarahkan sebagai sanksi ta'zir untuk dana sosial","Pola ini sejalan dengan ketentuan sanksi bagi nasabah yang mampu tetapi sengaja menunda pembayaran, sepanjang dana tidak menjadi keuntungan pemberi pinjaman dan penerapannya sesuai Fatwa DSN-MUI Nomor 17/DSN-MUI/IX/2000.");
      else if(d.kondisi_peminjam==="tidak_mampu")addC("Kondisi peminjam tidak menunjukkan penundaan sengaja oleh pihak yang mampu","Proposal membedakan nasabah mampu yang sengaja menunda dari nasabah yang tidak mampu karena keadaan memaksa. Jangan menyimpulkan sanksi ta'zir dapat diterapkan tanpa memeriksa kondisi tersebut.");
      else addC("Kondisi peminjam untuk penerapan ta'zir belum diketahui","Periksa apakah peminjam sebenarnya mampu tetapi sengaja menunda. Fatwa DSN-MUI Nomor 17/DSN-MUI/IX/2000 menjadi rujukan untuk kondisi tersebut.");
    } else if(["tidak_tahu","lain"].includes(d.penerima_denda)||["tidak_tahu","lain"].includes(d.tujuan_denda))addC("Penerima atau tujuan denda belum jelas","Periksa siapa yang menerima dana denda, tujuan penggunaannya, dan dasar pengenaannya.");
    else if(!["sosial","biaya_riil","keuntungan"].includes(d.tujuan_denda))addC("Denda memerlukan pemeriksaan","Penilaian denda harus memperhatikan penyebab keterlambatan, kondisi peminjam, tujuan pembayaran, penerima dana, dan ketentuan fatwa yang relevan.");
  }
  if(d.akad_jelas!=="ya")addC("Dokumen atau ketentuan akad belum jelas","Periksa perjanjian, hak dan kewajiban para pihak, rincian biaya, serta ketentuan keterlambatan sebelum menarik kesimpulan.");
  if(tambahan>0){
    addF("info","Terdapat selisih antara pokok dan total pembayaran",`Selisih tercatat ${money(tambahan)} atau ${persen.toFixed(2)}% dari pokok pinjaman. Selisih bukan bukti tunggal riba; uraikan berdasarkan akad, dasar biaya, dan pihak penerima manfaat.`);
    const komponen=d.bunga+d.biaya_admin+d.biaya_layanan+d.denda;
    if(komponen<tambahan)addC("Sebagian selisih pembayaran belum terurai",`Selisih total lebih besar daripada komponen yang dirinci sebesar ${money(tambahan-komponen)}. Periksa biaya lain atau rincian yang belum dimasukkan.`);
    else if(komponen>tambahan)addC("Rincian komponen tidak cocok dengan total pembayaran",`Jumlah komponen yang dimasukkan lebih besar daripada selisih total sebesar ${money(komponen-tambahan)}. Periksa nominal atau kemungkinan penghitungan ganda.`);
  }
  let status,statusType,summary;
  if(strongQ){status="Indikasi kuat riba pada karakteristik yang dilaporkan";statusType="danger";summary="Data menunjukkan bunga atau tambahan yang disyaratkan dan menjadi manfaat pemberi pinjaman pada akad qardh. Cocokkan kembali dengan dokumen akad dan mintalah penilaian ahli syariah.";}
  else if(strongDelay||c.length){status="Memerlukan pemeriksaan lebih lanjut";statusType="warning";summary="Terdapat komponen atau informasi yang perlu ditelaah berdasarkan akad, penyebab, tujuan pembayaran, dan pihak penerima manfaat. Hasil ini belum dapat menyatakan transaksi bebas dari riba.";}
  else {status="Tidak ditemukan indikasi dari indikator yang diperiksa";statusType="success";summary="Berdasarkan jawaban yang dimasukkan, aturan pemeriksaan awal tidak menemukan indikator kuat. Hasil ini bukan pernyataan bahwa transaksi pasti halal atau bebas riba.";}

  const findingHtml = (x, cls) => `<article class="finding ${cls||x.level||"caution"}"><h3>${esc(x.title)}</h3><p>${esc(x.detail)}</p></article>`;
  root.innerHTML = `
    <section class="page-head"><span class="eyebrow">HASIL PEMERIKSAAN</span><h1>Ringkasan analisis transaksi</h1><p>Platform / keterangan: <strong>${esc(d.platform)}</strong></p></section>
    <section class="result-status ${statusType}"><span class="status-label">HASIL IDENTIFIKASI AWAL</span><h2>${esc(status)}</h2><p>${esc(summary)}</p></section>
    <section class="summary-grid">
      <article class="metric"><span>Pokok pinjaman</span><strong>${money(pokok)}</strong></article>
      <article class="metric"><span>Total pembayaran</span><strong>${money(total)}</strong></article>
      <article class="metric"><span>Selisih pembayaran</span><strong>${money(tambahan)}</strong></article>
      <article class="metric"><span>Persentase selisih</span><strong>${persen.toFixed(2)}%</strong></article>
    </section>
    <section class="content-card"><h2>Informasi komponen yang dimasukkan</h2><div class="detail-list">
      ${[["Jenis layanan",d.jenis_pinjaman],["Jenis akad",d.jenis_akad],["Jangka waktu",d.jangka_waktu+" bulan"],["Bunga",money(d.bunga)],["Biaya administrasi",money(d.biaya_admin)],["Biaya layanan",money(d.biaya_layanan)],["Denda",money(d.denda)],["Penerima denda",d.penerima_denda],["Tujuan denda",d.tujuan_denda],["Kondisi peminjam saat terlambat",d.kondisi_peminjam],["Dasar ta'widh",d.dasar_tawidh],["Bukti kerugian nyata",d.bukti_kerugian]].map(([a,b])=>`<div><span>${esc(a)}</span><b>${esc(typeof b==="string"&&b.includes("Rp")?b:label(b))}</b></div>`).join("")}
    </div></section>
    <section class="content-card"><h2>Temuan pemeriksaan</h2><p>Temuan disusun dengan mengacu pada prinsip QS. Al-Baqarah ayat 278–279, konsep qardh, serta ketentuan biaya, ta'zir, dan ta'widh dalam proposal.</p>${f.length?f.map(x=>findingHtml(x)).join(""):"<p>Tidak ada temuan khusus dari indikator yang tercatat.</p>"}</section>
    <section class="content-card"><h2>Hal yang perlu dikonfirmasi</h2>${c.length?c.map(x=>findingHtml(x,"caution")).join(""):"<p>Tidak ada informasi tambahan yang ditandai belum jelas. Tetap periksa dokumen akad secara menyeluruh.</p>"}</section>
    <section class="notice"><div class="notice-icon">!</div><div><b>Batasan hasil</b><p>Analisis didasarkan pada data yang Anda masukkan dan aturan pemeriksaan awal. Hasil bukan fatwa atau keputusan hukum. Sistem tidak memverifikasi kontrak, bukti biaya, atau aliran dana secara otomatis. Status transaksi perlu dinilai berdasarkan akad dan keseluruhan substansi oleh ahli yang kompeten. Kepatuhan pada regulasi OJK juga tidak otomatis membuktikan kesesuaian syariah.</p></div></section>
    <div class="hero-actions result-actions"><a class="btn primary" href="/cek/">Periksa transaksi lain</a><a class="btn secondary" href="/landasan/">Baca landasan syariah</a></div>`;
})();
