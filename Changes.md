# FridgePolice – Engineering Decisions

## What this app does
FridgePolice tracks shared food items in a roommate fridge.

Users can:
- add food
- request portions
- approve usage
- consume portions
- correct missing inventory

---

## Scenario 1 – Concurrency Collision
Problem:
Two roommates may request the final portion simultaneously.

Fix:
A locking mechanism (`locked=true`) is applied when a request starts.

Only one request can reserve inventory.

This prevents double allocation.

---

## Scenario 2 – Stale Approval
Problem:
Approved food may never get consumed.

Fix:
Approved requests expire automatically after 15 seconds (mock timer).

Expired approvals become invalid.

This prevents stale state.

---

## Scenario 3 – Identical Item Bug
Problem:
Two identical ketchup bottles create ambiguity.

Fix:
Every food item gets a unique UUID.

Even identical names are tracked separately.

---

## Scenario 4 – Reality Desync
Problem:
Food may disappear physically without app update.

Fix:
Manual inventory correction via **Mark Missing**.

This keeps digital inventory aligned with physical reality.

---

## Assumptions
- mock local state
- browser localStorage persistence
- no authentication
- no database