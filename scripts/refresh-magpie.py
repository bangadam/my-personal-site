"""Refresh the portfolio's 30-day Magpie totals from local usage records."""

import csv
import io
import json
import os
import re
import subprocess
from datetime import datetime, timedelta
from pathlib import Path
from tempfile import NamedTemporaryFile
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


DESTINATION = Path(__file__).resolve().parents[1] / 'src/data/magpie-usage.json'
TOKEN_COLUMNS = {
    'input_tokens': 'input',
    'output_tokens': 'output',
    'cache_read_tokens': 'cached',
    'cache_write_tokens': 'cached',
}
REQUIRED = {'time', 'source', 'rejected', *TOKEN_COLUMNS}
MAX_SAFE_INTEGER = 2**53 - 1  # JavaScript must represent the totals exactly.


def aggregate(stream, now):
    rows = csv.DictReader(stream, strict=True)
    fields = rows.fieldnames or []
    if not fields:
        raise SystemExit('Magpie returned no data.')
    if not REQUIRED.issubset(fields) or len(fields) != len(set(fields)) or '' in fields:
        raise SystemExit('Missing or invalid Magpie CSV columns.')

    days = {}
    for offset in range(29, -1, -1):
        date = (now.date() - timedelta(days=offset)).isoformat()
        days[date] = {'date': date, 'input': 0, 'output': 0, 'cached': 0}

    total = 0
    has_usage = False
    for row in rows:
        if None in row or None in row.values() or row['rejected'] not in ('true', 'false'):
            raise SystemExit('Malformed Magpie usage row.')
        # Match the Usage chart. Keep log and blank sources, including handed_on amounts.
        if row['rejected'] == 'true' or row['source'] in {'probe', 'mcp', 'search'}:
            continue

        stamp = row['time']
        pattern = '%Y-%m-%dT%H:%M:%S.%f%z' if '.' in stamp else '%Y-%m-%dT%H:%M:%S%z'
        moment = datetime.strptime(stamp, pattern)
        date = moment.astimezone(now.tzinfo).date().isoformat()
        if date not in days:
            continue

        for column, key in TOKEN_COLUMNS.items():
            value = row[column]
            if not re.fullmatch(r'[0-9]{1,16}', value):
                raise SystemExit('Missing, invalid or unsafe Magpie token count.')
            count = int(value)
            total += count
            if total > MAX_SAFE_INTEGER:
                raise SystemExit('Magpie token total exceeds the safe integer range.')
            days[date][key] += count
        has_usage = True

    if not has_usage:
        raise SystemExit('No eligible Magpie usage in the last 30 days.')
    return {'asOf': now.isoformat(timespec='seconds'), 'days': list(days.values())}


def refresh():
    zone = ZoneInfo('Asia/Jakarta')
    with subprocess.Popen(
        ['magpie', 'usage', '--csv', '30d'], env={**os.environ, 'TZ': zone.key},
        stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
    ) as process:
        try:
            with io.TextIOWrapper(process.stdout, encoding='utf-8', newline='') as stream:
                snapshot = aggregate(stream, datetime.now(zone))
        finally:
            if process.wait() != 0:
                raise SystemExit('Magpie usage command failed.') from None

    file = NamedTemporaryFile('w', dir=DESTINATION.parent, encoding='utf-8', delete=False)
    temporary = Path(file.name)
    try:
        with file:
            json.dump(snapshot, file, indent=2)
            file.write('\n')
        temporary.replace(DESTINATION)
    finally:
        temporary.unlink(missing_ok=True)


if __name__ == '__main__':
    try:
        refresh()
    except ZoneInfoNotFoundError:
        raise SystemExit('Asia/Jakarta time zone data is unavailable.') from None
    except (csv.Error, ValueError, OverflowError):
        raise SystemExit('Malformed Magpie usage data.') from None
    except OSError:
        raise SystemExit('Cannot run Magpie or save the usage snapshot.') from None
