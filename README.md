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

### Čo aplikácia rieši

**Price Tracker** slúži na dlhodobé sledovanie cien vybraných produktov v internetových obchodoch, ich archiváciu a vyhodnotenie správneho času na nákup. Používateľ vloží adresu konkrétnej položky, CSS selektor cenového prvku a želanú sumu. Nástroj v pravidelnom cykle kontroluje aktuálnu ponuku, ukladá každé meranie do lokálnej databázy SQLite, počíta štatistiky pomocou knižnice `pandas` (vrátane odhaľovania umelo zdvihnutých cien pred zľavou) a pri dosiahnutí cieľovej sumy odošle správu cez Telegram alebo e-mail.

### Prehľad možností

- **Webový dashboard (`FastAPI` + `HTML/CSS/JS`):** zobrazenie kariet alebo tabuľky sledovaných produktov, filtrovanie (`Všetky`, `Aktívne`, `Zľavnené`, `Pozastavené`), vyhľadávanie, prepínanie slovenčiny a angličtiny a vysúvacie stavové hlásenia.
- **Detail položky a grafy:** interaktívny vektorový SVG graf histórie, prehľad min/max/priemer/medián/volatilita, odporúčanie nákupu (`BUY` / `WAIT`) z `pandas` a jednorazový export grafu do PNG (`Matplotlib`) alebo dát do `CSV` / `JSON`.
- **Sandbox na overenie selektorov:** rýchle otestovanie CSS selektora pred uložením položky s prepínaním enginu `HTTPX`, `Playwright` alebo `Auto`.
- **Scraper a plánovač na pozadí:** asynchrónne sťahovanie cez `HTTPX` + `BeautifulSoup4`, regexový parser rôznych formátov mien (`€`, `£`, `$`, `Kč`), voliteľná podpora JavaScript stránok cez Chromium (`Playwright`) a automatické spúšťanie každých 60 minút cez `APScheduler`.
- **Upozornenia na pokles ceny:** odosielanie správ cez Telegram Bot API a voliteľne cez SMTP so sledovaním naposledy oznámenej ceny, aby rovnaká zľava nechodila opakovane.
- **Ovládanie z terminálu a testy:** deväť príkazov cez `python -m src` (`argparse`), 29 automatických testov v `pytest` (`sqlite:///:memory:` + mocky) a kompletná 12-stranová správa v [`docs/documentation.pdf`](docs/documentation.pdf).

### Technológie v projekte

| Oblasť predmetu | Použité knižnice | Úloha v aplikácii |
| --- | --- | --- |
| Web scraping | `httpx`, `beautifulsoup4`, `playwright` (voliteľný) | Asynchrónne sťahovanie HTML, podpora JS stránok a extrakcia cien cez CSS selektor |
| Web backend a REST API | `fastapi`, `uvicorn`, `pydantic` | REST endpointy (`/api/*`), typová validácia vstupov a Swagger na `/docs` |
| Databázy | `sqlalchemy`, `sqlite3` (`data/prices.db`) | ORM tabuľky (`Product`, `PriceRecord`, `ScrapeLog`) s kaskádovým mazaním |
| Spracovanie a vizualizácia | `pandas`, `matplotlib`, `SVG` | Štatistika časových radov, kontrola umelých zliav a generovanie PNG/SVG grafov |
| Automatizácia a externé API | `apscheduler`, `argparse`, `python-dotenv`, Telegram/SMTP | Pravidelné kontroly na pozadí, CLI rozhranie a notifikácie |
| Používateľské rozhranie | `HTML5`, `CSS3`, `Vanilla JS` | Jednostránková webová aplikácia servovaná priamo cez FastAPI |

## Štruktúra riešenia

```text
price-tracker/
├── src/
│   ├── main.py                # CLI rozhranie (argparse) a vstupný bod
│   ├── config.py              # Načítanie nastavení z .env
│   ├── analytics/             # Analýza v pandas a PNG grafy v Matplotlibe
│   ├── api/                   # FastAPI server, Pydantic schémy a API routery
│   ├── database/              # SQLAlchemy ORM modely, session a repository vrstva
│   ├── scraper/               # HTTPX/BS4 parser, voliteľný Playwright a APScheduler
│   └── services/              # Export do CSV/JSON a odosielanie upozornení
├── frontend/                  # Webový dashboard (HTML, CSS, JS, i18n SK/EN)
├── tests/                     # 29 automatizovaných testov (pytest + pytest-asyncio)
├── docs/documentation.pdf     # Technická dokumentácia (12 strán)
└── requirements.txt / pyproject.toml / .env.example
```

