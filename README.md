# Semestrálny projekt - Programovanie v Pythone

**Študent:** Yaroslav Zadarnovskyi  
**Názov projektu:** Price Tracker - Monitorovanie a analýza cien v e-shopoch

Podrobné a aktuálne znenie zadania je na stránke predmetu:  
https://marek-horvath.github.io/python/projekt/

## Zadanie

Navrhnite a implementujte vlastný individuálny projekt v jazyku Python. Téma je voľná, projekt však musí riešiť konkrétny problém alebo poskytovať ucelenú funkcionalitu.

Projekt musí zmysluplne kombinovať minimálne **3 technologické oblasti**, napríklad:

- skriptovanie, súbory alebo automatizácia;
- GUI alebo webové používateľské rozhranie;
- HTTP a externé API;
- databáza;
- spracovanie alebo vizualizácia dát;
- web scraping alebo automatizácia prehliadača;
- web backend;
- iná primeraná Python technológia.

Samotný import knižnice sa nepočíta. Každá zvolená technológia musí riešiť reálnu časť projektu.

## Míľniky a hodnotenie

| Časť | Termín | Body |
| --- | --- | ---: |
| MVP - prvá funkčná verzia | 6. týždeň semestra | 30 |
| Finálna aplikácia | 11.-13. týždeň semestra | 40 |
| Technická dokumentácia PDF | finálne odovzdanie | 20 |
| Približne 5-minútové video | finálne odovzdanie | 10 |
| **Spolu** | | **100** |

MVP musí obsahovať reálny spustiteľný kód a základ hlavnej funkcionality. Nestačí prázdna štruktúra, mockup ani dokument s návrhom.

## Požadovaný obsah repozitára

- zdrojový kód rozdelený do zmysluplných modulov;
- tento `README.md` doplnený o informácie o projekte;
- `pyproject.toml` alebo `requirements.txt`;
- `.gitignore`;
- `.env.example`, ak projekt používa konfiguračné premenné;
- testy primerané typu projektu;
- potrebné assets alebo malé datasety;
- finálna technická dokumentácia v PDF, odporúčane v rozsahu približne 10-15 strán.

Video necommitujte ako veľký binárny súbor do Git repozitára. Spôsob jeho odovzdania bude oznámený samostatne.

## Pravidlá práce

- Commitujte priebežne. Jeden veľký commit na konci sa nepovažuje za priebežnú prácu.
- Projekt musí byť možné spustiť na inom počítači podľa návodu v README.
- Necommitujte heslá, API kľúče, tokeny, osobné dáta ani obsah súboru `.env`.
- Nepoužívajte hardcoded absolútne cesty závislé od vášho počítača.
- Ošetrite neplatné vstupy a bežné chybové situácie.
- Uprednostnite menší funkčný a kvalitný projekt pred veľkým nefunkčným riešením.

## Použitie AI

AI nástroje sú povolené. Za celý odovzdaný projekt však zodpovedáte vy. Musíte rozumieť použitému kódu, vedieť ho vysvetliť, upraviť a obhájiť svoje technické rozhodnutia.

Výraznejšie použitie AI, externých šablón, tutoriálov alebo prevzatého kódu uveďte v dokumentácii. Nepochopenie podstatnej časti riešenia môže viesť k bodovej penalizácii alebo k nesplneniu podmienok predmetu.

## Výskumné spracovanie

Odovzdaný projekt môže byť použitý na pedagogický alebo vedecký výskum. Pred spracovaním budú odstránené priame identifikátory študenta a výsledky budú prezentované iba v anonymizovanej alebo súhrnnej podobe.

---

## O projekte

### Krátky popis

**Price Tracker** je modulárna webová a konzolová (CLI) aplikácia v jazyku Python určená na automatizované sledovanie, archiváciu a analýzu vývoja cien tovarov na internetových obchodoch. Projekt je určený pre bežných spotrebiteľov aj online nakupujúcich, ktorí chcú ušetriť čas strávený manuálnym overovaním cien a vyhnúť sa umelo nafúknutým marketingovým zľavám. Hlavným cieľom riešenia je poskytnúť nezávislý a univerzálny nástroj, ktorý pomocou CSS selektorov na pozadí asynchrónne sťahuje HTML stránky, ukladá históriu do SQLite databázy a vizualizuje cenový vývoj vo webovom dashboarde.

### Aktuálna funkcionalita

