# Hidayat POS — React JS (Siap Deploy GitHub Pages: `HPP`)

Repository: `https://github.com/ayatulhidayat77-cloud/HPP/`  
URL Live GitHub Pages: `https://ayatulhidayat77-cloud.github.io/HPP/`

## Cara Deploy Cepat ke GitHub Pages
1. Buka `Settings` → `Pages` pada repository `HPP`, lalu ubah **Source** menjadi **GitHub Actions**.
2. Ekstrak folder `HPP`, lalu jalankan perintah berikut di terminal:
```bash
cd HPP
git init
git add .
git commit -m "Deploy Hidayat POS React JS"
git branch -M main
git remote add origin https://github.com/ayatulhidayat77-cloud/HPP.git
git push -u origin main
```
3. Tunggu workflow di tab **Actions** selesai (centang hijau), lalu buka `https://ayatulhidayat77-cloud.github.io/HPP/`.
