# EVPluginJaipur – Redesigning the Public EV Charging Experience

> *"Find a reliable charger. Reach it confidently. Plug in effortlessly. Pay transparently."*

An academic Product Management & UI/UX prototype built around **Dieter Rams' Ten Principles** for Jaipur's public EV charging ecosystem.

## Tech Stack
- **React 18** + **TypeScript (strict)** + **Vite**
- **Tailwind CSS** (design tokens in `tailwind.config.ts` and `src/index.css`)
- **lucide-react** icons (`1.5px` stroke)
- **React Context + `useReducer`** state management (zero external state libraries)
- **Mock async service layer** (`src/services/`) and pure rule-based intelligence (`src/logic/`)

## Run Locally

```bash
npm install
npm run dev
```

Open the local Vite URL (typically `http://localhost:5173`) in your browser.

### Google Maps Setup (Optional)

1. Copy `.env.example` to `.env.local` and set `VITE_GOOGLE_MAPS_API_KEY` to a **browser-restricted** (HTTP referrer-restricted) Google Maps JavaScript API key.
2. Never commit `.env` or `.env.local` (both are ignored in `.gitignore`).
3. If `VITE_GOOGLE_MAPS_API_KEY` is omitted, invalid, or offline, the app gracefully renders the stylized Jaipur schematic fallback map.

### Verification Commands

```bash
npm test          # Run unit tests for pure logic (predictAvailability, adjustedChargeTime, recommendStation, estimateCost)
npm run build     # Type-check and create production bundle
```

## Two-Minute Faculty Demo Script (8 Taps)

1. **Discover (Home):** Start on the Home screen (Tata Nexon EV at 38% battery). Point out the `Live` / `Reported` / `Estimate` badges, the schematic Jaipur map, and the **Best for you now** recommendation (`EVPlugin C-Scheme Hub`).
   - Tap **"View station"** *(Tap 1)*.
2. **Station Details:** Show the 30-day reliability meter (`94%`), the rule-based arrival prediction (`How is this estimated?`), the 42°C Jaipur heat notice, and verified vs. unverified amenities.
   - Tap **Charger B2** *(Tap 2)* → Tap **"Select Charger B2"** *(Tap 3)*.
3. **Connect & Pay:** Highlight the transparent cost breakdown (₹18.00/kWh, idle fee policy, max-spend cap of ₹500, zero wallet lock-in, nothing preselected).
   - Tap **"Scan QR to start"** *(Tap 4)* → Select **"Pay with UPI"** *(Tap 5)* → Tap **"Authorise up to ₹500 and start"** *(Tap 6)*.
4. **Live Charging & Receipt:** Watch the 240px progress ring, live kW taper above 60%, cost tracking, and 42°C heat impact. Switch Demo Speed to `20×` if you want it to finish in ~8 seconds (or use `Stop charging` to demonstrate the confirmation modal).
   - Tap **"View receipt"** *(Tap 7)* → Inspect the printable receipt with `Estimated vs. petrol equivalent` CO₂ avoided → Tap **"Back to Discover"** *(Tap 8)*.
5. **Presenter Panel (Desktop):** Use the side panel to toggle **Before vs. After**, inspect **Dieter Rams' 10 Principles** per screen, switch to **Hindi (हिं)** or the **Fleet cab (राजेश कुमार)** profile, and trigger all **10 Edge Cases** from the **Demo Scenarios** list.
