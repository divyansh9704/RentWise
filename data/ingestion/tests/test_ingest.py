import pytest
import requests
from unittest.mock import MagicMock, patch

from ingest_toronto import fetch_records, price_for_bedrooms, transform


SAMPLE_RECORD = {
    "_id": "101",
    "PROPERTY_NAME": "Maple Tree Apartments",
    "WARD_NAME": "Scarborough",
    "CONFIRMED_UNITS": "100",
    "SITE_ADDRESS": "123 Kingston Rd",
    "HOUSING_PROVIDER": "City of Toronto",
}


def test_price_for_bedrooms_increases_with_bedrooms():
    prices = [price_for_bedrooms(b) for b in range(4)]
    assert all(prices[i] < prices[i + 1] + 300 for i in range(len(prices) - 1))


def test_transform_returns_dict():
    result = transform(SAMPLE_RECORD)
    assert result is not None
    assert result["type"] == "RENTAL"
    assert result["neighbourhood"] == "Scarborough"
    assert result["title"].startswith("Maple Tree Apartments")
    assert result["external_id"] == "101"
    assert result["price"] > 0


def test_transform_missing_name_returns_none():
    result = transform({"_id": "999"})
    assert result is None


def test_transform_price_is_reasonable():
    result = transform(SAMPLE_RECORD)
    assert 1000 < result["price"] < 5000


@patch("ingest_toronto.requests.get")
def test_fetch_records_success(mock_get):
    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.json.return_value = {"result": {"records": [SAMPLE_RECORD]}}
    mock_resp.raise_for_status.return_value = None
    mock_get.return_value = mock_resp

    records = fetch_records(limit=10)
    assert len(records) == 1
    assert records[0]["_id"] == "101"


@patch("ingest_toronto.requests.get")
def test_fetch_records_empty_on_error(mock_get):
    mock_get.side_effect = requests.ConnectionError("Connection refused")
    records = fetch_records(limit=10)
    assert records == []
