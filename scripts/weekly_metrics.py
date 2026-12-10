#!/usr/bin/env python3
"""Genera un informe agregado de consultas y cobros en ARS a partir de CSV privados."""

import argparse
from collections import Counter, defaultdict
import csv
from dataclasses import dataclass
from datetime import date
from decimal import Decimal
import html
from pathlib import Path
import re
from uuid import UUID


UNKNOWN = "desconocido"
CHANNELS = {
    "google-organico", "google-perfil", "referido", "contacto-directo", "red-social", "otro", UNKNOWN,
}
SOURCES = {
    "hero", "encabezado", "servicios", "servicio-detalle", "orientador", "final", "flotante", "404", "zona", UNKNOWN,
}
JOURNEYS = {"orientador", "directo", UNKNOWN}
LEAD_FIELDS = (
    "id", "fecha_consulta", "canal", "origen_cta", "recorrido", "zona", "servicio", "tipo_cliente", "calificada",
    "fecha_presupuesto", "fecha_aceptacion", "importe_acordado_ars", "fecha_cobro", "importe_cobrado_ars",
)
PAYMENT_FIELDS = ("id_cobro", "id_consulta", "fecha_cobro", "importe_cobrado_ars")


@dataclass(frozen=True)
class Lead:
    id: UUID
    date: date
    channel: str
    source: str
    journey: str
    zone: str
    service: str
    client: str
    qualified: str
    quoted: date | None
    accepted: date | None
    agreed: Decimal | None
    paid: date | None
    amount: Decimal | None


@dataclass(frozen=True)
class Payment:
    lead_id: UUID
    date: date
    amount: Decimal


def parse_date(raw, field, required=False):
    if not raw and not required:
        return None
    if not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", raw):
        raise ValueError(f"{field}: se espera una fecha YYYY-MM-DD.")
    try:
        return date.fromisoformat(raw)
    except ValueError:
        raise ValueError(f"{field}: fecha inexistente.") from None


def parse_amount(raw, field, required=False):
    if not raw and not required:
        return None
    if not re.fullmatch(r"[0-9]{1,15}(?:\.[0-9]{1,2})?", raw):
        raise ValueError(f"{field}: se espera un importe no negativo en ARS, con punto decimal y hasta dos centavos.")
    return Decimal(raw)


def parse_id(raw, field):
    try:
        value = UUID(raw)
    except ValueError:
        raise ValueError(f"{field}: UUID v4 inválido.") from None
    if value.version != 4 or str(value) != raw.lower():
        raise ValueError(f"{field}: UUID v4 inválido.")
    return value


def enum(raw, name, allowed):
    if raw and raw not in allowed:
        raise ValueError(f"{name}: valor fuera del catálogo.")
    return raw or UNKNOWN


def category(raw, field):
    if len(raw) > 80 or any(not char.isprintable() for char in raw):
        raise ValueError(f"{field}: usá una categoría breve, sin datos personales.")
    return raw or UNKNOWN


def rows(path, fields):
    if "ejemplo" in path.name.lower():
        raise ValueError("Los archivos marcados como ejemplo se excluyen del informe.")
    try:
        with path.open(encoding="utf-8-sig", newline="") as stream:
            reader = csv.DictReader(stream, strict=True)
            if reader.fieldnames != list(fields):
                raise ValueError(f"Encabezado incorrecto en {path.name}. Usá la plantilla vigente o consultá la migración.")
            for row in reader:
                if None in row or any(value is None for value in row.values()):
                    raise ValueError(f"{path.name}, línea {reader.line_num}: cantidad incorrecta de columnas.")
                if any(row.values()):
                    yield reader.line_num, {name: value.strip() for name, value in row.items()}
    except csv.Error as exc:
        raise ValueError(f"CSV inválido en {path.name}: {exc}") from exc


