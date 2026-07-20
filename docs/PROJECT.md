# Swissgrid – Geführte Auftragserstellung (Guided Order Creation)

## Übersicht
Fiori/UI5-Wizard zur **geführten Erstellung von Instandhaltungsaufträgen (PM)** bei Swissgrid.
Der Nutzer wird schrittweise durch die Auftragserstellung geführt und wählt Anlagen,
Leistungen, Rahmenverträge, Lieferanten und Arbeitsplätze über Wertehilfen aus.
Der erstellte Auftrag wird als Kontierungsobjekt in eine Banf-Position geschrieben.

- **Frontend:** SAPUI5 (1.120+), XML Views, OData V4, ProcessFlow-basierter Wizard
- **Backend:** ABAP CDS Views (RAP), OData V4 Service `ZPM_GUIDEDORDERCREATION_V4`
- **Sprachen (i18n):** Deutsch (Quelle), Englisch, Französisch, Italienisch

---

## Namenskonventionen
- **Technische Namen** (CDS Views, Felder, JS-Variablen): **Englisch**
- **Labels, Kommentare, i18n-Texte:** **Deutsch** (i18n zusätzlich EN/FR/IT)
- CDS: Interface-Views `ZI_PM_GOC_*`, Consumption-Views `ZC_PM_GOC_*`
- Consumption-Views: **keine** Feld-Labels (werden vom Interface-View vererbt)

---

## Wizard-Pfade – 3 Wege je nach Auftragsart

In **View 1** wählt der Nutzer über einen **Segmented Button** die Auftragsart.
Daraus ergeben sich **3 unterschiedliche Pfade** durch den Wizard.
View 1 (Einstieg) und View 6 (Zusammenfassung) sind in **allen** Pfaden gleich.

```
                         VIEW 1 – Einstieg (immer)
                    Segmented Button: Auftragsart
        ┌───────────────────┬───────────────────┬───────────────────┐
        │  Abruf Leistung   │    IS geplant     │   IS ungeplant    │
        │      auf RV       │                   │                   │
        └─────────┬─────────┴─────────┬─────────┴─────────┬─────────┘
                  │                   │                   │
             VIEW 2                VIEW 3              VIEW 3
        Lieferantenwahl        Beschreibung        Beschreibung
          (SmartTable)      (Sachkonto gesperrt) (Sachkonto manuell)
                  │                   │                   │
             VIEW 4                VIEW 5              VIEW 5
        Menge & Titel          Abwicklung          Abwicklung
        + Arbeitsplatz              │                   │
                  │                   │                   │
        └───────────────────┴───────────────────┴───────────────────┘
                         VIEW 6 – Zusammenfassung (immer)
                            + Auftrag speichern
```

### Pfad A – „Abruf Leistung auf RV"
```
View 1 → View 2 → View 4 → View 6
```
- **View 2**: Lieferantenauswahl aus Rahmenverträgen (SmartTable, Single-Select)
- **View 4**: Menge, Auftragstitel, Arbeitsplatz (Leistung/RV/Position/Lieferant gesperrt)

### Pfad B – „IS geplant"
```
View 1 → View 3 → View 5 → View 6
```
- **View 3**: Kostenart / **Sachkonto** / PSP alle **gesperrt** (aus geplanter Tätigkeit)
- **View 5**: Abwicklungsart, Lieferant, Durchführung, Bestellwert, Arbeitsplatz

### Pfad C – „IS ungeplant"
```
View 1 → View 3 → View 5 → View 6
```
- **View 3**: Kostenart & PSP gesperrt, **Sachkonto MANUELL**, Beschreibung manuell
- **View 5**: identisch zu Pfad B

> **Wichtig:** Pfad B und C nutzen **dieselben Views** (3 + 5), unterscheiden sich aber
> im **Feld-Verhalten** (Sachkonto gesperrt vs. manuell). Die View-Logik muss die
> gewählte Auftragsart auswerten und Felder entsprechend `editable`/`enabled` setzen.

### View-Verwendung je Pfad (Übersicht)

