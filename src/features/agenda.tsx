"use client";

import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import { elegivelAgenda, useEstado } from "./estado";
import { useSom } from "./audio/audio-provider";

import { endereco, eventoData, horarioCerimonia, horarioConvite, localEvento } from "./programacao";
import { versaoPublica } from "./caminho-publico";

const inicio = new Date(eventoData).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
const local = (`${localEvento} · ${endereco}`).replaceAll(",", "\\,");
const titulo = versaoPublica ? "Demonstração do casamento de Giovanni e Paloma" : "Casamento de Giovanni e Paloma";

const calendario = [
  "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Para sempre GP//Casamento//PT-BR", "CALSCALE:GREGORIAN",
  "BEGIN:VEVENT", `UID:casamento-gp-${inicio}@para-sempre-gp.local`, "DTSTAMP:20261230T150000Z",
  `DTSTART:${inicio}`, `SUMMARY:${titulo}`, `LOCATION:${local}`,
  `DESCRIPTION:Convite às ${horarioConvite}. Cerimônia às ${horarioCerimonia}. Festa após a cerimônia.`,
  "END:VEVENT", "END:VCALENDAR", "",
].join("\r\n");

export function Agenda() {
  const { dados, convite } = useEstado();
  const { tocar } = useSom();
  const [mensagem, definir] = useState("");
  if (!elegivelAgenda(dados, convite)) return null;

  function baixar() {
    const url = URL.createObjectURL(new Blob([calendario], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "casamento-giovanni-paloma.ics";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 3000);
    tocar("acao");
    definir("Arquivo preparado. Abra-o no seu calendário para adicionar o evento.");
  }
  return <div className="agenda-acao"><button className="botao botao-borda" onClick={baixar}><CalendarPlus size={18} /> Adicionar à agenda</button>
    {mensagem && <p className="status-inline" role="status">{mensagem}</p>}
  </div>;
}