def load_leads(path):
    leads = {}
    for line, row in rows(path, LEAD_FIELDS):
        try:
            key = parse_id(row["id"], "id")
            if key in leads:
                raise ValueError("id de consulta duplicado.")
            started = parse_date(row["fecha_consulta"], "fecha_consulta", required=True)
            quoted = parse_date(row["fecha_presupuesto"], "fecha_presupuesto")
            accepted = parse_date(row["fecha_aceptacion"], "fecha_aceptacion")
            paid = parse_date(row["fecha_cobro"], "fecha_cobro")
            agreed = parse_amount(row["importe_acordado_ars"], "importe_acordado_ars")
            amount = parse_amount(row["importe_cobrado_ars"], "importe_cobrado_ars")
            if (quoted and quoted < started) or (accepted and (not quoted or accepted < quoted)):
                raise ValueError("Revisá el orden consulta → presupuesto → aceptación.")
            if agreed is not None and accepted is None:
                raise ValueError("Un importe acordado requiere fecha de aceptación.")
            if (paid is None) != (amount is None) or (paid and (not accepted or paid < accepted)):
                raise ValueError("Un cobro requiere fecha e importe, y debe ser posterior o igual a la aceptación.")
            leads[key] = Lead(
                key, started, enum(row["canal"], "canal", CHANNELS), enum(row["origen_cta"], "origen_cta", SOURCES),
                enum(row["recorrido"], "recorrido", JOURNEYS), category(row["zona"], "zona"),
                category(row["servicio"], "servicio"), category(row["tipo_cliente"], "tipo_cliente"),
                enum(row["calificada"], "calificada", {"si", "no", UNKNOWN}), quoted, accepted, agreed, paid, amount,
            )
        except ValueError as exc:
            raise ValueError(f"{path.name}, línea {line}: {exc}") from exc
    return leads


def load_payments(leads, path=None):
    payments = [Payment(lead.id, lead.paid, lead.amount) for lead in leads.values() if lead.paid is not None]
    if path is None:
        return payments

    payment_ids = set()
    for line, row in rows(path, PAYMENT_FIELDS):
        try:
            key = parse_id(row["id_cobro"], "id_cobro")
            if key in payment_ids:
                raise ValueError("id de cobro duplicado.")
            lead_id = parse_id(row["id_consulta"], "id_consulta")
            payment_date = parse_date(row["fecha_cobro"], "fecha_cobro", required=True)
            amount = parse_amount(row["importe_cobrado_ars"], "importe_cobrado_ars", required=True)
            lead = leads.get(lead_id)
            if lead is None:
                raise ValueError("El cobro apunta a una consulta inexistente.")
            if lead.paid is not None:
                raise ValueError("La misma consulta tiene cobros en ambos CSV. Usá un solo formato.")
            if lead.accepted is None or payment_date < lead.accepted:
                raise ValueError("El cobro requiere aceptación en una fecha anterior o igual.")
            payment_ids.add(key)
            payments.append(Payment(lead_id, payment_date, amount))
        except ValueError as exc:
            raise ValueError(f"{path.name}, línea {line}: {exc}") from exc
    return payments


def metric_counts(leads, end):
    return (
        len(leads), sum(lead.qualified == "si" for lead in leads),
        sum(lead.quoted is not None and lead.quoted <= end for lead in leads),
        sum(lead.accepted is not None and lead.accepted <= end for lead in leads),
    )


def money(value):
    return f"ARS {value:.2f}"


def ratio(numerator, denominator):
    percent = f"{Decimal(numerator) * 100 / denominator:.1f} %" if denominator else "N/D"
    return f"{percent} ({numerator}/{denominator})"


def label(value):
    return re.sub(r"([\\|`*_\[\]])", r"\\\1", html.escape(value))