| View | Pfad A (RV-Abruf) | Pfad B (IS geplant) | Pfad C (IS ungeplant) |
|------|:-----------------:|:-------------------:|:---------------------:|
| **View 1** Einstieg | ✅ | ✅ | ✅ |
| **View 2** Lieferantenwahl | ✅ | – | – |
| **View 3** Beschreibung | – | ✅ (Sachkonto gesperrt) | ✅ (Sachkonto manuell) |
| **View 4** Menge & Titel | ✅ | – | – |
| **View 5** Abwicklung | – | ✅ | ✅ |
| **View 6** Zusammenfassung | ✅ | ✅ | ✅ |

### Routing-Empfehlung
Da Pfad B und C dieselben Views nutzen, wird eine **Zustandsvariable** (JSONModel) benötigt,
die die Auftragsart hält und sowohl Navigation als auch Feld-Sichtbarkeit/-Sperrung steuert:
```javascript
// Wizard-State (JSONModel)
{
    "orderType": "RV_ABRUF" | "IS_GEPLANT" | "IS_UNGEPLANT"
}
// Navigation nach View 1:
const sNextView = sOrderType === "RV_ABRUF" ? "view2" : "view3";
```

---

## OData V4 Service
**Service Definition:** `ZPM_GUIDEDORDERCREATION_V4` · **Binding:** `ZPM_GUIDEDORDERCREATION_V4_UI`

| Entity Set          | Consumption View            | Zweck                     |
|---------------------|-----------------------------|---------------------------|
| `AssetVHV4Set`      | `ZC_PM_GOC_ASSET_VH`        | Anlagen-Wertehilfe        |
| `ServiceVHV4Set`    | `ZC_PM_GOC_SERVICE_VH`      | Leistungen-Wertehilfe     |
| `ContractVHV4Set`   | `ZC_PM_GOC_CONTRACT_VH`     | Rahmenverträge-Wertehilfe |
| `SupplierVHV4Set`   | `ZC_PM_GOC_SUPPLIER_VH`     | Lieferanten-Wertehilfe    |
| `WorkCenterVHV4Set` | `ZC_PM_GOC_WORK_CENTER_VH`  | Arbeitsplätze-Wertehilfe  |

> Technische Objekte (Baum/Hierarchie) laufen über einen **separaten** Service/View.

---

## Datenmodell – CDS Views (Kurzform)

| View | Quelle | Kernfelder | Filter |
|------|--------|-----------|--------|
| `ZI/ZC_PM_GOC_ASSET_VH` | Anlagenstamm | Asset-Felder | – |
| `ZI_PM_GOC_SERVICE_MASTER` / `ZC_PM_GOC_SERVICE_VH` | `ASMD` + `ASMDT` | `ServiceNumber`, `Unit`, `MaterialGroup`, `ServiceCategory`, `ShortText` | `Status <> 'X'`, opt. `9*` |
| `ZI_PM_GOC_CONTRACT` / `ZC_PM_GOC_CONTRACT_VH` | `EKKO`⋈`EKPO`⋈`ESLL`⋈`LFA1` | `Contract`, `ContractItem`, `ServiceLine`, `Supplier`, `SupplierName`, `ServiceNumber`, `GrossPrice`, `Currency`, `Unit` | `bstyp='K'`, `esll.del=''` |
| `ZI_PM_GOC_SUPPLIER` / `ZC_PM_GOC_SUPPLIER_VH` | `LFA1` | `Supplier`, `Name1`, `City`, `PostalCode`, `Street`, `Country`, `PhoneNumber` | `loevm=''`, `sperr=''` |
| `ZI_PM_GOC_WORK_CENTER` / `ZC_PM_GOC_WORK_CENTER_VH` | `CRHD` + `CRTX` | `ObjectType`, `ObjectId`, `WorkCenter`, `Plant`, `ShortText` | `objty='A'`, `loekz=''` |
| `ZC_PM_GOC_TECH_OBJ_HIER` | Techn. Objekte | Baum/Hierarchie | separater Service |

---

## Wizard-Ablauf & View-Aufbau (aus Mockup-Spezifikation)

Der Wizard nutzt einen **ProcessFlow** in **jedem** View zur Fortschrittsanzeige.

### View 1 – Einstieg (immer)
- **ProcessFlow** anzeigen
- **Wahl des Technischen Objekts**
  - Text: „Für welche Anlage…"
  - **Dropdown Anlage** (TP-Hierarchieebene 2)
  - **Technischer Platz** via **ValueHelp** (Dialog mit Baumstruktur wie FLS.mobile);
    führendes Element = zuvor gewählte Anlage
