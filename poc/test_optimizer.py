"""Run with: python3 -m unittest discover -s poc -v"""
import json
import tempfile
import unittest
from dataclasses import replace
from pathlib import Path

import optimizer as opt

CATALOG = opt.load_catalog()

BASE = opt.Line(model="claude-sonnet-5-5", requests=100_000, input_tokens=10_000,
                output_tokens=1_000, task="chat", quality="frontier",
                repeat_share=0.0, delay_share=0.0)


def sonnet(**changes):
    return opt.monthly_cost(CATALOG.models["claude-sonnet-5-5"], replace(BASE, **changes), 100_000)


class CostEngine(unittest.TestCase):
    def test_list_price(self):
        # 10k in at $2 plus 1k out at $10 is $0.03 a request
        self.assertAlmostEqual(sonnet().final, 3_000)

    def test_caching_uses_read_and_write_prices(self):
        # 8k prefix at 90% x $0.10 + 10% x $2.50 = $0.34 per 1M instead of $2
        self.assertAlmostEqual(sonnet(repeat_share=0.8).cached, 3_000 - 800 * (2 - 0.34))

    def test_no_caching_below_minimum_prefix_or_traffic(self):
        short = sonnet(input_tokens=500, repeat_share=0.8)
        self.assertEqual(short.cached, short.list_price)
        quiet = opt.monthly_cost(CATALOG.models["claude-sonnet-5-5"],
                                 replace(BASE, repeat_share=0.8), 100)
        self.assertEqual(quiet.cached, quiet.list_price)

    def test_batch_applies_only_to_delayable_share(self):
        self.assertAlmostEqual(sonnet(delay_share=0.5).final, 3_000 * 0.75)

    def test_groq_batch_does_not_stack_with_cache(self):
        model = CATALOG.models["openai/gpt-oss-120b"]
        line = replace(BASE, repeat_share=1.0, delay_share=1.0)
        cost = opt.monthly_cost(model, line, line.requests)
        self.assertAlmostEqual(cost.final, min(cost.cached, cost.list_price * 0.5))

    def test_long_context_rates(self):
        model = CATALOG.models["claude-haiku-5-5"]
        cost = opt.monthly_cost(model, replace(BASE, input_tokens=200_000, output_tokens=0), 1)
        self.assertAlmostEqual(cost.list_price, 200_000 * 0.50 / 1e6)

    def test_levers_are_not_double_counted(self):
        line = replace(BASE, model="gpt-6.3-astra", quality="good",
                       repeat_share=0.8, delay_share=0.5)
        result = opt.analyse_line(line, CATALOG)
        self.assertAlmostEqual(sum(result.levers.values()), result.savings)
        self.assertTrue(all(v >= 0 for v in result.levers.values()))
        self.assertEqual(0, min(result.levers["downgrade"], result.levers["routing"]))
        # caching is measured on the recommended model, not the one being replaced
        old = opt.monthly_cost(CATALOG.models[line.model], line, line.requests)
        self.assertLess(result.levers["caching"], old.list_price - old.cached)

    def test_model_cheaper_only_once_its_caching_applies_is_recommended(self):
        line = replace(BASE, model="gemini-4-hydrogen", task="code", requests=200_000,
                       input_tokens=3_000, output_tokens=300, repeat_share=0.7)
        result = opt.analyse_line(line, CATALOG)
        self.assertNotEqual("gemini-4-hydrogen", result.plan.parts[0][0])
        self.assertGreater(result.savings, 0)
        self.assertEqual(0, result.levers["downgrade"])
        self.assertAlmostEqual(result.savings, result.levers["caching"])
        self.assertGreaterEqual(min(result.levers.values()), -1e-9)

    def test_committed_discount_applies_to_what_is_left(self):
        report = opt.analyse([BASE], CATALOG)
        self.assertAlmostEqual(report.committed_extra, report.optimised * 0.2)

    def test_frontier_requirement_is_respected(self):
        result = opt.analyse_line(BASE, CATALOG)
        for model_id, _ in result.plan.parts:
            self.assertGreaterEqual(CATALOG.models[model_id].score, 50)
        self.assertIsNone(opt.routing_plan(BASE, CATALOG))

    def test_reason_admits_current_model_is_below_the_bar(self):
        result = opt.analyse_line(replace(BASE, model="claude-haiku-5-5"), CATALOG)
        self.assertEqual("keep", result.plan.kind)
        self.assertIn("below the frontier bar", result.reason)

    def test_already_cheapest_setup_reports_no_savings(self):
        line = replace(BASE, model="ministral-3-3b", task="classification",
                       quality="cheapest", input_tokens=200, output_tokens=10)
        result = opt.analyse_line(line, CATALOG)
        self.assertEqual("keep", result.plan.kind)
        self.assertEqual(0, result.savings)

    def test_unscored_models_are_never_recommended_routed_to_or_listed(self):
        unscored = {m.id for m in CATALOG.models.values() if m.score is None}
        self.assertTrue(unscored)
        for task in opt.TASKS:
            for quality in opt.QUALITIES:
                line = replace(BASE, model="claude-opus-5-5", task=task, quality=quality,
                               requests=200_000, input_tokens=800, output_tokens=50)
                result = opt.analyse_line(line, CATALOG)
                shown = {i for p in [result.plan, *result.top] for i, _ in p.parts}
                self.assertFalse(shown & unscored, (task, quality))
                routed = opt.routing_plan(line, CATALOG)
                if routed:
                    self.assertFalse({i for i, _ in routed.parts} & unscored)

    def test_reason_for_unscored_current_model_says_it_has_no_score(self):
        line = replace(BASE, model="ministral-3-3b", task="classification",
                       quality="cheapest", input_tokens=200, output_tokens=10)
        self.assertIn("no benchmark score", opt.analyse_line(line, CATALOG).reason)


