# BrickSpace – MagicBricks-Style Real Estate Clone

A simple buyer–seller real-estate marketplace clone (inspired by MagicBricks) built with vanilla HTML/CSS/JS and fully hostable on GitHub Pages.

## Features

### Common
- Responsive layout
- Home page with quick search
- Browse page with filters:
  - Search text
  - City
  - Type (Rent/Sale)
  - Min / Max price
- Listings stored in `localStorage`

### Buyer/Tenant
- Login as **Buyer**
- Browse properties with filters
- View property details and contact seller via email (mailto link)

### Seller/Owner
- Login as **Seller**
- Create new listings (title, city, price, BHK, area, type, description)
- View own listings in dashboard
- Delete listings
- Data persists in the browser via `localStorage`

> ⚠️ This is a frontend-only demo; no real authentication or backend.

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- `localStorage` for persistence
- Hosted via GitHub Pages

## How to Run Locally

1. Clone the repo:

   ```bash
   git clone https://github.com/<your-username>/magicbricks-clone.git
   cd magicbricks-clone