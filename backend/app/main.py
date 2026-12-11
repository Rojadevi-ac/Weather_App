import os
from collections import defaultdict
from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta
from typing import Any
from zoneinfo import ZoneInfo

import httpx
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from .database import ensure_schema, get_db
from .models import CityLookup


CITIES = [
    {"id": "in-mumbai", "name": "Mumbai", "state": "Maharashtra", "country": "India", "country_code": "IN", "timezone": "Asia/Kolkata", "timezone_code": "IMT", "latitude": 19.0760, "longitude": 72.8777},
    {"id": "in-new-delhi", "name": "New Delhi", "state": "Delhi (NCT)", "country": "India", "country_code": "IN", "timezone": "Asia/Kolkata", "timezone_code": "IMT", "latitude": 28.6139, "longitude": 77.2090},
    {"id": "in-bengaluru", "name": "Bengaluru", "state": "Karnataka", "country": "India", "country_code": "IN", "timezone": "Asia/Kolkata", "timezone_code": "IMT", "latitude": 12.9716, "longitude": 77.5946},
    {"id": "in-chennai", "name": "Chennai", "state": "Tamil Nadu", "country": "India", "country_code": "IN", "timezone": "Asia/Kolkata", "timezone_code": "IMT", "latitude": 13.0827, "longitude": 80.2707},
    {"id": "in-kolkata", "name": "Kolkata", "state": "West Bengal", "country": "India", "country_code": "IN", "timezone": "Asia/Kolkata", "timezone_code": "IMT", "latitude": 22.5726, "longitude": 88.3639},
    {"id": "in-hyderabad", "name": "Hyderabad", "state": "Telangana", "country": "India", "country_code": "IN", "timezone": "Asia/Kolkata", "timezone_code": "IMT", "latitude": 17.3850, "longitude": 78.4867},
    {"id": "london", "name": "London", "state": "England", "country": "United Kingdom", "country_code": "GB", "timezone": "Europe/London", "timezone_code": "GMT", "latitude": 51.5072, "longitude": -0.1276},
    {"id": "new-york", "name": "New York", "state": "New York", "country": "United States", "country_code": "US", "timezone": "America/New_York", "timezone_code": "EST", "latitude": 40.7128, "longitude": -74.0060},
    {"id": "tokyo", "name": "Tokyo", "state": "Tokyo Prefecture", "country": "Japan", "country_code": "JP", "timezone": "Asia/Tokyo", "timezone_code": "JST", "latitude": 35.6762, "longitude": 139.6503},
    {"id": "mumbai", "name": "Mumbai", "state": "Maharashtra", "country": "India", "country_code": "IN", "timezone": "Asia/Kolkata", "timezone_code": "IMT", "latitude": 19.0760, "longitude": 72.8777},
    {"id": "sydney", "name": "Sydney", "state": "New South Wales", "country": "Australia", "country_code": "AU", "timezone": "Australia/Sydney", "timezone_code": "AEST", "latitude": -33.8688, "longitude": 151.2093},
    {"id": "reykjavik", "name": "Reykjavik", "state": "Capital Region", "country": "Iceland", "country_code": "IS", "timezone": "Atlantic/Reykjavik", "timezone_code": "GMT", "latitude": 64.1466, "longitude": -21.9426},
    {"id": "cape-town", "name": "Cape Town", "state": "Western Cape", "country": "South Africa", "country_code": "ZA", "timezone": "Africa/Johannesburg", "timezone_code": "SAST", "latitude": -33.9249, "longitude": 18.4241},
    {"id": "sao-paulo", "name": "São Paulo", "state": "São Paulo", "country": "Brazil", "country_code": "BR", "timezone": "America/Sao_Paulo", "timezone_code": "BRT", "latitude": -23.5505, "longitude": -46.6333},
    {"id": "singapore", "name": "Singapore", "state": "Central Singapore", "country": "Singapore", "country_code": "SG", "timezone": "Asia/Singapore", "timezone_code": "SGT", "latitude": 1.3521, "longitude": 103.8198},
    {"id": "vancouver", "name": "Vancouver", "state": "British Columbia", "country": "Canada", "country_code": "CA", "timezone": "America/Vancouver", "timezone_code": "PST", "latitude": 49.2827, "longitude": -123.1207},
    {"id": "paris", "name": "Paris", "state": "Île-de-France", "country": "France", "country_code": "FR", "timezone": "Europe/Paris", "timezone_code": "CET", "latitude": 48.8566, "longitude": 2.3522},
    {"id": "dubai", "name": "Dubai", "state": "Dubai", "country": "United Arab Emirates", "country_code": "AE", "timezone": "Asia/Dubai", "timezone_code": "GST", "latitude": 25.2048, "longitude": 55.2708},
]
CITY_DIRECTORY = {city["id"]: city for city in CITIES}

FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive"


@asynccontextmanager
async def lifespan(_: FastAPI):
    try:
        ensure_schema()
    except Exception:
        # Defer schema creation to get_db() if database is unreachable at cold start.
        pass
    yield