- **Pridanie tovaru do evidencie:** Používateľ zadá URL adresu produktu, CSS selektor prvku s cenovkou, voliteľný názov tovaru a cieľovú sumu (`target_price`).
- **Okamžitá kontrola cien (On-demand scraping):** Možnosť spustiť okamžité overenie ceny jedného tovaru («Skontrolovať») alebo vyvolať hromadnú aktualizáciu všetkých aktívnych produktov («Aktualizovať všetko»).
- **Moderný webový dashboard (SPA):** Responzívne rozhranie s prepínaním medzi zobrazením kariet produktov a tabuľkou, s dynamickým fulltextovým vyhľadávaním a filtrami (Všetky, Aktívne, Zľavnené, Pozastavené).
- **Interaktívny SVG graf a história cien:** Modálne okno s vektorovým grafom dynamiky cien, analytickými ukazovateľmi (minimum, maximum, priemer, trend) a podrobným protokolom meraní s indikáciou zmeny (▲ / ▼).
- **Testovací parser (Sandbox):** Interaktívny panel na okamžité otestovanie platnosti CSS selektora na zadanej URL adrese bez ukladania do databázy (s prednastavenými šablónami pre BooksToScrape, Alza.sk, Heureka.sk, Nay.sk).
- **Pozastavenie a obnova monitorovania:** Možnosť dočasne prepnúť stav sledovania produktu (`is_active`) jedným kliknutím.
- **Kaskádové mazanie položiek:** Trvalé odstránenie tovaru z databázy vrátane celej jeho historickej evidencie cien.
- **Autonómny periodický scraping na pozadí:** Integrovaný plánovač `APScheduler`, ktorý v konfigurovateľnom časovom intervale (predvolene každých 60 minút) na pozadí overuje všetky aktívne tovary.
- **Automatické notifikácie (Telegram Bot API & E-mail):** Integrácia s Telegram Bot API a SMTP pre okamžité odosielanie upozornení pri poklese ceny na alebo pod cieľovú sumu (`target_price`) s ochranou proti duplicitnému spamovaniu.
- **Dátová analýza cien cez pandas:** Štatistické spracovanie časových radov (volatilita / štandardná odchýlka, medián, priemer, percentuálne zmeny) a automatická detekcia podozrivých alebo umelo nafúknutých zliav (`is_fake_discount`).
- **Generovanie statických grafov cez matplotlib:** Generovanie publikačných PNG grafov vývoja cien s vyznačenou cieľovou hladinou a exportom cez REST API a CLI.
- **Export dát (CSV a JSON):** Export kompletnej cenovej histórie konkrétneho produktu alebo celého katalógu tovarov do formátov CSV a JSON cez API aj CLI.
- **Podpora pre dynamické JavaScript stránky (Playwright):** Modulárny browser engine s možnosťou využitia bezhlavého prehliadača (Chromium cez Playwright) a automatickým prepínaním (`--engine httpx|playwright|auto`).
- **Dvojjazyčné rozhranie (SK / EN):** Kompletná lokalizácia webového dashboardu do slovenského aj anglického jazyka s okamžitým prepínaním v hlavičke a ukladaním voľby do `localStorage`.
- **Moderné vizuálne notifikácie (Toasts):** Animované stavové hlásenia s farebným odlíšením úspechu, chyby a priebehu operácií.
- **Konzolové rozhranie (CLI):** Plnohodnotná správa a ovládanie aplikácie priamo z príkazového riadka pomocou `argparse` (`server`, `add`, `list`, `test`, `scrape`, `analyze`, `chart`, `export`, `notify-test`).
- **Automatizované testovanie:** Sada 29 jednotkových a integračných testov v `pytest` overujúca spoľahlivosť parsera, REST API, dátovej analýzy, exportu, grafov, notifikácií a browser engine.
- **Technická dokumentácia (PDF):** Kompletná 13-stranová technická správa v súbore [`docs/documentation.pdf`](docs/documentation.pdf) s architektúrou, implementáciou, testovaním a návodom.

### Plánovaná funkcionalita

- **Videoprezentácia:** Príprava 5-minútového prezentačného videa s ukážkou reálneho fungovania a architektúry systému.

### Použité technologické oblasti

