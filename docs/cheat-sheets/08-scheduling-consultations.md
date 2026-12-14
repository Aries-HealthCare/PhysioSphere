# Quick Reference 08 — Scheduling & Completing Consultations
**Paths:** Student `/student/appointments/` · Admin `/admin/mentorship/?tab=appointments`
1. **Connect Calendar Once (Staff):** Mentor opens `Availability & Google Meet` -> clicks **Connect Google Calendar** (`calendar.events` scope).
2. **Verify Credit & Book Slot:** Student holds valid consultation credit -> picks slot -> server blocks conflicts (`409`) -> generates real Google Meet link & sends Email/WhatsApp confirmations.
3. **Reschedule / Cancel / Complete:** Cancel/reschedule retains student credit cleanly. Marking **Completed** or **No-Show** consumes `1` credit per `on_completion_or_no_show` policy.