def answer(payload):
    return {"candidates": [{"content": {"parts": [{"text": payload}]}}]}


class Intake(unittest.TestCase):
    good = {"lines": [dict(opt.DEMO[0], inferred=["input_tokens", "bogus"])]}
    env = {"AI_INTAKE_ENABLED": "true", "LLM_API_KEY": "test-key"}

    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.usage = Path(folder.name) / "usage.json"

    def run_intake(self, payload, env=None, text="a support bot"):
        return opt.run_intake(text, CATALOG, self.env if env is None else env, self.usage,
                              transport=lambda *_: answer(payload))

    def test_valid_output_is_parsed_and_inferred_fields_marked(self):
        text = ("GPT-6.3 Astra, 40k requests a month, 4000 input and 400 output tokens, "
                "good enough, 75% repeated, 0% can wait")
        drafts = self.run_intake(json.dumps(self.good), text=text)
        self.assertEqual({"input_tokens"}, drafts[0].inferred)

    def test_guessed_values_are_marked_even_if_the_model_claims_otherwise(self):
        # Seen live: the model picked a model and "frontier" and marked neither.
        claimed = dict(opt.DEMO[0], quality="frontier", inferred=[])
        text = "We run a support bot on GPT-4-class models, about 40k chats a month."
        draft = self.run_intake(json.dumps({"lines": [claimed]}), text=text)[0]
        self.assertEqual("good", draft.line.quality)
        self.assertLessEqual({"model", "quality", "input_tokens", "repeat_share"}, draft.inferred)
        self.assertNotIn("requests", draft.inferred)

    def test_monthly_figure_is_not_multiplied_again(self):
        claimed = dict(opt.DEMO[0], requests=1_200_000, inferred=[])
        text = "about 40k chats a month"
        draft = self.run_intake(json.dumps({"lines": [claimed]}), text=text)[0]
        self.assertEqual(40_000, draft.line.requests)

    def test_count_without_a_period_is_monthly_and_marked(self):
        claimed = dict(opt.DEMO[1], requests=6_000_000, inferred=[])
        for text, expected in (("a nightly job that tags 200k tickets", 200_000),
                               ("a job that tags 200k tickets per night", 6_000_000)):
            draft = self.run_intake(json.dumps({"lines": [claimed]}), text=text)[0]
            self.assertEqual(expected, draft.line.requests, text)
        draft = self.run_intake(json.dumps({"lines": [dict(claimed, requests=200_000)]}),
                                text="a nightly job that tags 200k tickets")[0]
        self.assertIn("requests", draft.inferred)

    def test_invalid_output_is_rejected(self):
        line = self.good["lines"][0]
        bad = ["not json", "[]", '{"lines": []}',
               json.dumps({"lines": [dict(line, model="gpt-imaginary")]}),
               json.dumps({"lines": [dict(line, requests="many")]}),
               json.dumps({"lines": [dict(line, repeat_share=7)]})]
        for payload in bad:
            with self.subTest(payload=payload), self.assertRaises(opt.IntakeError):
                opt.run_intake("x", CATALOG, self.env, self.usage.with_name(str(len(payload))),
                               transport=lambda *_, p=payload: answer(p))

    def test_timeout_and_disabled_fall_back(self):
        def timeout(*_):
            raise TimeoutError
        with self.assertRaises(opt.IntakeError):
            opt.run_intake("x", CATALOG, self.env, self.usage, transport=timeout)
        with self.assertRaisesRegex(opt.IntakeError, "turned off"):
            self.run_intake("{}", env={})

    def test_long_input_is_refused(self):
        with self.assertRaisesRegex(opt.IntakeError, "under"):
            self.run_intake("{}", text="x" * (opt.MAX_INTAKE_CHARS + 1))

    def test_daily_cap_and_rate_limit(self):
        with self.assertRaisesRegex(opt.LimitError, "budget"):
            opt.reserve(self.usage, 6.0, 100.0, 0)
        for _ in range(opt.CALLS_PER_MINUTE):
            opt.reserve(self.usage, 0.01, 5.0, 10)
        with self.assertRaisesRegex(opt.LimitError, "minute"):
            opt.reserve(self.usage, 0.01, 5.0, 20)


class Privacy(unittest.TestCase):
    def test_lead_is_validated_before_it_is_stored(self):
        with tempfile.TemporaryDirectory() as folder:
            for bad in ({"email": "nope"}, {"email": "a@b.co", "company": "x" * 101}):
                with self.assertRaises(ValueError):
                    opt.save_lead(bad, Path(folder), 0)
            opt.save_lead({"email": "a@b.co"}, Path(folder), 0)
            self.assertEqual(1, len((Path(folder) / "leads.jsonl").read_text().splitlines()))

    def test_public_report_has_no_personal_fields(self):
        public = opt.public_report(opt.analyse([BASE], CATALOG))
        self.assertEqual({"created", "lines", "current", "optimised", "annual_savings"},
                         set(public))


if __name__ == "__main__":
    unittest.main()
