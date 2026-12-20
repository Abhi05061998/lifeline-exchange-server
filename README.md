# LifeLine Exchange

> **Donate. Reserve. Save Lives.**  
> A full-stack blood donation, live inventory discovery, and reservation platform built to bridge urgent blood availability gaps between donors, requesters/reservers, and blood banks.

---

## Purpose & Problem Statement

In emergency and planned medical scenarios, finding verified blood availability quickly—and coordinating eligible donors without wasting time on outdated spreadsheets or unverified calls—remains a major bottleneck. **LifeLine Exchange** provides a centralized, role-aware workflow where:

- **Requesters / Reservers** can browse blood banks with live stock details and map locations, and raise time-bound reservation requests.
- **Donors** can view matching blood reservation requests with **hospital location**, **required units**, and **contact number**, while staying safely protected by a **90-day donation cooldown lock**.
- **Blood Bank Officials** can manage real-time inventory, campaigns, and incoming reservations.
- **Automated Background Scheduling (`node-cron`)** enforces a **24-hour deadline** on reservation requests and automatically marks expired requests as `DEADLINE_EXPIRED` (or expired).

---

## Environment Variables

Backend (lifeline-exchange-server/.env)

PORT=8000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
TZ=Asia/Kolkata
CLOUDINARY_CLOUD_NAME=cloudinary_cloud_name
CLOUDINARY_API_KEY=cloudinary_api_key
CLOUDINARY_API_SECRET=cloudinary_api_secret
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=https://lifeline-exchange.vercel.app
NODE_ENV = production

Frontend (lifeline-exchange-ui/.env)

VITE_API_URL=https://lifeline-exchange-server.onrender.com/api

```

---

## Key Features

### Donor Dashboard & Eligibility Safeguards
* **Matching Reservation Feed:** Displays matching blood reservation requests with **hospital location**, **required units**, and **contact number** so eligible donors can respond directly.
* **90-Day Donation Lock:** Prevents donors from donating again within **90 days** of their last donation, enforcing safe recovery intervals on both UI and backend validation.

### Reserver / Requester Experience
* **Blood Bank Directory & Live Stock:** View participating blood banks with live unit availability and full facility details.
* **Map Location Integration:** Inspect blood bank and hospital locations on interactive maps for faster routing.
* **24-Hour Reservation Deadline & Cron Automation:** Reservation requests carry a **24-hour deadline**. A `node-cron` job periodically checks active requests and automatically marks expired ones as deadline expired.

### Role-Based Access, AI & Architecture
* **Role-Based Dashboards:** Separate views and permissions for donors, reservers/requesters, and blood bank officials.
* **AI Donor Assistant:** Integrated Google Gemini API assistant to help users look up matching blood groups and nearby blood banks.
* **State & Caching:** TanStack Query for client-side caching, request deduplication, and background revalidation.
* **Auth & Cross-Domain Security:** RESTful APIs with HTTP-only JWT cookie authentication and explicit CORS configuration for split Vercel (`lifeline-exchange-ui`) and Render (`lifeline-exchange-server`) deployments.

---
## Test Accounts (For Reviewers & Engineers)

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Admin / Official** | `1327257956` | `1234567890` | Full access to manage inventory, reservations, and staff permissions |
| **Doctor / Volunteer** | `1365643107` | `1234567890` | Limited role view — unauthorized permissions are hidden or disabled |
| **Donor** | `9749186350` | `1234567890` | Matching reservation requests feed & 90-day donation lock |

*Note: Also anyone can register as a donor and also test the website. Keep these as dedicated test accounts without real personal data, phone numbers, or reused passwords.*

---
## Tech Stack

* **Frontend (`lifeline-exchange-ui`):** React.js, JavaScript (ES6+), Vite, Tailwind CSS, TanStack Query, Axios
* **Backend (`lifeline-exchange-server`):** Node.js, Express.js, MongoDB, Mongoose, JWT (HTTP-only cookies), `node-cron`
* **AI Integration:** Google Gemini API
* **Deployment:** Vercel (frontend), Render (backend)

---


## Notes for Reviewers & Recruiters

* **Live App:** `https://lifeline-exchange.vercel.app/`
* **Cross-Domain Cookies:** Ensure `credentials: "include"` (or equivalent cookie transport) and matching `SameSite` / CORS origin settings are configured when testing authentication locally or in production.
```
