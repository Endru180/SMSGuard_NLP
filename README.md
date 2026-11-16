# SMS-Guard 🛡️

**Final Project — Natural Language Processing (COMP6885001)**
BINUS Global Class, Semester 5

## Ide Proyek (Singkat)

Penipuan berbasis SMS/WhatsApp (smishing) marak di Indonesia — modus kurir palsu, undian palsu, pinjaman online ilegal, phishing OTP, dll. Penipu sering menyamarkan kata-kata mencurigakan (misal "PENIPUAN" ditulis "P3N1PUAN", obfuscation) supaya lolos dari filter otomatis.

**SMS-Guard** adalah sistem yang mengklasifikasikan SMS/WhatsApp ke dalam 3 kategori — **Normal**, **Penipuan**, atau **Promosi** — yang secara khusus dirancang tetap akurat meskipun pesannya sudah "disamarkan" (obfuscation handling).

**Pendekatan teknis**: machine learning klasik (Naive Bayes, SVM, Random Forest) sebagai fokus utama, dibandingkan dengan IndoBERT (pretrained model) sebagai eksperimen pembanding. Struktur eksperimen: `Baseline → E1 (obfuscation handling) → E2 (perbandingan model klasik) → E3 (IndoBERT)`.

## Struktur Folder

| Folder | Isi & Kegunaan |
|---|---|
| `dataset/` | Dataset mentah (`dataset_sms_spam_v2.csv`) dan obfuscated test set sintetis yang kita buat sendiri untuk ablation study |
| `notebooks/` | Notebook Jupyter (`.ipynb`) untuk eksperimen — preprocessing, training, evaluasi Baseline s/d E3 |
| `src/` | Kode Python (`.py`) yang sudah rapi & reusable — obfuscation injector, pipeline preprocessing, fungsi evaluasi |
| `documentations/` | SRD, draft Technical Report, dan dokumen requirement dari dosen |

## Dataset
[SMS Spam Bahasa Indonesia](https://gist.github.com/agtbaskara/a1a7017027cc1df9d35cf06e1e5575b7) — 1.143 baris, 3 label (normal/penipuan/promosi), lisensi Creative Commons.

## Initialization
1. Make a venv file ('python -m venv .venv')
2. Activate the venv ('.\.venv\Scripts\Activate.ps1')
3. Download dependencies ('pip install -r requirements.txt')