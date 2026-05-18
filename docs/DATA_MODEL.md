# Data Model

## TrackerState (server: `tracker.json`)

```typescript
interface TrackerState {
  users: {
    you: { name: string }
    friend: { name: string }
  }
  sessions: StudySession[]
  dailyUpdates: DailyUpdate[]
}
```

## StudySession

| Field | Type | Description |
|-------|------|-------------|
| `id` | string (UUID) | Unique session id |
| `userId` | `"you"` \| `"friend"` | Who studied |
| `topicId` | string | References `topics.ts` |
| `hours` | number | Duration (0.25–16) |
| `date` | ISO string | Study date |
| `notes` | string? | Free text |
| `createdAt` | ISO string | For merge/sync |
| `dilr` | object? | Only for DILR topics |

### DilrMetrics (optional on session)

| Field | Type | Description |
|-------|------|-------------|
| `setsCompleted` | number? | Number of sets/puzzles |
| `confidence` | 1–5? | Self-rated confidence |
| `accuracyPct` | number? | 0–100 |

## DailyUpdate

| Field | Type | Description |
|-------|------|-------------|
| `id` | string (UUID) | Unique id |
| `userId` | `"you"` \| `"friend"` | Author |
| `date` | ISO string | Day of update |
| `section` | `varc` \| `dilr` \| `qa` | Focus section |
| `note` | string | What you did today |
| `goalsMet` | boolean? | Hit daily goals |
| `resourceUrls` | string[]? | Optional links used |
| `createdAt` | ISO string | For merge/sync |

## Topics (`src/data/topics.ts`)

- **VARC:** 6 topics (RC, para jumbles, Aeon-style reading, etc.)
- **DILR:** 6 topics (DI tables, caselets, arrangements, seating, games, networks)
- **QA:** 6 topics (arithmetic, algebra, geometry, etc.)

## Browser-only storage

| Key | Content |
|-----|---------|
| `cat-prep-tracker` | Full `TrackerState` cache |
| `cat-prep-my-user-id` | `"you"` or `"friend"` — this device’s identity |

## Resource cache (`resources-cache.json`)

```json
{
  "fetchedAt": 1710000000000,
  "bySection": {
    "varc": [{ "title": "...", "url": "...", "source": "Aeon Magazine" }],
    "dilr": [],
    "qa": []
  }
}
```
