// Basit, bağımlılıksız CSV dışa aktarma yardımcı fonksiyonu.
// jsPDF/SheetJS gibi ek paket gerektirmez, tamamen ücretsizdir.

function escapeCsvValue(value) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes("\n") || str.includes('"')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * rows: [{ Sütun1: değer, Sütun2: değer }, ...]
 * Anahtar isimleri otomatik olarak başlık satırı olur.
 */
export function exportToCsv(filename, rows) {
  if (!rows || rows.length === 0) {
    alert("Dışa aktarılacak veri bulunamadı.");
    return;
  }
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.map(escapeCsvValue).join(","),
    ...rows.map((row) => headers.map((h) => escapeCsvValue(row[h])).join(",")),
  ];
  // Excel'in Türkçe karakterleri doğru okuması için BOM ekleniyor.
  const csvContent = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
