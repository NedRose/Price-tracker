# 🏷️ Price Tracker — Sledovač cien

[![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-green.svg)](https://fastapi.tiangolo.com/)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0+-red.svg)](https://www.sqlalchemy.org/)
[![Status](https://img.shields.io/badge/Status-MVP-orange.svg)]()

---

## 📖 Názov projektu / Project Name

**Price Tracker** — Univerzálny automatizovaný sledovač cien tovarov z e-shopov

---

## 📝 Krátky opis / Short Description

**SK:** Webová služba v Pythone, ktorá automaticky sleduje ceny ľubovoľných produktov na internete. Používateľ zadá URL stránky a CSS selektor pre cenu — systém ju pravidelne scrapuje, uchováva historiu cien v databáze a poskytuje prehľad cez webový dashboard aj príkazový riadok.

**EN:** A Python-based web service that automatically monitors prices of any products online. The user provides a product page URL and CSS selector — the system periodically scrapes the price, stores the history in a database, and provides an overview via a web dashboard and CLI.

---

## 🎯 Čo rieši projekt / Problem Statement

Ceny na e-shopoch sa menia dynamicky a bežný spotrebiteľ nemá spôsob, ako dlhodobejšie sledovať cenový vývoj konkrétneho tovaru. Existujúce riešenia sú buď platené, viazané na jeden obchod, alebo vyžadujú manuálne overovanie. Tento projekt rieši problém automatizovaného, univerzálneho a bezplatného monitorovania cien z ľubovoľného webu.

---

## ✅ Aktuálne funkcie / Current Features (MVP)

- **Scraping cien** z ľubovoľnej webstránky pomocou CSS selektora (HTTPX + BeautifulSoup4)
- **Ukladanie histórie cien** do SQLite databázy (SQLAlchemy ORM)
- **REST API** pre správu produktov (GET, POST, DELETE) a spúšťanie scrapingu (FastAPI)
- **CLI rozhranie** — príkazy `list`, `add`, `scrape`, `test`, `server` (argparse)
- **Webový dashboard** — základné Single Page rozhranie (HTML/CSS/JS)
- **Parser cien** — podpora formátov `€12.99`, `12,99 €`, `1 234,56 Kč`, `£51.77`

---

## 🔮 Plánované funkcie / Planned Features

- Automatický periodický scraping na pozadí (APScheduler) — **v implementácii**
- Dátová analýza cenových trendov pomocou `pandas` — min, max, priemer, trend
- Generovanie grafov cenového vývoja cez `matplotlib`
- Notifikácie pri dosiahnutí cieľovej ceny (webové upozornenia)
- Rozšírenie webového dashboardu — grafy, filtrovanie, modálne okno s detailmi
- PDF dokumentácia projektu

---

## 🛠️ Technologické oblasti / Technology Areas

| # | Oblasť | Knižnice | Dôvod použitia |
|---|--------|----------|----------------|
| 1 | **Web Scraping** | `httpx`, `BeautifulSoup4` | Asynchrónne sťahovanie HTML a extrakcia cien pomocou CSS selektorov — jadro celej aplikácie |
| 2 | **Databázy (ORM)** | `SQLAlchemy 2.0`, `SQLite` | Persistentné uchovávanie produktov a histórie cien, parametrizované SQL dotazy cez ORM |
| 3 | **Web Backend (API)** | `FastAPI`, `Pydantic`, `Uvicorn` | Asynchrónne REST API pre frontend aj externé nástroje, automatická validácia dát, Swagger UI |
| 4 | **Dátová veda** *(plánované)* | `pandas`, `matplotlib` | Analýza trendu cien, výpočet štatistík, vizualizácia grafov histórie |
| 5 | **Skriptovanie & CLI** | `argparse`, `APScheduler` | Automatizácia scrapingu na pozadí, CLI pre pokročilých používateľov |

---

## 🚀 Ako spustiť MVP / How to Run

### Požiadavky / Requirements
- Python 3.11+
- Git

### Inštalácia / Installation

```bash
# 1. Prejdite do priečinka projektu
cd price-tracker

# 2. Nainštalujte závislosti
pip install -r requirements.txt

# 3. (Voliteľné) Skopírujte konfiguráciu
copy .env.example .env
```

### Spustenie / Running

```bash
# Spustenie webového servera (dashboard na http://127.0.0.1:8000)
python -m src server

# Pridanie prvého tovaru na sledovanie
python -m src add "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html" "p.price_color" --name "Testovacia kniha" --target 50.0 --currency "£"

# Zoznam sledovaných tovarov
python -m src list

# Otestovanie scrapovania (bez uloženia)
python -m src test "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html" "p.price_color"

# Manuálne spustenie scrapovania
python -m src scrape

# Spustenie testov
python -m pytest tests/ -v
```

---

## 📁 Štruktúra projektu / Project Structure

```
price-tracker/
├── src/
│   ├── main.py          # CLI vstupný bod (argparse)
│   ├── config.py        # Konfigurácia (.env)
│   ├── scraper/         # Scraping engine (HTTPX + BS4)
│   ├── database/        # SQLAlchemy modely + repository
│   ├── api/             # FastAPI aplikácia + routes
│   └── analysis/        # pandas + matplotlib (v implementácii)
├── frontend/            # Web dashboard (HTML/CSS/JS)
├── tests/               # pytest testy
├── docs/                # Dokumentácia
├── requirements.txt
└── README.md
```

---

## 🔄 Čo zostáva do finálnej verzie / What Remains Until Final

| Komponent | Stav MVP | Plán do finále |
|-----------|----------|----------------|
| Web Scraping engine | ✅ Hotové | Rozšíriť o retry logiku a viac User-Agent |
| SQLAlchemy DB + ORM | ✅ Hotové | Pridať migrácie (alembic) |
| FastAPI REST API | ✅ Základné CRUD | Pridať filtrovanie, stránkovanie |
| CLI rozhranie | ✅ Hotové | — |
| APScheduler (cron) | 🔄 V implementácii | Dokončiť a otestovať |
| pandas analýza trendov | ❌ Plánované | Implementovať v plnom rozsahu |
| matplotlib grafy | ❌ Plánované | PNG export a zobrazenie v dashboarde |
| Web Dashboard | 🔄 Základná verzia | Rozšíriť o grafy, filtrovanie, modaly |
| Automatizované testy | ✅ 26 testov (100%) | Pridať integračné testy |
| PDF dokumentácia | ❌ Plánované | Vytvoriť pomocou ReportLab |

---

## 👤 Autor / Author

- Predmet: Programovanie v Pythone
- Akademický rok: 2025/2026
