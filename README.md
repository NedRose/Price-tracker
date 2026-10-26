# 🏷️ Price Tracker

**Študent:** Yaroslav Zadarnovskyi  
**Predmet:** Programovanie v Pythone - Fakulta elektrotechniky a informatiky TUKE  
**Akademický rok:** 2026/2027
**Etapa:** Milestone 1 - MVP (6. týždeň semestra, 30 bodov)  

Automatizovaný systém na sledovanie, archiváciu a analýzu cien tovarov z e-shopov s webovým dashboardom a CLI.

---

## Krátky popis / Short description

**Price Tracker** je modulárna webová a konzolová (CLI) aplikácia v jazyku Python, ktorá automatizovane monitoruje cenový vývoj tovarov na internetových obchodoch. Používateľ zadá odkaz na produkt a CSS selektor pre cenovku - systém v pravidelných intervaloch na pozadí (alebo na vyžiadanie) asynchrónne sťahuje HTML stránku, extrahuje a normalizuje cenu, ukladá históriu do SQLite databázy a prehľadne ju vizualizuje cez webový dashboard so štatistikami a interaktívnymi grafmi.

---

## Čo projekt rieši / Problem being solved

Ceny tovarov na e-shopoch (Alza, Nay, Heureka, špecializované kníhkupectvá či zahraničné e-shopy) sa dynamicky menia v závislosti od dopytu, sezónnych výpredajov a marketingových zliav. Bežný spotrebiteľ naráža na tri zásadné problémy:

1. **Časová náročnosť:** Manuálne otváranie a overovanie desiatok záložiek každý deň je neefektívne a človek ľahko premešká krátkodobú zľavu.
2. **Obmedzenia agregátorov:** Existujúce porovnávače cien (ako Heureka) pokrývajú iba zapojené komerčné e-shopy a nedokážu sledovať špecifické zahraničné stránky alebo menšie obchody.
3. **Falošné akcie:** Zákazník bez histórie cien nevie posúdiť, či je „akciová cena“ skutočnou zľavou oproti minulým týždňom.

**Cieľ projektu:** Poskytnúť univerzálny, nezávislý a bezplatný nástroj, ktorý pomocou CSS selektorov dokáže sledovať akýkoľvek verejne dostupný e-shop, zaznamenávať reálnu históriu cien a včas upozorniť na dosiahnutie želanej ceny.

---

## Aktuálne funkcie / Current functionality (Milestone 1 - MVP)

V rámci prvej funkčnej verzie (MVP) je vytvorený kompletne spustiteľný projekt spájajúci backend, relačnú databázu, scraping engine, plánovač, CLI aj webové rozhranie:

- ➕ **Pridanie tovaru** - zadanie URL adresy, CSS selektora ceny, voliteľného názvu tovaru a cieľovej sumy (target price).
- 🔍 **Okamžitá kontrola cien** - možnosť spustiť okamžitý scraping jedného tovaru («Skontrolovať») alebo všetkých tovarov naraz («Aktualizovať všetko»).
- 📋 **Prehľad tovarov** - zobrazenie sledovaných položiek s prepínaním medzi modernými kartami produktov a kompaktnou tabuľkou.
- 📈 **Graf a história cien** - modálne okno s interaktívnym vektorovým **SVG grafom**, štatistikami (aktuálna, cieľová, minimálna, maximálna, priemerná cena, trend) a podrobným protokolom meraní s farebnou zmenou (▲ / ▼).
- 🧪 **Sandbox (Test parsovania)** - interaktívny testovací panel na okamžité overenie funkčnosti selektora na zadanej URL bez ukladania do databázy (s prednastavenými ukážkami pre BooksToScrape, Alza.sk, Heureka.sk, Nay.sk).
- ⏸ **Pozastavenie a obnovenie** - možnosť dočasne pozastaviť monitorovanie tovaru a neskôr ho znovu aktivovať.
- 🗑 **Zmazanie tovaru** - trvalé odstránenie tovaru spolu s jeho historickými záznamami (kaskádové mazanie).
- 🤖 **Automatický periodický scraping na pozadí** - integrovaný plánovač (APScheduler), ktorý počas behu servera v konfigurovateľnom intervale (predvolene každých 60 minút) na pozadí kontroluje všetky aktívne tovary.
- 🌐 **Dvojjazyčné rozhranie (SK / EN)** - plná lokalizácia webového dashboardu do slovenského aj anglického jazyka s okamžitým prepínaním jedným kliknutím a perzistentným ukladaním voľby do `localStorage`.
- 🔔 **Moderné stavové hlásenia (Toasts)** - animované vizuálne notifikácie s farebným odlíšením úspechu, chyby a priebehu asynchrónnych operácií.
- 💻 **Konzolové rozhranie (CLI)** - plnohodnotné ovládanie aplikácie cez príkazový riadok bez nutnosti otvárať prehliadač (`server`, `add`, `list`, `test`, `scrape`).
- 🧪 **Automatické testovanie** - sada 8 jednotkových testov v `pytest` overujúca spoľahlivosť parsovania rôznych formátov cien a mien.