def _allowed_origins() -> list[str]:
    configured = [
        origin.strip()
        for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
        if origin.strip()
    ]
    defaults = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://weather-app-opal-beta-83.vercel.app",
        "https://weather-app-rojadevis-projects.vercel.app",
    ]
    for origin in defaults:
        if origin not in configured:
            configured.append(origin)
    return configured


app = FastAPI(title="Isobar Weather API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins(),
    allow_origin_regex=r"https://weather-[a-z0-9-]+-rojadevis-projects\.vercel\.app",
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)


def find_city(city_id: str) -> dict[str, Any]:
    city = CITY_DIRECTORY.get(city_id)
    if city is None:
        raise HTTPException(status_code=404, detail="City not found.")
    return city


def record_lookup(db: Session, city: dict[str, Any]) -> None:
    db.add(
        CityLookup(
            city_id=city["id"],
            city_name=city["name"],
            country=city["country"],
            latitude=city["latitude"],
            longitude=city["longitude"],
        )
    )
    db.commit()


async def fetch_open_meteo(url: str, params: dict[str, Any]) -> dict[str, Any]:
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            return response.json()
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Weather provider returned HTTP {exc.response.status_code}.",
        ) from exc
    except httpx.RequestError as exc:
        raise HTTPException(status_code=502, detail="Weather provider is unavailable.") from exc


def forecast_params(city: dict[str, Any]) -> dict[str, Any]:
    return {
        "latitude": city["latitude"],
        "longitude": city["longitude"],
        "timezone": city["timezone"],
        "forecast_days": 7,
        "past_days": 1,
        "current": ",".join(
            [
                "temperature_2m", "relative_humidity_2m", "apparent_temperature",
                "precipitation", "rain", "showers", "snowfall", "weather_code",
                "cloud_cover", "pressure_msl", "wind_speed_10m",
                "wind_direction_10m", "dew_point_2m", "is_day",
            ]
        ),
        "hourly": ",".join(
            [
                "temperature_2m", "apparent_temperature", "precipitation_probability",
                "precipitation", "relative_humidity_2m", "wind_speed_10m", "weather_code",
            ]
        ),
        "daily": ",".join(
            [
                "weather_code", "temperature_2m_max", "temperature_2m_min",
                "precipitation_sum", "precipitation_probability_max", "sunrise",
                "sunset", "wind_speed_10m_max",
            ]
        ),
    }


@app.get("/")
def root() -> dict[str, str]:
    return {"service": "Isobar Weather API", "status": "ok"}


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/cities")
def cities() -> list[dict[str, Any]]:
    return CITIES


@app.get("/api/cities/search")
async def search_cities(q: str = Query(..., min_length=2, max_length=100)) -> list[dict[str, Any]]:
    """Search the global Open-Meteo geocoding directory and register forecast-ready places."""
    try:
        async with httpx.AsyncClient(timeout=12) as client:
            response = await client.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                params={"name": q, "count": 15, "language": "en", "format": "json"},
            )
            response.raise_for_status()
            results = response.json().get("results", [])
    except (httpx.HTTPStatusError, httpx.RequestError) as exc:
        raise HTTPException(status_code=502, detail="The global city directory is unavailable.") from exc

    matches = []
    for item in results:
        timezone = item.get("timezone")
        if not timezone:
            continue
        city_id = f"place-{item['id']}"
        city = {
            "id": city_id,
            "name": item["name"],
            "state": item.get("admin1", ""),
            "country": item.get("country", ""),
            "country_code": item.get("country_code", "XX"),
            "timezone": timezone,
            "latitude": item["latitude"],
            "longitude": item["longitude"],
        }
        CITY_DIRECTORY[city_id] = city
        matches.append(city)
    return matches


@app.get("/api/weather/{city_id}")
async def weather(city_id: str, db: Session = Depends(get_db)) -> dict[str, Any]:
    city = find_city(city_id)
    data = await fetch_open_meteo(FORECAST_URL, forecast_params(city))
    record_lookup(db, city)

    current = data["current"]
    daily = data["daily"]
    return {
        "city": city,
        "current": {
            "time": current["time"],
            "temperature": current["temperature_2m"],
            "apparent_temperature": current["apparent_temperature"],
            "relative_humidity": current["relative_humidity_2m"],
            "dew_point": current["dew_point_2m"],
            "precipitation": current["precipitation"],
            "rain": current["rain"],
            "showers": current["showers"],
            "snowfall": current["snowfall"],
            "wind_speed": current["wind_speed_10m"],
            "wind_direction": current["wind_direction_10m"],
            "pressure": current["pressure_msl"],
            "cloud_cover": current["cloud_cover"],
            "weather_code": current["weather_code"],
            "is_day": current["is_day"],
        },
        "hourly": {
            "time": data["hourly"]["time"],
            "temperature": data["hourly"]["temperature_2m"],
            "apparent_temperature": data["hourly"]["apparent_temperature"],
            "precipitation_probability": data["hourly"]["precipitation_probability"],
            "precipitation": data["hourly"]["precipitation"],
            "relative_humidity": data["hourly"]["relative_humidity_2m"],
            "wind_speed": data["hourly"]["wind_speed_10m"],
            "weather_code": data["hourly"]["weather_code"],
        },
        "daily": {
            "time": daily["time"],
            "weather_code": daily["weather_code"],
            "temperature_max": daily["temperature_2m_max"],
            "temperature_min": daily["temperature_2m_min"],
            "precipitation_sum": daily["precipitation_sum"],
            "precipitation_probability_max": daily["precipitation_probability_max"],
            "sunrise": daily["sunrise"],
            "sunset": daily["sunset"],
            "wind_speed_max": daily["wind_speed_10m_max"],
        },
        "fetched_at": datetime.utcnow().isoformat(),
    }