1. **Web scraping & Browser Automation:** Knižnica `httpx` (asynchrónny klient s emuláciou hlavičiek prehliadača) v kombinácii s `BeautifulSoup4` na parsovanie HTML stromu a regexovú normalizáciu cien a mien (`€`, `£`, `$`, `Kč`), doplnená o bezhlavý prehliadač `Playwright` pre dynamické JavaScript stránky.
2. **Web backend & REST API:** Rámec `FastAPI` bežiaci na asynchrónnom serveri `uvicorn`. Typová validácia vstupov/výstupov cez `Pydantic` schémy, modularizované routery a interaktívna OpenAPI (Swagger) dokumentácia na `/docs`.
3. **Databázy & ORM:** `SQLAlchemy 2.0` s relačnou databázou `SQLite`. Dátové modelovanie entít (`Product`, `PriceRecord`, `ScrapeLog`), väzby 1:N s kaskádovým mazaním, Repository vzor a parametrizované SQL dotazy.
4. **Data Science & Dátová vizualizácia:** Knižnica `pandas` pre štatistickú analýzu časových radov a detekciu falošných zliav, `matplotlib` pre generovanie publikačných PNG grafov a natívne vektorové `SVG` pre dynamický webový graf.
5. **Skriptovanie, Automatizácia & Notifikácie:** Rozhranie `argparse` pre CLI ovládanie, plánovač `APScheduler` (`AsyncIOScheduler`) pre periodický scraping na pozadí, asynchrónny Telegram Bot klient a SMTP e-mailový modul s konfiguráciou cez `python-dotenv`.
6. **Používateľské rozhranie (Web Frontend):** Responzívny Single Page Application dashboard navrhnutý v čistom `HTML5`, `CSS3` (CSS premenné, moderný tmavý režim, Flexbox/Grid) a `Vanilla JavaScript` (ES6+) s plynulou lokalizáciou (SK/EN).

## Inštalácia a spustenie

```bash
# 1. Klonovanie repozitára a prechod do priečinka projektu
git clone https://git.kpi.fei.tuke.sk/python/2026/yaroslav-zadarnovskyi.git price-tracker
cd price-tracker

# 2. Vytvorenie a aktivácia virtuálneho prostredia (odporúčaný Python 3.11 alebo 3.12)
python -m venv venv
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# Windows (cmd.exe):
.\venv\Scripts\activate.bat
# Linux / macOS:
source venv/bin/activate

# 3. Inštalácia závislostí
pip install --upgrade pip
pip install -r requirements.txt
# (Voliteľné) Pre podporu dynamických JavaScript stránok cez Playwright:
# pip install playwright && playwright install chromium

# 4. (Voliteľné) Konfigurácia premenných prostredia pre notifikácie
# Windows: copy .env.example .env | Linux/macOS: cp .env.example .env

# 5. Spustenie webovej aplikácie a plánovača
python -m src server

# 6. Spustenie sady automatických testov
python -m pytest tests/ -v
```

## Základné použitie

Po spustení servera pomocou `python -m src server` je aplikácia dostupná na:
- 🌐 **Webový Dashboard:** [http://127.0.0.1:8000](http://127.0.0.1:8000)
- 📑 **Interaktívna Swagger API dokumentácia:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

Aplikáciu je možné plnohodnotne ovládať aj cez konzolové rozhranie (CLI):
```bash
# Otestovanie scrapingu zadanej stránky bez ukladania (s voľbou engine):
python -m src test "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html" "p.price_color" --engine httpx

# Pridanie nového tovaru do sledovania:
python -m src add "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html" "p.price_color" --name "Kniha A Light in the Attic" --target 50.0 --currency "£"

# Zobrazenie formátovaného zoznamu sledovaných tovarov:
python -m src list

# Jednorazové spustenie kontroly všetkých aktívnych položiek v databáze:
python -m src scrape

# Pokročilá dátová analýza vývoja cien a detekcia falošných zliav cez pandas:
python -m src analyze 1

# Vygenerovanie statického grafu histórie cien cez matplotlib:
python -m src chart 1 --output graf_ceny.png

# Export histórie cien alebo katalógu do CSV / JSON:
python -m src export --format csv --product-id 1 --output historia.csv
python -m src export --format json --output katalog.json

# Test odoslania notifikácie do Telegramu:
python -m src notify-test
```

## Zdroje a použité nástroje

- **Oficiálna dokumentácia:** FastAPI ([fastapi.tiangolo.com](https://fastapi.tiangolo.com/)), BeautifulSoup4 ([crummy.com](https://www.crummy.com/software/BeautifulSoup/bs4/doc/)), HTTPX ([python-httpx.org](https://www.python-httpx.org/)), SQLAlchemy 2.0 ([docs.sqlalchemy.org](https://docs.sqlalchemy.org/)), APScheduler ([apscheduler.readthedocs.io](https://apscheduler.readthedocs.io/)).
- **Vývojové prostredie a nástroje:** Python 3.12, Visual Studio Code, Git, pytest.
- **Použitie AI:** AI nástroje (Google Antigravity / Gemini) boli využité na konzultáciu štruktúry kódu, generovanie nápadov, kontrolu správnosti implementácie a pomoc pri zabezpečení modularity projektu. Všetky navrhnuté riešenia a kód boli manuálne skontrolované, otestované a upravené tak, aby plne zodpovedali programátorským štandardom a požiadavkám FEI TUKE.