---

## Plánované funkcie / Planned functionality (Do finálnej verzie)

Do finálneho odovzdania (11.–13. týždeň) je naplánované doplniť:

- 📲 **Automatické notifikácie (Telegram / E-mail)** - odosielanie upozornení v reálnom čase, keď cena tovaru klesne na alebo pod hodnotu `target_price`.
- 📊 **Dátová analýza cez pandas** - výpočet volatility cien, dlhodobých trendov a odhaľovanie umelo nafúknutých zliav.
- 📉 **Generovanie a export grafov cez matplotlib** - backendové generovanie statických grafov do formátu PNG s možnosťou stiahnutia.
- 📁 **Export dát (CSV / JSON)** - možnosť exportovať kompletnú históriu meraní pre ďalšie spracovanie.
- 🌐 **Podpora pre JavaScript weby** - integrácia Playwright / headless prehliadača pre stránky, ktorých obsah sa generuje dynamicky cez JS.
- 📑 **Kompletná technická dokumentácia v PDF** - vypracovanie správy podľa osnovy predmetu (10–15 strán).

---

## Použité alebo plánované technologické oblasti / Used or planned technology areas

Projekt významným spôsobom kombinuje **5 technologických oblastí** v Pythone, pričom každá rieši reálnu a kľúčovú časť systému:

| # | Technologická oblasť | Použité / plánované knižnice | Dôvod a význam použitia v projekte |
|---|---|---|---|
| 1 | **Web Scraping** | `httpx`, `BeautifulSoup4` | **Využité v MVP.** Asynchrónne sťahovanie HTML štruktúry stránok z externých serverov pomocou `httpx.AsyncClient` s reálnymi hlavičkami prehliadača (obchádzanie blokovania). Extrakcia elementov ceny cez CSS selektory a regexová normalizácia mien (`€`, `£`, `$`, `Kč`). |
| 2 | **Web Backend & REST API** | `FastAPI`, `Pydantic`, `Uvicorn` | **Využité v MVP.** Rýchle asynchrónne REST API obsluhujúce frontend aj externé nástroje. Striktná typová validácia vstupov cez Pydantic schémy, modularizované routery a vstavaná interaktívna dokumentácia OpenAPI (Swagger). |
| 3 | **Databázy & ORM** | `SQLAlchemy 2.0`, `SQLite` | **Využité v MVP.** Relačné modelovanie entít (`Product`, `PriceRecord`, `ScrapeLog`), väzby 1:N, parametrizované SQL dopyty cez Repository vzor a automatická inicializácia lokálnej databázy bez nutnosti manuálnej inštalácie DB servera. |
| 4 | **Skriptovanie & Automatizácia** | `argparse`, `APScheduler`, `python-dotenv` | **Využité v MVP.** Samostatné CLI rozhranie pre správu celého systému z terminálu. Asynchrónny plánovač (`AsyncIOScheduler`) zabezpečujúci autonómny beh periodického scrapingu na pozadí. Konfigurácia oddelená od kódu v `.env`. |
| 5 | **Používateľské rozhranie (Frontend)** | `HTML5`, `CSS3`, `Vanilla JS`, `SVG` | **Využité v MVP.** Responzívny moderný Single Page Dashboard (Linear / GitHub Slate štýl) komunikujúci s backendom cez asynchrónne `fetch` API, automatické prekresľovanie, filtre, modálne dialógy a vlastné generovanie SVG vektorových grafov. |
| 6 | **Dátová veda** *(plánované)* | `pandas`, `matplotlib` | **Plán do finále.** Štatistické agregácie, mediány, výpočet volatility cien a export statických grafov do PNG. |

---

## 📁 Štruktúra projektu / Project structure

Projekt dôsledne dodržiava pravidlá modularity a separácie zodpovedností:

