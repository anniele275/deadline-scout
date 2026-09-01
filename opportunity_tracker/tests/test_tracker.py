from datetime import date, timedelta

import pytest

from tracker import Opportunity, Storage, ValidationError, filter_opportunities
from tracker.cli import main
from tracker.service import flag

TODAY = date(2026, 9, 1)


def make(name, category="club", offset=3):
    return Opportunity.create(name, category, (TODAY + timedelta(days=offset)).isoformat())


def test_validation_rejects_bad_input():
    with pytest.raises(ValidationError):
        Opportunity.create("", "club", "2026-09-10")
    with pytest.raises(ValidationError):
        Opportunity.create("Chess", "sports", "2026-09-10")
    with pytest.raises(ValidationError):
        Opportunity.create("Chess", "club", "09/10/2026")
    with pytest.raises(ValidationError):
        Opportunity.create("Chess", "club", "2026-02-30")
    with pytest.raises(ValidationError):
        Opportunity.create("Chess", "club", "2026-09-10", "x" * 501)


def test_validation_normalizes():
    item = Opportunity.create("  Robotics  ", " Club ", "2026-09-10", "  apply  ")
    assert item.name == "Robotics"
    assert item.category == "club"
    assert item.notes == "apply"


def test_flags():
    assert flag(make("a", offset=-1), today=TODAY) == "OVERDUE"
    assert flag(make("b", offset=0), today=TODAY) == "DUE SOON"
    assert flag(make("c", offset=7), today=TODAY) == "DUE SOON"
    assert flag(make("d", offset=30), today=TODAY) == "OK"


def test_filtering_by_category_and_window():
    items = [
        make("Robotics", "club", 2),
        make("Gates", "scholarship", 20),
        make("NASA", "internship", -2),
    ]
    assert [i.name for i in filter_opportunities(items, category="club")] == ["Robotics"]
    assert [i.name for i in filter_opportunities(items, upcoming_within=7, today=TODAY)] == [
        "Robotics"
    ]
    assert [
        i.name for i in filter_opportunities(items, include_overdue=False, today=TODAY)
    ] == ["Robotics", "Gates"]


def test_storage_roundtrip_and_duplicates(tmp_path):
    store = Storage(tmp_path / "data.json")
    assert store.load() == []
    store.add(make("Robotics"))
    assert [i.name for i in store.load()] == ["Robotics"]
    with pytest.raises(ValidationError):
        store.add(make("robotics"))
    assert store.remove("Robotics") is True
    assert store.remove("Robotics") is False


def test_storage_rejects_corrupt_file(tmp_path):
    path = tmp_path / "bad.json"
    path.write_text("{not json", encoding="utf-8")
    with pytest.raises(ValidationError):
        Storage(path).load()


def test_cli_add_and_list(tmp_path, capsys):
    data = str(tmp_path / "cli.json")
    assert main(["--file", data, "add", "Gates", "scholarship", "2030-01-01"]) == 0
    assert main(["--file", data, "list"]) == 0
    out = capsys.readouterr().out
    assert "Gates" in out
    assert main(["--file", data, "remove", "Nope"]) == 1
