// Meetrion masaüstü uygulaması — Tauri kabuğu.
// Tüm iş mantığı ve arayüz React tarafında (src/) çalışır; bu dosya sadece
// yerel bir pencere açıp içine web uygulamasını yükler. Firebase ile
// senkronizasyon doğrudan internet üzerinden (aynı web sürümündeki gibi)
// çalışmaya devam eder.
//
// Bu dosyaya eklenen kısım: otomatik güncelleme (updater) ve, yeni sürüm
// kurulduktan sonra uygulamayı yeniden başlatabilmek için (process) eklentileri.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .run(tauri::generate_context!())
        .expect("Meetrion başlatılırken hata oluştu");
}
