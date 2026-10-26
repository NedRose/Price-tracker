# 🏷️ Price Tracker — Univerzálny automatizovaný sledovač cien tovarov

**Študent:** Yaroslav Zadarnovskyi  
**Predmet:** Programovanie v Pythone (TUKE FEI)  
**Akademický rok:** 2025/2026  
**Míľnik:** Míľnik 1 — MVP (Minimálny funkčný produkt)  

[![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-green.svg)](https://fastapi.tiangolo.com/)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0+-red.svg)](https://www.sqlalchemy.org/)
[![Tests](https://img.shields.io/badge/Tests-8%20passed-brightgreen.svg)]()
[![Status](https://img.shields.io/badge/Status-Milestone%201%20MVP-orange.svg)]()

---

## 📖 Názov projektu / Project title

**Price Tracker** — Univerzálny automatizovaný systém na sledovanie, archiváciu a analýzu cien tovarov z internetových obchodov.

---

## 📝 Krátky popis / Short description

**SK:**  
Webová a CLI aplikácia v jazyku Python, ktorá automatizovane monitoruje a zaznamenáva vývoj cien produktov na ľubovoľných e-shopoch. Používateľ zadá URL adresu tovaru a CSS selektor pre cenovku — systém v pravidelných intervaloch na pozadí (alebo na vyžiadanie) asynchrónne sťahuje HTML obsah stránky, extrahuje a normalizuje číselnú cenu, ukladá históriu do relačnej databázy a poskytuje prehľadný moderný webový dashboard so štatistikami, interaktívnym vektorovým grafom a správou cieľových cien.

**EN:**  
A Python web and CLI application designed to automatically track and analyze price changes of products across any e-commerce websites. The user provides a product page URL and a target CSS selector — the system periodically (or on demand) asynchronously fetches the HTML markup, extracts and normalizes the price and currency, archives the history in a relational database, and renders a clean, modern web dashboard with statistics, vector SVG charts, and target price monitoring.

---

## 🎯 Čo projekt rieši / Problem being solved

Ceny tovarov na internetových obchodoch (Alza, Nay, Heureka, špecializované kníhkupectvá či zahraničné e-shopy) sa dynamicky menia v závislosti od dopytu, sezónnych výpredajov či zľavových kampaní. Bežný spotrebiteľ nemá jednoduchý, nezávislý a bezplatný nástroj na dlhodobé sledovanie cenového vývoja konkrétneho produktu:

1. **Obmedzenia existujúcich porovnávačov:** Služby ako Heureka pokrývajú iba zapojených partnerov a neumožňujú sledovať individuálne zahraničné stránky alebo menšie špecializované e-shopy.
2. **Časová náročnosť manuálnej kontroly:** Manuálne otváranie desiatok záložiek každý deň je neefektívne a používateľ ľahko premešká krátkodobú zľavu.
3. **Chýbajúca evidencia histórie:** Spotrebiteľ často nevie posúdiť, či je „akciová cena“ skutočnou zľavou oproti minulým týždňom.

**Price Tracker** rieši tento problém univerzálnym spôsobom: pomocou CSS selektorov umožňuje sledovať akúkoľvek webovú stránku bez nutnosti integrácie špecifického proprietárneho API daného obchodu. Systém zabezpečuje automatizovaný zber dát, ukladanie časových radov cien, vyhodnocovanie dosiahnutia cieľovej ceny a prehľadnú vizualizáciu.

---

## ⚙️ Aktuálne funkcie / Current functionality (Milestone 1 — MVP)

V rámci prvého míľnika (MVP) je vytvorené plne spustiteľné a otestované riešenie spájajúce backend, databázu, scraping engine, CLI rozhranie aj webový dashboard:

* **Asynchrónny Web Scraping Engine:**
  * Sťahovanie webových stránok cez asynchrónneho klienta `HTTPX` (`AsyncClient`) s emuláciou reálnych hlavičiek prehliadača (User-Agent, Accept, Sec-Ch-Ua) na predchádzanie blokovaniu.
  * Parsovanie DOM stromu a vyhľadanie prvku ceny pomocou `BeautifulSoup4` cez štandardné CSS selektory.
  * Robustná extrakcia a normalizácia cien z rôznych medzinárodných formátov (`€12.99`, `12,99 €`, `1 234,56 Kč`, `£51.77`, `1099.00 €`), vrátane automatickej detekcie symbolu meny (`€`, `£`, `$`, `Kč`).
* **Relačná databáza a dátová vrstva:**
  * Návrh schémy v `SQLite` s využitím `SQLAlchemy 2.0` ORM.
  * Modely:
    * `Product` — URL, CSS selektor, názov, cieľová cena, mena, stav aktivity, časové značky.
    * `PriceRecord` — časovo označený historický záznam každej nameranej ceny (vzťah One-to-Many k produktu, kaskádové mazanie).
    * `ScrapeLog` — auditný záznam o úspechu/chybe overenia, chybovej hláške a dobe odozvy v milisekundách.
  * Architektúra oddelených repozitárov (`ProductRepository`, `PriceRepository`, `ScrapeLogRepository`) s parametrizovanými SQL dopytmi.
* **REST API na báze FastAPI:**
  * Endpoints pre produkty: zoznam tovarov (`GET /api/products`), pridanie nového tovaru (`POST /api/products`), zmazanie (`DELETE /api/products/{id}`), zmena stavu aktívne/pozastavené (`POST /api/products/{id}/toggle`).
  * Endpoints pre scraping: okamžitá kontrola konkrétneho tovaru (`POST /api/scrape/{id}`), hromadné overenie všetkých aktívnych tovarov (`POST /api/scrape/all`).
  * Sandbox testovací endpoint (`POST /api/scrape/test`) — otestovanie platnosti URL a CSS selektora bez uloženia do databázy s vrátením extrahovanej ceny, surového textu a odozvy v ms.
  * História a analytika: výpis záznamov (`GET /api/products/{id}/prices`), štatistické metriky (`GET /api/products/{id}/analytics` — min, max, priemer, smer a percento trendu).
  * Automatická interaktívna dokumentácia OpenAPI (Swagger UI) na `/docs`.
* **Automatizácia a periodický scraping na pozadí:**
  * Integrovaný plánovač `APScheduler` (`AsyncIOScheduler`), ktorý štartuje v rámci životného cyklu aplikácie (FastAPI lifespan).
  * V konfigurovateľnom intervale (predvolene každých 60 minút) automaticky na pozadí prechádza všetky aktívne tovary, sťahuje aktuálne ceny a ukladá zmeny.
* **Plnohodnotné CLI rozhranie (`argparse`):**
  * Spustenie servera: `python -m src server`
  * Pridanie produktu: `python -m src add <url> <selector> --name ... --target ...`
  * Prehľad produktov v konzolovej tabuľke: `python -m src list`
  * Manuálne spustenie scrapingu: `python -m src scrape`
  * Okamžitý test selektora v termináli: `python -m src test <url> <selector>`
* **Moderný Web Dashboard (Frontend):**
  * Responzívna Single Page Application bez externých kompilátorov (čisté HTML5, moderné CSS3, Vanilla JavaScript).
  * Tmavý dizajn v štýle vývojárskych nástrojov (Linear / GitHub Slate), bez rušivých umelých efektov.
  * Súhrnná lišta kľúčových metrik: celkový počet tovarov, počet aktívne monitorovaných položiek s percentom, dnešný počet overení, tovary pod cieľovou cenou.
  * Prepínanie zobrazenia: **Mriežka kariet** vs **Prehľadná tabuľka**.
  * Rýchle filtrovanie (Všetky, Aktívne, Pod cieľom, Pozastavené) a dynamické vyhľadávanie.
  * Interaktívny Sandbox panel na webe s predpripravenými príkladmi (BooksToScrape, Alza.sk, Heureka.sk, Nay.sk).
  * Modálne okno histórie produktu: vektorový **SVG graf (sparkline)** vývoja ceny, analytické ukazovatele (min, max, mean, trend) a tabuľka overení s farebným označením zmien (▲/▼).
  * Automatický tichý poll každých 30 sekúnd na synchronizáciu zmien z pozadia.
* **Testovanie:**
  * 8 jednotkových testov v `pytest` pre overenie správnosti parsovania rôznych formátov cien, prázdnych vstupov a textových reťazcov.

---

## 🔮 Plánované funkcie / Planned functionality (Finálna verzia)

Do finálneho odovzdania projektu (11.–13. týždeň semestra) je naplánované rozšírenie o nasledujúce moduly:

1. **Pokročilá dátová analýza (`pandas`):**
   * Agregácia cenových dát podľa dní/týždňov, výpočet volatility cien a pravdepodobnosti zliav.
   * Detekcia umelých zliav (porovnanie „zľavnenej“ ceny voči dlhodobému mediánu).
2. **Statická vizualizácia a export grafov (`matplotlib`):**
   * Backendové generovanie grafov histórie cien vo formáte PNG/SVG s možnosťou ich stiahnutia priamo z webu alebo cez API.
3. **Automatizované notifikácie pri dosiahnutí cieľovej ceny:**
   * Notifikačný servis odosielajúci e-mailové upozornenia (cez SMTP) alebo správu do Telegram kanála/bota, ak cena tovaru klesne na alebo pod hodnotu `target_price`.
4. **Export dát:**
   * Možnosť exportu celej histórie cien konkrétneho produktu do formátov CSV a JSON.
5. **Rozšírenie automatických integračných testov:**
   * Testovanie REST API endpointov cez `pytest` a `httpx.AsyncClient` / `TestClient`.
   * Testovanie ORM repozitára a životného cyklu plánovača.
6. **Technická a používateľská PDF dokumentácia:**
   * Kompletná záverečná správa (10–15 strán) vygenerovaná v súlade s požiadavkami predmetu.

---

## 🛠️ Použité alebo plánované technologické oblasti / Used or planned technology areas

Projekt spája **5 reálnych technologických oblastí** v Pythone, pričom každá rieši podstatnú časť aplikačnej logiky:

| # | Technologická oblasť | Použité knižnice / nástroje | Účel a význam v projekte |
|---|----------------------|-----------------------------|---------------------------|
| 1 | **Web Scraping & Extrakcia dát** | `httpx`, `BeautifulSoup4` | **Reálne použité v MVP.** Asynchrónne sťahovanie HTML štruktúry stránok z externých serverov, obchádzanie základných hlavičkových obmedzení a presné vyhľadávanie elementov s cenou pomocou CSS selektorov. |
| 2 | **Web Backend & REST API** | `FastAPI`, `Pydantic`, `Uvicorn` | **Reálne použité v MVP.** Asynchrónne backendové rozhranie, validácia prichádzajúcich dát pomocou Pydantic schém, obsluha CRUD operácií a interaktívna dokumentácia OpenAPI (Swagger). |
| 3 | **Databázy & ORM** | `SQLAlchemy 2.0`, `SQLite` | **Reálne použité v MVP.** Persistentné ukladanie sledovaných produktov, historických záznamov cien a auditných logov scrapingu. Využitie relačných väzieb (1:N), parametrizovaných SQL dopytov a repository vzoru. |
| 4 | **Skriptovanie, CLI & Automatizácia** | `argparse`, `APScheduler`, `python-dotenv` | **Reálne použité v MVP.** Plnohodnotné konzolové rozhranie na správu a testovanie systému bez webu. Spúšťanie periodických úloh na pozadí (`AsyncIOScheduler`) a centralizovaná konfigurácia prostredia. |
| 5 | **Používateľské rozhranie (Frontend)** | `HTML5`, `CSS3`, `Vanilla JS`, `SVG` | **Reálne použité v MVP.** Klientske rozhranie (Single Page Dashboard) komunikujúce s backendom cez asynchrónne `fetch` API, vykresľovanie interaktívnych vektorových grafov (SVG) a správa stavu bez ťažkých závislostí. |
| 6 | **Dátová veda a vizualizácia** *(plánované)* | `pandas`, `matplotlib` | **Plánované do finálnej verzie.** Štatistické vyhodnocovanie dlhodobých cenových radov, agregácie a generovanie statických grafov pre export. |

---

## 🚀 Postup spustenia aktuálneho MVP / How to run the current MVP

Aplikácia je navrhnutá tak, aby ju bolo možné bez problémov naklonovať a spustiť na ľubovoľnom operačnom systéme (Windows, Linux, macOS). Databáza SQLite sa inicializuje automaticky pri prvom štarte.

### 1. Systémové požiadavky
* **Python 3.11** alebo novší (odporúčaný Python 3.12)
* Správca balíčkov **pip**
* Nástroj **git**

---

### 2. Klonovanie repozitára a vytvorenie virtuálneho prostredia

```bash
# 1. Klonovanie repozitára
git clone https://git.kpi.fei.tuke.sk/python/2026/yaroslav-zadarnovskyi.git
cd yaroslav-zadarnovskyi

# 2. Vytvorenie virtuálneho prostredia
python -m venv venv

# 3. Aktivácia virtuálneho prostredia:
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# Windows (cmd.exe):
.\venv\Scripts\activate.bat
# Linux / macOS:
source venv/bin/activate
```

---

### 3. Inštalácia závislostí

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

---

### 4. Konfigurácia prostredia (voliteľné)

Projekt funguje okamžite s predvolenými nastaveniami. V prípade potreby zmeny portu, logovania alebo intervalu scrapingu skopírujte šablónu `.env.example`:

```bash
# Windows
copy .env.example .env

# Linux / macOS
cp .env.example .env
```

*Obsah `.env` súboru:*
```env
DATABASE_URL=sqlite:///data/prices.db
SCRAPE_INTERVAL_MINUTES=60
REQUEST_TIMEOUT_SECONDS=30
USER_AGENT=PriceTracker/1.0 (Educational Project)
HOST=127.0.0.1
PORT=8000
LOG_LEVEL=INFO
```

---

### 5. Spustenie aplikácie (Web Dashboard & API)

Spustite server pomocou príkazu:

```bash
python -m src server
```

Po spustení uvidíte v konzole:
```text
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:src.api.app:Starting Price Tracker...
INFO:src.database.session:Initializing database tables...
INFO:src.scraper.scheduler:Starting ScrapeScheduler with interval of 60 minutes...
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

Otvorte vo vašom webovom prehliadači:
* **Webový Dashboard:** 👉 **[http://127.0.0.1:8000](http://127.0.0.1:8000)**
* **Interaktívna Swagger API dokumentácia:** 👉 **[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)**

---

### 6. Použitie cez príkazový riadok (CLI)

Systém je plne ovládateľný aj priamo z terminálu bez spustenia webového prehliadača:

```bash
# Otestovanie scrapingu URL a selektora bez uloženia do databázy:
python -m src test "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html" "p.price_color"

# Pridanie nového tovaru na sledovanie:
python -m src add "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html" "p.price_color" --name "A Light in the Attic" --target 50.0 --currency "£"

# Zobrazenie formátovaného zoznamu sledovaných položiek:
python -m src list

# Jednorazové spustenie overenia všetkých aktívnych tovarov v databáze:
python -m src scrape
```

---

### 7. Spustenie automatizovaných testov

Overenie funkčnosti extraktora cien a parsera pomocou testovacieho frameworku `pytest`:

```bash
python -m pytest tests/ -v
```

Výstup testov:
```text
tests/test_scraper.py::test_extract_price_euro_format PASSED      [ 12%]
tests/test_scraper.py::test_extract_price_comma_decimal PASSED    [ 25%]
tests/test_scraper.py::test_extract_price_thousands PASSED        [ 37%]
tests/test_scraper.py::test_extract_price_czech_format PASSED     [ 50%]
tests/test_scraper.py::test_extract_price_plain_number PASSED     [ 62%]
tests/test_scraper.py::test_extract_price_no_price PASSED         [ 75%]
tests/test_scraper.py::test_extract_price_empty PASSED            [ 87%]
tests/test_scraper.py::test_extract_price_with_text PASSED        [100%]

============================== 8 passed in 0.04s ==============================
```

---

## 📁 Štruktúra projektu / Project structure

```text
price-tracker/
├── src/
│   ├── __init__.py
│   ├── __main__.py             # Podpora volania: python -m src
│   ├── main.py                 # CLI vstupný bod (argparse) a uvicorn runner
│   ├── config.py               # Načítanie nastavení z .env (dataclass Settings)
│   ├── api/                    # Webový backend (FastAPI)
│   │   ├── __init__.py
│   │   ├── app.py              # Konfigurácia FastAPI, lifespan a obsluha statických súborov
│   │   ├── schemas.py          # Pydantic modely pre validáciu vstupov a výstupov
│   │   └── routes/             # Jednotlivé API routery
│   │       ├── products.py     # CRUD operácie pre tovary
│   │       ├── prices.py       # História cien a štatistická analýza
│   │       └── scraping.py     # Spúšťanie a testovanie scrapingu
│   ├── database/               # Dátová vrstva (SQLAlchemy)
│   │   ├── __init__.py
│   │   ├── session.py          # Pripojenie k SQLite, engine a SessionLocal
│   │   ├── models.py           # ORM modely: Product, PriceRecord, ScrapeLog
│   │   └── repository.py       # Databázové repozitáre s parametrizovanými SQL dotazmi
│   └── scraper/                # Scraping jadro
│       ├── __init__.py
│       ├── engine.py           # Asynchrónny HTTPX sťahovač s hlavičkami a BS4
│       ├── selectors.py        # Extrakcia cien, regexy a normalizácia mien
│       └── scheduler.py        # APScheduler (AsyncIOScheduler) pre periodické úlohy
├── frontend/                   # Klientska Single Page Application
│   ├── index.html              # Štruktúra dashboardu, modalov a sandboxu
│   ├── style.css               # Moderný responzívny tmavý dizajn
│   └── app.js                  # Klientska logika, fetch API, SVG graf a auto-poll
├── tests/                      # Automatizované testy
│   └── test_scraper.py         # Testy parsovania cien, formátov a mien
├── data/                       # Adresár pre lokálnu SQLite databázu (vytvára sa automaticky)
│   └── prices.db
├── docs/                       # Dokumentácia k projektu
├── .env.example                # Šablóna konfiguračných premenných
├── .gitignore                  # Pravidlá ignorovania (venv, __pycache__, .env, *.db)
├── pyproject.toml              # Konfigurácia projektu a pytestu
├── requirements.txt            # Zoznam závislostí
└── README.md                   # Tento dokument
```

---

## 📚 Zdroje a použité nástroje / Resources and tools

* **Oficiálna dokumentácia:**
  * [FastAPI Documentation](https://fastapi.tiangolo.com/)
  * [SQLAlchemy 2.0 Unified Tutorial](https://docs.sqlalchemy.org/en/20/tutorial/)
  * [HTTPX Async Documentation](https://www.python-httpx.org/async/)
  * [BeautifulSoup 4 Guide](https://www.crummy.com/software/BeautifulSoup/bs4/doc/)
  * [APScheduler User Guide](https://apscheduler.readthedocs.io/)
* **Testovacie webové stránky:**
  * [Books to Scrape](https://books.toscrape.com/) — verejné tréningové prostredie pre web scraping.
* **AI a vývojárske nástroje:**
  * Projekt vznikol v rámci semestrálneho vývoja s využitím asistentov AI na konzultáciu architektúry, refaktorovanie frontendového kódu a návrh regexových pravidiel pre parsovanie rôznych formátov mien. Všetky architektonické rozhodnutia, kód a správanie aplikácie boli overené a otestované autorom.
