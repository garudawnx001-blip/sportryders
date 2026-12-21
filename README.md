# SPORTRYDERS

Front end for the SPORTRYDERS event registration, ticketing and store platform. A Growthryders platform.

**Status:** preview. Prices, products, codes and dashboard numbers are samples. No payment is taken, and bookings stay in the visitor's own browser.

## Build
`python3 build.py` writes the site to `docs/`, all in one folder with clean addresses such as `/events`. No other tools are needed. GitHub Pages serves `docs/` from `main`.

- `data.json`: events, categories, prices, ticket stock, codes, products
- `home.py`, `pages.py`: page content
- `build.py`: page shell, header, footer, icons
- `src/`: styles, scripts, photos, fonts

## Connecting the backend
All server work goes through the `api` object in `src/js/app.js`. Replace each function body with a `fetch()` call and keep the return shape.

| Function | Server job |
| --- | --- |
| `event`, `phase` | Event, categories, live prices and stock |
| `checkCode` | Validate company, promo and complimentary codes |
| `quote` | Final amount and tax. The server must calculate it again |
| `createOrder` | Create the gateway order with a unique ID |
| `verify` | Confirm by signature and webhook. Never trust the browser |
| `saveBookings`, `findBooking`, `updateBooking` | Registrations. Lookup needs an OTP |
| `addTicket`, `tickets` | Support requests |

Also needed: organiser sign-in for `/dashboard/`, OTP by SMS, email and WhatsApp messages, refunds, GST invoices, daily settlement.

## Before launch
Set real prices, dates and products in `data.json`, publish the final policies, remove the preview note and `noindex`, and get approval for sponsor names.

## Photos
Event photos are from Growthryders' own races. The swimmer, cyclist, runner, pack and product base photos are from Pexels (free for commercial use), edited for this site.
