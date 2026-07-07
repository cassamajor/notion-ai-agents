# Schedule — Lead Research Agent

## Daily sweep

- Schedule option: frequency **every day**, time **7:00 AM**, timezone **America/New_York**.
- What a scheduled run does: exactly the core workflow from the Instructions — query the Leads data source for Status = New, and for each hit create the research brief and flip Status to Brief Ready. If the query returns zero rows, the run ends as a no-op, which counts as done.
- Why this cadence fits: triggers cover leads the moment they arrive, but a 7:00 AM sweep guarantees that anything the triggers missed (bulk imports overnight, rows skipped after command failures) has a finished brief before the SDR's first call of the day.
