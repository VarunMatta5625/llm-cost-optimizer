# Tests

Run all of them (no network, no dependencies, Python 3.13):

```bash
python3 -m unittest discover -s poc -v
```

All tests are in `poc/test_optimizer.py`.

## Cost engine

| Test | What it covers |
|---|---|
| `test_list_price` | Current monthly cost from per-token prices |
| `test_caching_uses_read_and_write_prices` | Caching math with a 90% hit rate |
| `test_no_caching_below_minimum_prefix_or_traffic` | No invented caching savings |
| `test_batch_applies_only_to_delayable_share` | Batch math |
| `test_groq_batch_does_not_stack_with_cache` | Provider rule: discounts do not stack |
| `test_long_context_rates` | Higher rates above the long-context threshold |
| `test_levers_are_not_double_counted` | Levers sum to total savings; caching is measured on the recommended model |
| `test_committed_discount_applies_to_what_is_left` | 20% is applied last |
| `test_frontier_requirement_is_respected` | "Must stay frontier" is never downgraded |
| `test_reason_admits_current_model_is_below_the_bar` | The explanation does not claim a weak model meets the bar |
| `test_already_cheapest_setup_reports_no_savings` | Honest zero |

## LLM output and abuse limits

| Test | What it covers |
|---|---|
| `test_valid_output_is_parsed_and_inferred_fields_marked` | Good JSON, inferred fields |
| `test_guessed_values_are_marked_even_if_the_model_claims_otherwise` | Code, not the model, decides what counts as stated |
| `test_monthly_figure_is_not_multiplied_again` | A monthly number multiplied by 30 is corrected |
| `test_count_without_a_period_is_monthly_and_marked` | Only "per day/night" or "daily" is multiplied by 30 |
| `test_invalid_output_is_rejected` | Non-JSON, wrong shape, unknown model, wrong types, out of range |
| `test_timeout_and_disabled_fall_back` | Timeout and AI switched off |
| `test_long_input_is_refused` | Maximum input length |
| `test_daily_cap_and_rate_limit` | $5 hard cap even if configured higher; per-minute limit |

## Privacy

| Test | What it covers |
|---|---|
| `test_lead_is_validated_before_it_is_stored` | Email and field length validation |
| `test_public_report_has_no_personal_fields` | Public report holds only workload numbers |
