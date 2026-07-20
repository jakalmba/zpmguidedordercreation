sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/base/Log"
], (Controller, JSONModel, MessageBox, Log) => {
    "use strict";

    return Controller.extend("zpmgoc.zpmguidedordercreation.controller.View1", {

        /**
         * Initialisiert die View und legt das lokale Wizard-Zustandsmodell an.
         * Der Zustand (u. a. die Auftragsart) steuert später Navigation und Feldsichtbarkeit.
         */
        onInit() {
            // Lokales Modell für den UI-Zustand des Wizards (noch ohne Backend-Anbindung)
            const oWizardModel = new JSONModel({
                orderType: "RV_ABRUF",
                assetId: ""
            });
            this.getView().setModel(oWizardModel, "wizard");

            // Referenz auf das Wizard-Control für spätere Navigations-/Reset-Logik
            this._oWizard = this.byId("orderWizard");
        },

        /**
         * Reagiert auf die Auswahl der Auftragsart über den Segmented Button.
         * Bestimmt später, welcher Pfad (A/B/C) durch den Wizard genommen wird.
         * @param {sap.ui.base.Event} oEvent - Das selectionChange-Ereignis des Segmented Buttons
         */
        onOrderTypeChange(oEvent) {
            // Gewählten Schlüssel auslesen (RV_ABRUF | IS_GEPLANT | IS_UNGEPLANT)
            const sOrderType = oEvent.getParameter("item").getKey();
            Log.info(`Auftragsart gewählt: ${sOrderType}`, undefined, "View1");
        },

        /**
         * Platzhalter für die Wertehilfe des technischen Platzes (Baumstruktur).
         * Wird in einem späteren Arbeitsschritt implementiert.
         */
        onFunctionalLocationValueHelp() {
            const oBundle = this.getView().getModel("i18n").getResourceBundle();
            MessageBox.information(oBundle.getText("notImplementedYet"));
        },

        /**
         * Wird beim Abschluss des Wizards ausgelöst.
         * Aktuell ohne Funktion – die Speicherlogik folgt in einem späteren Schritt.
         */
        onWizardComplete() {
            Log.info("Wizard abgeschlossen", undefined, "View1");
        },

        /**
         * Bricht die Auftragserstellung nach Rückfrage ab und setzt den Wizard zurück.
         */
        onWizardCancel() {
            const oBundle = this.getView().getModel("i18n").getResourceBundle();
            MessageBox.warning(oBundle.getText("cancelConfirmText"), {
                actions: [MessageBox.Action.YES, MessageBox.Action.NO],
                emphasizedAction: MessageBox.Action.NO,
                onClose: (sAction) => {
                    if (sAction === MessageBox.Action.YES) {
                        // Fortschritt bis zum ersten Schritt verwerfen
                        this._oWizard.discardProgress(this._oWizard.getSteps()[0]);
                    }
                }
            });
        }
    });
});