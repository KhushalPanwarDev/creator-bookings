# Creators.app — creator bookings

React, Vite, Inter and Lucide. Use Node 22.12+ and npm.

```sh
npm ci
npm run dev
```

Build with `npm run build` and serve the generated dist directory with `npm run preview`.

## Review walkthrough

1. Enter aanya@example.com and demo1234, or use the simulated Google or Apple option. Enter wrong123 to see a password error.
2. Select Set up bookings. Edit weekly slots, copy a day, add time off or change the rules. Save changes to view the dashboard.
3. Accept a request, review upcoming calls, or decline a request. Refresh to confirm local persistence.
4. Open the account at the bottom of the sidebar to reset example bookings or log out.
5. Try a new email with a dummy password containing a letter, a number and a symbol (at least eight characters). Alternatively use a ten-digit demo mobile number with code 123456. Use dummy data only.
6. Complete the profile with a unique username. Choose an optional JPEG or PNG up to 5 MB, drag and zoom the crop, then save. Preview the site, change the color and font, and continue to Bookings.
7. Use the account menu to select an upcoming, live or later call. Visit Home for the corresponding call notification. Select October 20–22, 2026 in the availability calendar to demonstrate a conflict warning.

## Scope

Frontend demonstration only. Account profiles, optional small photos and schedules stay in localStorage. The active account uses sessionStorage. Passwords are neither saved nor verified. Social sign-in, verification, recovery, calls, AI and metrics are simulated. Booking links preview local data in the same browser. Unrelated navigation is illustrative. Dates and response windows are fixed examples from the mockup.

