import csv
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from uuid import uuid4

from weekly_metrics import LEAD_FIELDS, PAYMENT_FIELDS, load_leads, load_payments, render_report


class WeeklyMetricsTest(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.leads_file = Path(folder.name) / "consultas.csv"
        self.payments_file = Path(folder.name) / "cobros.csv"
        self.first = "2026-12-01"
        self.last = "2026-12-07"

    def write(self, path, fields, *rows):
        with path.open("w", encoding="utf-8", newline="") as stream:
            writer = csv.DictWriter(stream, fields, lineterminator="\n")
            writer.writeheader()
            writer.writerows(rows)

    def lead(self, **values):
        return dict(id=str(uuid4()), fecha_consulta=self.first) | values

    def payment(self, lead, **values):
        return dict(id_cobro=str(uuid4()), id_consulta=lead["id"], fecha_cobro=self.last,
                    importe_cobrado_ars="80.25") | values

    def report(self, *leads, payments=()):
        self.write(self.leads_file, LEAD_FIELDS, *leads)
        self.write(self.payments_file, PAYMENT_FIELDS, *payments)
        records = load_leads(self.leads_file)
        return render_report(records, load_payments(records, self.payments_file),
                             date.fromisoformat(self.first), date.fromisoformat(self.last))

    def test_empty_fixture(self):
        result = self.report()
        self.assertIn("Consultas: 0", result)
        self.assertIn("N/D (0/0)", result)
        self.assertIn("ARS 0.00 en 0 transacciones", result)

    def test_csv_escaping_unicode_and_separate_dimensions(self):
        result = self.report(self.lead(
            canal="referido", origen_cta="zona", recorrido="orientador", servicio="Luces, térmicas",
            zona='Ciudad, "microcentro"', tipo_cliente="comercio", calificada="si",
        ), self.lead(origen_cta="hero", recorrido="directo"))
        self.assertIn('Ciudad, &quot;microcentro&quot;', result)
        self.assertIn("| Luces, térmicas | 1 |", result)
        self.assertIn("| desconocido | 1 |", result)
        self.assertIn("| referido | 1 |", result)
        self.assertIn("- zona: 1", result)
        self.assertIn("- orientador: 1", result)
        self.assertIn("1 sin calificación conocida", result)

    def test_inclusive_cohort_cutoff_and_partial_receipts(self):
        prior = self.lead(fecha_consulta="2026-11-30", fecha_presupuesto="2026-11-30",
                          fecha_aceptacion=self.first, canal="referido", servicio="Obras")
        first = self.lead(fecha_presupuesto=self.first, fecha_aceptacion=self.last, importe_acordado_ars="300.00")
        last = self.lead(fecha_consulta=self.last, fecha_presupuesto="2026-12-08")
        tomorrow = self.lead(fecha_consulta="2026-12-08")
        result = self.report(prior, first, last, tomorrow, payments=[
            self.payment(prior, fecha_cobro=self.first, importe_cobrado_ars="30.10"),
            self.payment(prior, importe_cobrado_ars="40.25"),
            self.payment(prior, fecha_cobro="2026-12-08", importe_cobrado_ars="20.00"),
            self.payment(first, importe_cobrado_ars="10.00"),
        ])
        self.assertIn("Consultas: 2", result)
        self.assertIn("Presupuestos enviados: 1", result)
        self.assertIn("Presupuestos aceptados: 1", result)
        self.assertIn("50.0 % (1/2)", result)
        self.assertIn("ARS 80.35 en 3 transacciones", result)
        self.assertIn("Importe acordado conocido: ARS 300.00", result)
        self.assertIn("| referido | 0 | 0 | 0 | 0 | ARS 70.35 |", result)

    def test_one_payment_from_lead(self):
        result = self.report(self.lead(fecha_presupuesto=self.first, fecha_aceptacion=self.first,
                                       fecha_cobro=self.last, importe_cobrado_ars="35.50"))
        self.assertIn("ARS 35.50 en 1 transacciones", result)
        self.assertIn("1 aceptados sin importe", result)

    def test_rejects_invalid_dates_amounts_states_and_duplicate_leads(self):
        cases = [
            ({"id": "cliente"}, "UUID"),
            ({"fecha_consulta": "2026-12-32"}, "inexistente"),
            ({"fecha_consulta": "20261201"}, "YYYY-MM-DD"),
            ({"canal": "hero"}, "fuera del catálogo"),
            ({"origen_cta": "google-organico"}, "fuera del catálogo"),
            ({"recorrido": "WhatsApp"}, "fuera del catálogo"),
            ({"calificada": "alta"}, "fuera del catálogo"),
            ({"fecha_presupuesto": "2026-11-30"}, "orden"),
            ({"fecha_aceptacion": self.first}, "orden"),
            ({"importe_acordado_ars": "-1"}, "no negativo"),
            ({"importe_acordado_ars": "NaN"}, "no negativo"),
            ({"fecha_cobro": self.last}, "fecha e importe"),
        ]
        for fields, message in cases:
            with self.subTest(fields=fields), self.assertRaisesRegex(ValueError, message):
                self.report(self.lead(**fields))
        duplicate = self.lead()
        with self.assertRaisesRegex(ValueError, "consulta duplicado"):
            self.report(duplicate, duplicate)

    def test_rejects_duplicate_or_orphan_payments_and_double_counting(self):
        lead = self.lead(fecha_presupuesto=self.first, fecha_aceptacion=self.last)
        payment = self.payment(lead)
        with self.assertRaisesRegex(ValueError, "cobro duplicado"):
            self.report(lead, payments=[payment, payment])
        with self.assertRaisesRegex(ValueError, "consulta inexistente"):
            self.report(payments=[payment])
        with self.assertRaisesRegex(ValueError, "requiere aceptación"):
            self.report(lead, payments=[self.payment(lead, fecha_cobro=self.first)])
        with self.assertRaisesRegex(ValueError, "ambos CSV"):
            self.report(lead | {"fecha_cobro": self.last, "importe_cobrado_ars": "80.25"}, payments=[payment])

    def test_rejects_legacy_schema_invalid_csv_and_examples(self):
        self.write(self.leads_file, ("fecha_hora", "observaciones"))
        with self.assertRaisesRegex(ValueError, "Encabezado incorrecto"):
            load_leads(self.leads_file)
        self.leads_file.write_text(",".join(LEAD_FIELDS) + '\n"sin cierre\n')
        with self.assertRaisesRegex(ValueError, "CSV inválido"):
            load_leads(self.leads_file)
        with self.assertRaisesRegex(ValueError, "cantidad incorrecta"):
            self.leads_file.write_text(",".join(LEAD_FIELDS) + "\nuna-columna\n")
            load_leads(self.leads_file)
        with self.assertRaisesRegex(ValueError, "marcados como ejemplo"):
            load_leads(self.leads_file.with_name("ejemplo_consultas.csv"))


if __name__ == "__main__":
    unittest.main()