- **Wahl der Termine**
  - Text: „Wähle den Start- und Endtermin"
  - **Dropdown Start** · **Dropdown Ende**
- **Wahl der Auftragsart**
  - Text: „Welche Art von Auftrag…"
  - **Segmented Button**: `Abruf Leistung auf RV` | `IS geplant` | `IS ungeplant`
- **Wahl Tätigkeit/Menge** (abhängig vom Segmented Button)
  - Text variiert: „Wähle die gewünschte Leistung und Menge" / „…geplante Tätigkeit" / „…ungeplante Tätigkeit"
  - **Dropdown** Leistung oder Tätigkeit
- Buttons: **Weiter** · **Abbrechen**

### View 2 – Lieferantenauswahl (nur Pfad A: „Abruf Leistung auf RV")
- **ProcessFlow**
- Text: „Es wurden Rahmenverträge…"
- **SmartTable** mit Lieferanten, **Single-Select**

### View 3 – Beschreibung (nur Pfad B & C: „IS geplant" / „IS ungeplant")
- **ProcessFlow**
- Text: „Es wurden folgende Daten aus der geplanten Tätigkeit übernommen"
- **Gesperrt**: Inputfeld **Kostenart**
- **Gesperrt**: Inputfeld **Sachkonto** *(nur IS geplant)*
- **Gesperrt**: Inputfeld **PSP**
- Text: „Folgende Daten müssen manuell eingetragen werden" *(nur IS ungeplant)*
- Inputfeld **Sachkonto** *(nur IS ungeplant)*
- Inputfeld **Beschreibung**
- Buttons: **Weiter** · **Zurück**

### View 4 – Menge & Titel (nur Pfad A: „Abruf Leistung auf RV")
- **ProcessFlow**
- **Menge erfassen**
  - Gesperrt: **Leistung** (+ Kurztext)
  - Gesperrt: **Rahmenvertrag**
  - Gesperrt: **Position** (+ Kurztext)
  - Gesperrt: **Lieferant**
  - Inputfeld **Menge**
  - **Einheit** als Text, abhängig von der Leistung
- **Auftragstitel**
  - Text: „Erfasse einen Titel…"
  - Inputfeld **Titel**
- **Arbeitsplatz**
  - Text: „Wähle einen Arbeitsplatz"
  - **Dropdown** Arbeitsplatz
- Buttons: **Weiter** · **Zurück**

### View 5 – Abwicklung (nur Pfad B & C: „IS geplant" / „IS ungeplant")
- **ProcessFlow**
- **Abwicklungsart**: Text „Wähle die Abwicklungsart" + **Dropdown**
- **Lieferant**: Text „Wähle den Lieferanten" + **Dropdown**
- **Durchführung**: Text „Definiere die Durchführung" + **RadioButtonGroup**
- **Bestellwert** (abhängig vom Radiobutton):
  - **Betrag < 50000**: Text „Bestellwert eintragen" + Inputfeld **Bestellwert**
  - **Abruf aus Rahmenvertrag**: Text „Rahmenvertrag aus Lean Catalog auswählen"
    + Inputfeld **Rahmenvertrag** mit **ValueHelp** + Inputfeld **Bestellwert**
  - **Betrag > 50000**: Text „Banf aus Ausschreibung wählen" + Inputfeld **Banf + Position**
    + **gesperrtes** Inputfeld **Bestellwert**
- **Arbeitsplatz**: Text „Wähle den gewünschten Arbeitsplatz"
  - Bei Abwicklungsart **Gutschrift** oder **Rechnung** → **gesperrtes** Inputfeld
  - Sonst → Inputfeld mit **Suchhilfe**
- Buttons: **Weiter** · **Zurück**

### View 6 – Zusammenfassung (immer)
- **ProcessFlow**
- **Alle Selektionen** darstellen
- Buttons: **Zurück** · **Auftrag speichern**

---

## Feld-Abhängigkeiten (kritische Logik)

