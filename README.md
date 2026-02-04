# EsameWeb

## Descrizione del progetto

EsameWeb è un'applicazione web sviluppata in **React + TypeScript** tramite **Vite**, pensata per la gestione dei turni di lavoro e dello staff. L'applicazione fornisce una **dashboard centrale** dalla quale è possibile:

* Visualizzare e gestire i turni
* Consultare i dettagli di un singolo turno
* Gestire lo staff
* Effettuare chiamate API strutturate

L'architettura è modulare e segue una separazione chiara delle responsabilità:

* **pages/**: pagine principali dell'app
* **components/**: componenti riutilizzabili
* **api/**: gestione delle chiamate HTTP
* **core/**: hook e modelli di dominio
* **utils/**: funzioni di utilità (export Excel, generatori, validazioni)

È presente il supporto a **React Query** per la gestione dello stato asincrono e del caching delle chiamate API.

---

## Requisiti

* Node.js >= 18
* npm o yarn

---

## Installazione

1. Clonare il repository o estrarre il progetto

```bash
git clone <repository-url>
cd esameWeb
```

2. Installare le dipendenze

```bash
npm install
npm install react-router-dom
npm install @tanstack/react-query
npm isntall exceljs
npm install axios
npm install file-saver
```

NB file saver potrebbe dare problemi e risultare comunque come errore in tal caso 
```bash
npm i --save-dev @types/file-saver
```


3. Avviare il progetto in modalità sviluppo

```bash
npm run dev
```

4. Aprire il browser su

```
http://localhost:5173
```

---

## Build di produzione

```bash
npm run build
```

---

## Tecnologie utilizzate

* React 18
* TypeScript
* Vite
* React Router
* React Query

---

## Struttura delle chiamate API

Le chiamate API sono centralizzate nella cartella `src/api` e utilizzano React Query per:

* caching automatico
* gestione loading/error
* refetch controllato

---

## Autore

Progetto sviluppato per esame / scopo didattico.