## Ako projekt spustiť lokálne

Aplikácia vyžaduje **Python 3.11 alebo 3.12**, prístup na internet a funguje na Windows, Linuxe aj macOS.

```bash
git clone https://git.kpi.fei.tuke.sk/python/2026/yaroslav-zadarnovskyi.git price-tracker
cd price-tracker

python -m venv venv
.\venv\Scripts\Activate.ps1        # Windows PowerShell (cmd: .\venv\Scripts\activate.bat | Linux/macOS: source venv/bin/activate)

pip install -r requirements.txt
# Voliteľne pre e-shopy vykresľované JavaScriptom:
# pip install playwright && playwright install chromium

python -m src server
```

Webové rozhranie pobeží na `http://127.0.0.1:8000` a interaktívna API dokumentácia na `http://127.0.0.1:8000/docs`. Súbor databázy `data/prices.db` sa založí pri prvom štarte automaticky.

## Nastavenie upozornení (`.env`)

Bez konfiguračného súboru `.env` beží monitoring normálne lokálne, iba bez posielania externých správ. Pre aktiváciu notifikácií vytvorte kópiu vzoru `.env.example` pod názvom `.env` a upravte potrebné premenné (`.env` je blokovaný v `.gitignore`, takže citlivé kľúče sa nedostanú do Gitu):

| Premenná | Význam |
| --- | --- |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `TELEGRAM_ENABLED` | Prístupový token bota z `@BotFather`, ID cieľového chatu (zistíte napr. cez `@userinfobot`) a zapnutie Telegram správ (`true` / `false`) |
| `EMAIL_ENABLED`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_TO` | Voliteľné údaje SMTP servera pre e-mailové upozornenia |
| `SCRAPE_INTERVAL_MINUTES` | Čas medzi automatickými kontrolami na pozadí v minútach (predvolene `60`) |

Správnosť nastavenia Telegramu overíte príkazom `python -m src notify-test` alebo priamo z hornej lišty dashboardu.

## Práca z príkazového riadka (CLI)

Všetky hlavné operácie sú dostupné aj mimo webu:

```bash
# Rýchly test CSS selektora (možno zvoliť engine: httpx | playwright | auto)
python -m src test "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html" "p.price_color" --engine httpx

# Pridanie produktu na sledovanie
python -m src add "https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html" "p.price_color" --name "A Light in the Attic" --target 50.0 --currency "£"

# Výpis uložených položiek a okamžitá kontrola všetkých aktívnych cien
python -m src list
python -m src scrape

# Analýza cien v pandas a vygenerovanie PNG grafu
python -m src analyze 1
python -m src chart 1 --output graf_ceny.png

# Export histórie cien alebo katalógu do CSV / JSON
python -m src export --format csv --product-id 1 --output historia.csv
python -m src export --format json --output katalog.json
```

## Testovanie

Sada **29 testov** overuje parsovanie rôznych formátov cien, výpočty v `pandas`, hlavičky PNG grafov, CSV/JSON export, mockované Telegram/SMTP upozornenia, fallback pre `Playwright` aj REST API endpointy bez zásahu do reálnej databázy:

```bash
python -m pytest tests/ -v
```

## Dokumentácia a použité nástroje

- **Technická správa (PDF):** [`docs/documentation.pdf`](docs/documentation.pdf)
- **Použité referencie:** [Python 3](https://docs.python.org/3/), [FastAPI](https://fastapi.tiangolo.com/), [Pydantic](https://docs.pydantic.dev/), [SQLAlchemy 2.0](https://docs.sqlalchemy.org/en/20/), [HTTPX](https://www.python-httpx.org/), [Beautiful Soup 4](https://www.crummy.com/software/BeautifulSoup/bs4/doc/), [Playwright](https://playwright.dev/python/), [pandas](https://pandas.pydata.org/docs/), [Matplotlib](https://matplotlib.org/stable/), [APScheduler](https://apscheduler.readthedocs.io/), [pytest](https://docs.pytest.org/), [Telegram Bot API](https://core.telegram.org/bots/api).
- **Využitie AI:** počas vývoja som konzultoval návrh modulov, vybrané časti kódu a preklad textov do slovenčiny s nástrojom Claude (Anthropic). Všetok kód som si prešiel, overil manuálne aj cez `pytest` a rozumiem mu.