def render_report(leads, payments, start, end):
    cohort = [lead for lead in leads.values() if start <= lead.date <= end]
    paid_in_period = [payment for payment in payments if start <= payment.date <= end]
    total, qualified, quoted, accepted = metric_counts(cohort, end)
    missing_qualification = sum(lead.qualified == UNKNOWN for lead in cohort)
    agreed = [lead.agreed for lead in cohort if lead.accepted and lead.accepted <= end and lead.agreed is not None]
    total_paid = sum((payment.amount for payment in paid_in_period), Decimal(0))

    lines = [
        "# Resumen comercial de JM Soluciones", "",
        f"Período inclusivo del {start} al {end} · hora local de Argentina", "",
        "## Consultas de la cohorte", "",
        f"- Consultas: {total}",
        f"- Calificadas: {qualified} ({missing_qualification} sin calificación conocida)",
        f"- Presupuestos enviados: {quoted}",
        f"- Presupuestos aceptados: {accepted}",
        f"- Calificadas / consultas: {ratio(qualified, total)}",
        f"- Presupuestos / consultas: {ratio(quoted, total)}",
        f"- Aceptados / presupuestos: {ratio(accepted, quoted)}",
        f"- Importe acordado conocido: {money(sum(agreed, Decimal(0)))} ({accepted - len(agreed)} aceptados sin importe)",
        "",
        "## Cobros por fecha efectiva", "",
        f"- Cobrado en el período: {money(total_paid)} en {len(paid_in_period)} transacciones.",
        "- Incluye ingresos de consultas anteriores y pagos parciales registrados.",
    ]

    for title, field in (("Canal de adquisición", "channel"), ("Servicio", "service")):
        groups = defaultdict(list)
        collections = defaultdict(Decimal)
        for lead in cohort:
            groups[getattr(lead, field)].append(lead)
        for payment in paid_in_period:
            collections[getattr(leads[payment.lead_id], field)] += payment.amount
        lines.extend([
            "", f"## {title}", "",
            "| Categoría | Consultas | Calificadas | Presupuestos | Aceptados | Cobrado en el período |",
            "| --- | ---: | ---: | ---: | ---: | ---: |",
        ])
        for group in sorted(groups.keys() | collections.keys()):
            values = " | ".join(map(str, metric_counts(groups[group], end)))
            lines.append(f"| {label(group)} | {values} | {money(collections[group])} |")
        if not groups and not collections:
            lines.append("| Sin registros | 0 | 0 | 0 | 0 | ARS 0.00 |")

    for title, field in (("Origen del CTA", "source"), ("Recorrido", "journey"), ("Zona", "zone"), ("Tipo de cliente", "client")):
        lines.extend(["", f"## {title}", ""])
        counts = Counter(getattr(lead, field) for lead in cohort)
        lines.extend(f"- {label(group)}: {count}" for group, count in sorted(counts.items()))
        if not counts:
            lines.append("Sin registros.")

    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("consultas", type=Path)
    parser.add_argument("desde")
    parser.add_argument("hasta")
    parser.add_argument("salida", type=Path, nargs="?")
    parser.add_argument("--cobros", type=Path, help="CSV privado de transacciones, para pagos parciales")
    args = parser.parse_args()
    try:
        start = parse_date(args.desde, "desde", required=True)
        end = parse_date(args.hasta, "hasta", required=True)
        if start > end:
            raise ValueError("La fecha desde no puede ser posterior a hasta.")
        leads = load_leads(args.consultas)
        payments = load_payments(leads, args.cobros)
        report = render_report(leads, payments, start, end)
        if args.salida:
            inputs = [p for p in (args.consultas, args.cobros) if p is not None]
            if any(p.resolve() == args.salida.resolve() or
                   (args.salida.exists() and p.samefile(args.salida)) for p in inputs):
                raise ValueError("La salida debe ser un archivo distinto de los registros de entrada.")
            args.salida.write_text(report, encoding="utf-8")
        else:
            print(report, end="")
    except (ValueError, OSError) as exc:
        parser.exit(1, f"Error: {exc}\n")


if __name__ == "__main__":
    main()
