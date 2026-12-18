"use client";

import { useLayoutEffect } from "react";
import { anwenden, auslesen, gespeichertLesen } from "@/lib/einstellungen";

// Das Skript im <head> setzt das Theme schon beim Laden. Im Dev-Modus setzt React die
// Attribute auf <html> beim zweiten Mounten zurück, darum hier nochmal anwenden.
export function EinstellungenAnwenden() {
  useLayoutEffect(() => {
    anwenden(auslesen(gespeichertLesen()));
  }, []);
  return null;
}
