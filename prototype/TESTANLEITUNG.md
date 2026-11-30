# Testanleitung: Raumreservierung

Diese Anleitung führt Schritt für Schritt durch die Bedienung und die wichtigsten manuellen Tests des Prototyps.

## 1. Prototyp starten

Der Prototyp benötigt weder Installation noch Build-Schritt:

1. Öffnen Sie den Ordner `prototype` im Datei-Explorer.
2. Öffnen Sie `index.html` in einem aktuellen Browser (zum Beispiel Firefox, Chrome, Edge oder Safari).
3. Die Startseite **„Verfügbaren Raum finden“** mit sechs Beispielsräumen sollte erscheinen.

Falls Ihr Browser die lokale Datei nicht korrekt lädt, starten Sie im Stammverzeichnis des Repositorys einen lokalen Webserver:

```bash
python3 -m http.server 8000 --directory prototype
```

Rufen Sie dann im Browser <http://localhost:8000> auf. Beenden Sie den Server anschließend mit `Ctrl+C` im Terminal.

## 2. Räume suchen und filtern

Auf der Seite **„Verfügbaren Raum finden“** stehen die Filter **Datum**, **HTW-Standort**, **Gebäude**, **Mindestens Plätze** und **Ausstattung** zur Verfügung. Die Räume sind auf die Campusse **Treskowallee** und **Wilhelminenhof** verteilt.

1. Lassen Sie zunächst alle Filter unverändert und klicken Sie auf **Suchen**.
   - Erwartung: Alle sechs Räume beider Standorte werden angezeigt.
2. Wählen Sie als HTW-Standort **Campus Treskowallee** und klicken Sie auf **Suchen**.
   - Erwartung: Nur die drei Räume in Treskowallee werden angezeigt.
3. Wählen Sie als HTW-Standort **Campus Wilhelminenhof**, als Gebäude **Gebäude B**, geben Sie bei **Mindestens Plätze** `10` ein und klicken Sie auf **Suchen**.
   - Erwartung: Nur **Raum B204** wird angezeigt (10 Plätze).
4. Wählen Sie bei der Ausstattung **Whiteboard** und klicken Sie erneut auf **Suchen**.
   - Erwartung: Es erscheint **„Keine Räume gefunden“**, da B204 kein Whiteboard hat.
5. Ändern Sie den HTW-Standort und das Gebäude zu **Alle**, lassen Sie die Mindestkapazität auf `10` und wählen Sie **Beamer**.
   - Erwartung: Es erscheinen **Raum A205**, **Raum B204** und **Raum C301**.
6. Ändern Sie die Mindestkapazität auf `30` und klicken Sie auf **Suchen**.
   - Erwartung: Es erscheint **„Keine Räume gefunden“**. Ändern Sie die Filter wieder, um Räume zu sehen.

## 3. Reservierung anlegen

1. Stellen Sie sicher, dass ein Datum ausgewählt ist. Für diesen Test können Sie das heutige oder ein zukünftiges Datum verwenden.
2. Klicken Sie bei **Raum A101** auf **Verfügbare Zeiten anzeigen**.
3. Prüfen Sie die Raumdetails und wählen Sie **09:00 Uhr**.
   - Erwartung: Der gewählte Zeitpunkt wird hervorgehoben. In der Zusammenfassung steht `09:00–10:00 Uhr`; **Reservieren** ist jetzt aktiv.
4. Klicken Sie auf **Reservieren**.
   - Erwartung: Eine Bestätigung erscheint kurz. Die Ansicht **Meine Reservierungen** zeigt Raum A101, das gewählte Datum und `09:00–10:00 Uhr`.

## 4. Reservierung und Zeitslot prüfen

1. Wählen Sie oben **Räume**.
2. Öffnen Sie für **Raum A101** erneut die verfügbaren Zeiten am selben Datum.
   - Erwartung: **09:00 Uhr** ist deaktiviert und als nicht verfügbar markiert. Andere Zeiten bleiben auswählbar.
3. Ändern Sie das Datum über den Datumsfilter und klicken Sie auf **Suchen**. Öffnen Sie anschließend wieder die Zeiten von Raum A101.
   - Erwartung: **09:00 Uhr** ist an diesem anderen Datum wieder verfügbar.

## 5. Reservierung stornieren

1. Öffnen Sie **Meine Reservierungen**.
2. Klicken Sie bei der Testreservierung auf **Reservierung stornieren**.
   - Erwartung: Eine Stornierungsbestätigung erscheint und die Reservierung verschwindet aus der Liste.
3. Öffnen Sie erneut die verfügbaren Zeiten von Raum A101 am ursprünglichen Datum.
   - Erwartung: **09:00 Uhr** ist wieder auswählbar.

## 6. Leere Ansicht und Navigation prüfen

1. Öffnen Sie **Meine Reservierungen**, bevor Sie eine Reservierung angelegt haben, oder nachdem Sie alle Reservierungen storniert haben.
   - Erwartung: Es erscheint **„Noch keine Reservierung“** mit der Schaltfläche **Raum finden**.
2. Klicken Sie auf **Raum finden**.
   - Erwartung: Die Raumübersicht wird geöffnet.
3. Öffnen Sie in einer Reservierungsansicht **Zurück zur Raumübersicht** oder **Abbrechen**.
   - Erwartung: Die Raumübersicht wird geöffnet; es wird keine Reservierung angelegt.

## 7. Darstellung und Offline-Verhalten prüfen

- Verkleinern Sie das Browserfenster oder öffnen Sie die Seite auf einem Smartphone. Filter, Räume und Reservierungsdetails sollten weiterhin lesbar und bedienbar sein.
- Der Prototyp verwendet lokale Dateien und benötigt keine Anmeldung, kein Backend und keine Internetverbindung. Laden Sie die bereits lokal geöffneten Dateien testweise ohne Netzwerkverbindung neu.

## Hinweise zur Testumgebung

- Die Beispieldaten enthalten sechs Räume auf dem Campus Treskowallee (A101, A205, B112) und dem Campus Wilhelminenhof (B204, C301, D110).
- Im Ausgangszustand gibt es keine Reservierungen. Reservierungen werden nur im Arbeitsspeicher des geöffneten Browser-Tabs gehalten.
- Ein Neuladen der Seite oder Schließen des Tabs setzt die Reservierungen zurück. Sie werden weder gespeichert noch zwischen Tabs oder Personen geteilt.
- Jede Reservierung dauert genau eine Stunde. Die angebotenen Startzeiten reichen von **08:00 Uhr** bis **18:00 Uhr** in einstündigen Abständen.
- Der Prototyp prüft nicht, ob eine Uhrzeit in der Vergangenheit liegt. Verwenden Sie für reproduzierbare Tests daher ein passendes Datum.