def hour_label(value: str) -> str:
    return value[11:16] if len(value) > 15 else value


@app.get("/api/reports/{city_id}")
async def report(
    city_id: str,
    period: str = Query("weekly", pattern="^(hourly|daily|weekly|annual)$"),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    city = find_city(city_id)
    record_lookup(db, city)

    if period == "annual":
        today = datetime.now(ZoneInfo(city["timezone"])).date()
        end_date = today.replace(day=1) - timedelta(days=1)
        month_index = end_date.year * 12 + end_date.month - 1 - 11
        start_year, start_month = divmod(month_index, 12)
        start_date = date(start_year, start_month + 1, 1)
        data = await fetch_open_meteo(
            ARCHIVE_URL,
            {
                "latitude": city["latitude"],
                "longitude": city["longitude"],
                "timezone": city["timezone"],
                "start_date": start_date.isoformat(),
                "end_date": end_date.isoformat(),
                "daily": "temperature_2m_mean,precipitation_sum",
            },
        )
        monthly: dict[str, dict[str, float]] = defaultdict(
            lambda: {"temperature": 0.0, "precipitation": 0.0, "count": 0.0}
        )
        for day, temperature, precipitation in zip(
            data["daily"]["time"],
            data["daily"]["temperature_2m_mean"],
            data["daily"]["precipitation_sum"],
        ):
            month = day[:7]
            if temperature is None:
                continue
            monthly[month]["temperature"] += temperature
            monthly[month]["precipitation"] += precipitation or 0
            monthly[month]["count"] += 1
        points = [
            {
                "label": datetime.strptime(month, "%Y-%m").strftime("%b"),
                "temperature": round(values["temperature"] / values["count"], 1),
                "precipitation": round(values["precipitation"], 1),
            }
            for month, values in sorted(monthly.items())
            if values["count"]
        ]
    else:
        data = await fetch_open_meteo(FORECAST_URL, forecast_params(city))
        hourly = data["hourly"]
        daily = data["daily"]
        if period in ("hourly", "daily"):
            today = datetime.now(ZoneInfo(city["timezone"])).date().isoformat()
            if period == "hourly":
                local_hour = datetime.now(ZoneInfo(city["timezone"])).replace(
                    minute=0, second=0, microsecond=0, tzinfo=None
                ).isoformat(timespec="minutes")
                selected = [
                    index for index, value in enumerate(hourly["time"])
                    if value >= local_hour
                ][:24]
            else:
                selected = [
                    index for index, value in enumerate(hourly["time"])
                    if value.startswith(today)
                ]
            points = [
                {
                    "label": hour_label(hourly["time"][index]),
                    "temperature": round(hourly["temperature_2m"][index], 1),
                    "precipitation": round(hourly["precipitation"][index] or 0, 1),
                    "humidity": hourly["relative_humidity_2m"][index],
                }
                for index in selected
            ]
        else:
            points = [
                {
                    "label": datetime.strptime(day, "%Y-%m-%d").strftime("%a"),
                    "temperature": round((high + low) / 2, 1),
                    "precipitation": round(rain or 0, 1),
                }
                for day, high, low, rain in zip(
                    daily["time"][:7],
                    daily["temperature_2m_max"][:7],
                    daily["temperature_2m_min"][:7],
                    daily["precipitation_sum"][:7],
                )
            ]

    if not points:
        raise HTTPException(status_code=502, detail="Weather provider returned no report data.")

    temperatures = [point["temperature"] for point in points]
    return {
        "city": city,
        "period": period,
        "points": points,
        "summary": {
            "high": max(temperatures),
            "low": min(temperatures),
            "precipitation_total": round(sum(point["precipitation"] for point in points), 1),
            "average_temperature": round(sum(temperatures) / len(temperatures), 1),
        },
    }


@app.get("/api/history")
def history(limit: int = Query(20, ge=1, le=100), db: Session = Depends(get_db)) -> list[dict[str, Any]]:
    entries = db.scalars(
        select(CityLookup).order_by(CityLookup.created_at.desc()).limit(limit)
    ).all()
    return [
        {
            "city_id": entry.city_id,
            "city_name": entry.city_name,
            "country": entry.country,
            "created_at": entry.created_at.isoformat(),
        }
        for entry in entries
    ]