| Auslöser | Wirkung |
|----------|---------|
| Segmented Button `RV-Abruf` | Pfad A: View 2 → View 4 (Lieferant, Menge, Titel, Arbeitsplatz) |
| Segmented Button `IS geplant` | Pfad B: View 3 (Sachkonto gesperrt) → View 5 |
| Segmented Button `IS ungeplant` | Pfad C: View 3 (Sachkonto manuell) → View 5 |
| Gewählte Anlage | führendes Element für Technischer-Platz-ValueHelp (Baum) |
| Gewählte Leistung | bestimmt angezeigte **Einheit** (View 4) |
| Durchführung (Radio) `< 50000` | Bestellwert manuell |
| Durchführung (Radio) `RV Lean Catalog` | RV-ValueHelp + Bestellwert manuell |
| Durchführung (Radio) `> 50000` | Banf+Position, Bestellwert **gesperrt** |
| Abwicklungsart `Gutschrift`/`Rechnung` | Arbeitsplatz **gesperrt** |
| Abwicklungsart sonstige | Arbeitsplatz mit Suchhilfe |

---

## Backend-Funktionen (über CDS Views hinaus)
- Auftrag anlegen
- Auftrag als **Kontierungsobjekt in Banf-Position** schreiben
- Aufbau **Tech.-Objekt-Baumstruktur** (ValueHelp-Dialog)

---

## Aufwandsschätzung (28 PT)

| Kategorie | Aufgabe | PT |
|-----------|---------|----|
| Backend | Entitäten (Anlagen, Lieferanten, IH-Budget, Leistungen, Lean-Catalog-RV) | 3 |
| Backend | Wertehilfen | 1 |
| Backend | Service erstellen | 1 |
| Backend | Auftrag anlegen | 2 |
| Backend | Auftrag als Kontierungsobjekt in Banf-Position | 1 |
| Backend | Aufbau Tech.-Obj-Baumstruktur | 2 |
| Frontend | App erzeugen | 1 |
| Frontend | Navigation | 1 |
| Frontend | 6 Views erstellen | 3 |
| Frontend | Abhängige Feldanzeige (Segmented Buttons / RadioGroups) | 1 |
| Frontend | Wertehilfe Baumanzeige technischer Objekte | 2 |
| Frontend | Wertehilfe + Validierungen (IH-Budget, Leistungsnr., Sachkonto, Arbeitsplatz) | 4 |
| Allgemein | Test, Abstimmung, Koordination | 6 |
| **Summe** | | **28** |

---

## ⚠️ Offene Klärungspunkte

### 1. IH-Budget-App Daten (View 3)
- Woher kommen **Kostenart, Sachkonto, PSP**? Eigene Z-Tabelle?
- Prüfen (SE11/SE16): Tabellenname? Schlüsselfeld („geplante Tätigkeit")?
- Fallback SAP-Standard: `CSKA/CSKB`, `SKA1/SKB1`, `PRPS`.

### 2. Lean Catalog Rahmenverträge (View 5)
- Wie wird ein „Lean Catalog"-RV in `EKKO` identifiziert? Welche `BSART`? `EKORG`? Kennzeichen?
- Benötigt für Filter im (noch zu erstellenden) `ZC_PM_GOC_CONTRACT_LEAN_VH`.

### 3. Abwicklungsarten / Processing Types (View 5)
- Feste Werte oder Customizing-Tabelle?
- Bekannt: **Gutschrift** und **Rechnung** → Arbeitsplatz gesperrt.
- Vollständige Liste + Sperr-Logik benötigt.

### 4. Termine (View 1)
- Start-/Endtermin als **Dropdown** — welche Werte? (Feste Liste? Kalender/DatePicker?)

---

## Status

| Baustein | Status |
|----------|--------|
| Anlagen / Leistungen / Contract / Supplier / Work Center (Views) | ✅ fertig |
| Technische Objekte (Baum) | ✅ fertig |
| OData V4 Service/Binding | ✅ fertig |
| Lean Catalog Contract / IH-Budget / Abwicklungsarten | ❓ offen |
| Backend: Auftrag anlegen + Banf-Kontierung | 🔨 offen |
| Frontend (6 Views, Wizard, ValueHelps, Validierungen) | 🔨 in Arbeit |

---

## Referenzen
- Mockup-Spezifikation: `20260424_Mockup_Geführte_Auftragserstellung_SAPPM.pdf`
- SAPUI5 SDK: https://ui5.sap.com · Fiori Guidelines: https://experience.sap.com/fiori-design-web/
- Coding-Guidelines: `.github/copilot-instructions.md`