```text
price-tracker/
├── src/
│   ├── __init__.py
│   ├── __main__.py             # Umožňuje volanie cez: python -m src
│   ├── main.py                 # CLI vstupný bod (argparse) a spúšťač servera
│   ├── config.py               # Načítanie konfigurácie z .env (dataclass Settings)
│   ├── api/                    # Webový backend (FastAPI)
│   │   ├── app.py              # Konfigurácia FastAPI, lifespan a routing
│   │   ├── schemas.py          # Pydantic modely (request/response validácia)
│   │   └── routes/             # Jednotlivé API endpointy
│   │       ├── products.py     # CRUD operácie pre tovary
│   │       ├── prices.py       # História cien a štatistické metriky
│   │       └── scraping.py     # Spúšťanie a testovanie scrapingu
│   ├── database/               # Relačná databázová vrstva
│   │   ├── session.py          # SQLAlchemy engine, SessionLocal a init_db
│   │   ├── models.py           # ORM modely: Product, PriceRecord, ScrapeLog
│   │   └── repository.py       # Repozitáre s parametrizovanými SQL dotazmi
│   └── scraper/                # Scraping engine
│       ├── engine.py           # Asynchrónny HTTPX klient s emuláciou prehliadača
│       ├── selectors.py        # Parsovanie číselných cien a detekcia mien
│       └── scheduler.py        # APScheduler pre automatický beh na pozadí
├── frontend/                   # Webový dashboard (Single Page Application)
│   ├── index.html              # Štruktúra rozhrania, toolbar a modálne okná
│   ├── style.css               # Moderný responzívny tmavý dizajn
│   └── app.js                  # Frontend logika, REST API volania a SVG graf
├── tests/                      # Automatizované testy
│   └── test_scraper.py         # 8 unit testov v pytest pre overenie parsera
├── data/                       # Priečinok pre lokálnu SQLite databázu
│   └── prices.db               # (vytvára sa automaticky pri štarte)
├── docs/                       # Dokumentácia k projektu
├── .env.example                # Vzorový konfiguračný súbor
├── .gitignore                  # Pravidlá ignorovania (venv, __pycache__, .env, *.db)
├── pyproject.toml              # Konfigurácia nástrojov (pytest)
├── requirements.txt            # Zoznam závislostí
└── README.md                   # Dokumentácia projektu
```

---

## 🚀 Postup spustenia aktuálneho MVP / How to run the current MVP

Aplikácia je plne spustiteľná na ľubovoľnom počítači (Windows, Linux, macOS). Lokálna databáza `SQLite` sa automaticky vytvorí pri prvom spustení bez potreby inštalovať externý databázový server.

### 1. Klonovanie repozitára a virtuálne prostredie

```bash
# 1. Prejdite do priečinka projektu:
cd price-tracker

# 2. Vytvorte virtuálne prostredie (odporúčaný Python 3.11 alebo 3.12):
python -m venv venv

# 3. Aktivujte virtuálne prostredie:
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# Windows (cmd.exe):
.\venv\Scripts\activate.bat
# Linux / macOS:
source venv/bin/activate
```

### 2. Inštalácia závislostí

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Konfigurácia (voliteľné)

Projekt funguje ihneď po inštalácii s predvolenými hodnotami. V prípade potreby zmeny portu alebo intervalu scrapingu skopírujte `.env.example`:

```bash
# Windows
copy .env.example .env

# Linux / macOS
cp .env.example .env
```

### 4. Spustenie webovej aplikácie

```bash
python -m src server
```

Po spustení uvidíte v konzole:
```text
INFO:     Started server process
INFO:src.api.app:Starting Price Tracker...
INFO:src.database.session:Initializing database tables...
INFO:src.scraper.scheduler:Starting ScrapeScheduler with interval of 60 minutes...
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

Otvorte vo webovom prehliadači:
- 🌐 **Webový Dashboard:** 👉 **[http://127.0.0.1:8000](http://127.0.0.1:8000)**
- 📑 **Interaktívna Swagger API dokumentácia:** 👉 **[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)**

### 5. Spustenie cez príkazový riadok (CLI)

Všetky hlavné funkcie je možné ovládať priamo z terminálu:

```bash
# Otestovanie scrapingu stránky bez uloženia:
python -m src test "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html" "p.price_color"

# Pridanie nového tovaru na sledovanie:
python -m src add "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html" "p.price_color" --name "A Light in the Attic" --target 50.0 --currency "£"

# Zobrazenie formátovaného zoznamu sledovaných tovarov:
python -m src list

# Jednorazové overenie všetkých aktívnych tovarov v databáze:
python -m src scrape
```

### 6. Spustenie automatických testov

```bash
python -m pytest tests/ -v
```

Výsledok:
```text
tests/test_scraper.py::test_extract_price_euro_format PASSED      [ 12%]
tests/test_scraper.py::test_extract_price_comma_decimal PASSED    [ 25%]
tests/test_scraper.py::test_extract_price_thousands PASSED        [ 37%]
tests/test_scraper.py::test_extract_price_czech_format PASSED     [ 50%]
tests/test_scraper.py::test_extract_price_plain_number PASSED     [ 62%]
tests/test_scraper.py::test_extract_price_no_price PASSED         [ 75%]
tests/test_scraper.py::test_extract_price_empty PASSED            [ 87%]
tests/test_scraper.py::test_extract_price_with_text PASSED        [100%]

============================== 8 passed in 0.05s ==============================
```

---

> 💡 **Čo je to CSS selektor a ako ho nájsť?**  
> CSS selektor je značka prvku na stránke (napr. `p.price_color` alebo `.price-box__price`), ktorá určuje, kde sa v HTML kóde nachádza cena.  
> Nájdete ho jednoducho: v prehliadači kliknite pravým tlačidlom myši na cenu tovaru → **Preskúmať položku (Inspect)** → v kóde kliknite pravým na zvýraznený riadok → **Kopírovať (Copy)** → **Kopírovať selektor (Copy selector)**.
