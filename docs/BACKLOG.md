# Backlog

- Add user-initiated account deletion and a retention policy for deleted items and removed tags. This requires an authenticated account-deletion design and clear handling of the user’s data.
- Add an opt-in import for old browser-local entries. First identify user-authored items separately from the original demo fixtures.
- Move pagination to per-view database cursors for very large libraries. The current app reads the library through database pages and displays items in batches.
- Consider a persistent undo history for collection deletion. Today collection deletion keeps the items and clears their collection.
