# 🏷️ Price Tracker

**Študent:** Yaroslav Zadarnovskyi  
**Predmet:** Programovanie v Pythone (TUKE FEI) — Míľnik 1 (MVP)  

Automatizovane sleduje ceny tovarov na e-shopoch a prehľadne zobrazuje ich vývoj.

---

## Krátky popis / Short description

Webová a CLI aplikácia v Pythone na automatické sledovanie a archiváciu cien tovarov z ľubovoľných e-shopov. Stačí zadať odkaz na produkt a CSS selektor ceny — systém tovar pravidelne kontroluje, zaznamenáva históriu do SQLite databázy a zobrazuje interaktívne grafy a štatistiky.

---

## Čo projekt rieši / Problem being solved

Už netreba každý deň manuálne otvárať desiatky záložiek v prehliadači a kontrolovať, či zlacnel požadovaný tovar.  
Existujúce porovnávače cien (ako Heureka) navyše pokrývajú iba obchody, ktoré im platia. **Price Tracker** funguje univerzálne na akomkoľvek webe: pridáš produkt, nastavíš cieľovú sumu a systém vývoj sleduje sám.

---

## Aktuálne funkcie / Current functionality (Čo už funguje v MVP)

- ➕ **Pridanie tovaru** — podľa URL adresy a CSS selektora (s voliteľným názvom a cieľovou cenou)
- 🔍 **Okamžitá kontrola cien** — tlačidlo «Skontrolovať» pre jeden tovar alebo «Aktualizovať všetko»
- 📋 **Prehľad sledovaných tovarov** — prepínanie medzi modernými kartami a kompaktnou tabuľkou
- 📈 **Graf a história cien** — interaktívny SVG graf, prehľad min / max / priemernej ceny a tabuľka zmien (▲ / ▼)
- 🧪 **Sandbox (Test parsovania)** — rýchle otestovanie selektora bez ukladania do databázy (s hotovými ukážkami pre Alza, BooksToScrape, Heureka, Nay)
- ⏸ **Pozastavenie a obnovenie** — možnosť dočasne pozastaviť sledovanie bez zmazania histórie
- 🗑 **Zmazanie tovaru** — trvalé odstránenie tovaru aj so všetkými záznamami
- 🤖 **Automatická kontrola na pozadí** — plánovač (APScheduler) každých 60 minút na pozadí overí všetky aktívne produkty
- 💻 **Plnohodnotné CLI rozhranie** — ovládanie cez terminál (`server`, `add`, `list`, `test`, `scrape`)
- 🧪 **Automatické testy** — sada testov v `pytest` pre parser a extrakciu cien

---

## Plánované funkcie / Planned functionality (Čo sa plánuje do finále)

- 📲 **Upozornenia (Telegram / E-mail)** — odoslanie správy, keď cena klesne na alebo pod cieľovú sumu
- 📊 **Dátová analýza cez pandas** — analýza trendov, volatility cien a odhaľovanie umelých zliav
- 📉 **Export grafov do PNG cez matplotlib** — generovanie statických grafov na stiahnutie
- 📁 **Export dát (CSV / JSON)** — možnosť stiahnuť kompletnú históriu cien
- 🌐 **Podpora pre JavaScript weby** — integrácia Playwright pre stránky s dynamickým vykresľovaním
- 📑 **Technická PDF dokumentácia** — finálna semestrálna dokumentácia (10–15 strán)

---

## Použité alebo plánované technologické oblasti / Used or planned technology areas

| Oblasť | Použité / plánované knižnice | Využitie v projekte |
|---|---|---|
| **Web Scraping** | `httpx` + `BeautifulSoup4` | Asynchrónne sťahovanie HTML s hlavičkami prehliadača a extrakcia cien cez CSS selektory *(v MVP)* |
| **Web Backend (API)** | `FastAPI` + `Pydantic` + `Uvicorn` | REST API endpointy pre produkty, ceny, testovací sandbox a Swagger dokumentácia *(v MVP)* |
| **Databázy** | `SQLite` + `SQLAlchemy 2.0` | ORM modely (`Product`, `PriceRecord`, `ScrapeLog`), uchovávanie histórie a kaskádové mazanie *(v MVP)* |
| **Automatizácia & CLI** | `argparse` + `APScheduler` | Ovládanie z príkazového riadka a periodická kontrola cien na pozadí servera *(v MVP)* |
| **Používateľské rozhranie** | `HTML5` + `CSS3` + `Vanilla JS` | Moderný tmavý dashboard (SPA), vyhľadávanie, filtre a interaktívne vektorové SVG grafy *(v MVP)* |
| **Dátová veda** *(v pláne)* | `pandas` + `matplotlib` | Analýza cenových trendov a generovanie grafov do PNG *(plán do finále)* |

---

## Postup spustenia aktuálneho MVP / How to run the current MVP

### 1. Inštalácia závislostí

```bash
# Prejdite do priečinka projektu:
cd price-tracker

# Nainštalujte potrebné knižnice:
pip install -r requirements.txt
```

### 2. Spustenie webového dashboardu

```bash
python -m src server
```

Otvorte v prehliadači:
- 🌐 **Webový Dashboard:** [http://127.0.0.1:8000](http://127.0.0.1:8000)
- 📑 **Swagger API dokumentácia:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 3. Použitie cez príkazový riadok (CLI)

Projekt sa dá plne ovládať aj z terminálu bez spustenia webového prehliadača:

```bash
# 1. Pridanie nového tovaru na sledovanie:
python -m src add "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html" "p.price_color" --name "A Light in the Attic" --target 50.0 --currency "£"

# 2. Prehľad všetkých sledovaných tovarov:
python -m src list

# 3. Otestovanie selektora bez uloženia do databázy:
python -m src test "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html" "p.price_color"

# 4. Jednorazové overenie cien všetkých tovarov:
python -m src scrape

# 5. Spustenie testov:
python -m pytest tests/ -v
```

---

> 💡 **Čo je to CSS selektor a ako ho nájsť?**  
> CSS selektor je značka prvku na stránke (napr. `p.price_color` alebo `.price-box__price`), ktorá určuje, kde sa nachádza cena.  
> Nájdete ho jednoducho: v prehliadači kliknite pravým tlačidlom myši na cenu tovaru → **Preskúmať položku (Inspect)** → v HTML kóde kliknite pravým na zvýraznený prvok → **Kopírovať (Copy)** → **Kopírovať selektor (Copy selector)**.
