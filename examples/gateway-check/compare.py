"""Offline cost comparison. Python 3.9+, no installation or network access."""
from decimal import Decimal


def cost_per_accept(billed, accepted, attempted):
    amount = Decimal(str(billed))
    if not amount.is_finite() or amount < 0:
        raise ValueError("Check the statement total")
    if not all(type(n) is int for n in (accepted, attempted)) or not 0 <= accepted <= attempted:
        raise ValueError("Counts must be integers with 0 <= accepted <= attempted")
    return amount / accepted if accepted else None


def outcome(status, text, allow_backup):
    """Illustrative text-only client policy, not a gateway emulator."""
    if status in (429, 503) and allow_backup:
        return "try one approved alternative"
    if status == 200 and isinstance(text, str) and text.strip():
        return "grade the text"
    return "stop and review"


if __name__ == "__main__":
    cases = [("A", "1.80", 90, 100), ("B", "1.60", 64, 100)]
    for label, cost, accepted, attempts in cases:
        unit = cost_per_accept(cost, accepted, attempts)
        print(label, "USD per accepted answer", unit if unit is not None else "undefined")
    assert cost_per_accept("1.80", 90, 100) == Decimal("0.020")
    assert cost_per_accept("1.60", 64, 100) == Decimal("0.025")
    assert cost_per_accept("0", 0, 0) is None
    assert outcome(503, "", True).startswith("try")
    assert outcome(429, "", False).startswith("stop")
    assert outcome(401, "", True).startswith("stop")
    assert outcome(200, " ", True).startswith("stop")
    assert outcome(200, "OK", True).startswith("grade")
