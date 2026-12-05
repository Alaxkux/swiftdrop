# Delivery Platform: Wireframes

One platform, three experiences. Each user type gets a layout built around what they need to do fastest.

| User | Main goal | Device | Feel |
|------|-----------|--------|------|
| Customer | Request and track a delivery | Mobile first | Simple, reassuring |
| Rider | Accept jobs and complete deliveries | Mobile only | Big buttons, minimal text |
| Admin | Monitor and control operations | Desktop first | Dense, data-rich |

---

## 1. Customer

### 1.1 Home / Request Delivery

```
┌────────────────────────────┐
│ ☰  Logo              🔔  👤 │
├────────────────────────────┤
│  Where are we delivering?  │
│                            │
│  📍 Pickup address         │
│  ┌──────────────────────┐  │
│  │                      │  │
│  └──────────────────────┘  │
│  🏁 Drop-off address       │
│  ┌──────────────────────┐  │
│  │                      │  │
│  └──────────────────────┘  │
│                            │
│  Package type              │
│  [ Small ] [ Medium ] [Big]│
│                            │
│  Estimated price: ₦ ----   │
│                            │
│  ┌──────────────────────┐  │
│  │   Request Delivery   │  │
│  └──────────────────────┘  │
├────────────────────────────┤
│ 🏠 Home  📦 Orders  👤 Me   │
└────────────────────────────┘
```

### 1.2 Finding a Rider (waiting state)

```
┌────────────────────────────┐
│ ←  Finding your rider      │
├────────────────────────────┤
│                            │
│        ( searching… )      │
│           ◌ ◌ ◌            │
│                            │
│  Pickup  → Drop-off        │
│  Est. price: ₦ ----        │
│                            │
│  No rider yet?             │
│  We'll keep trying for     │
│  a few more minutes.       │
│                            │
│  [ Cancel Request ]        │
└────────────────────────────┘
```

Edge states to design:
- Rider rejected, auto-reassigning
- No riders available, retry or schedule for later
- Request timed out

### 1.3 Live Tracking

```
┌────────────────────────────┐
│ ←  Order #1042             │
├────────────────────────────┤
│ ┌────────────────────────┐ │
│ │                        │ │
│ │          MAP           │ │
│ │     🏍️ ····· 📍        │ │
│ │                        │ │
│ └────────────────────────┘ │
│  Status: On the way        │
│  ETA: 12 mins              │
│                            │
│  👤 Rider: Name  ⭐ 4.8     │
│  [ 📞 Call ]  [ 💬 Chat ]   │
│                            │
│  ●─────●─────○─────○       │
│  Placed Picked Near  Done  │
└────────────────────────────┘
```

### 1.4 Order History

```
┌────────────────────────────┐
│ ←  My Orders               │
├────────────────────────────┤
│ [ Active ] [ Completed ]   │
│                            │
│ #1042  In transit    ₦ --- │
│ A → B                      │
│ ────────────────────────── │
│ #1039  Delivered     ₦ --- │
│ C → D                      │
│ ────────────────────────── │
│ #1035  Cancelled     ₦ --- │
└────────────────────────────┘
```

---

## 2. Rider

### 2.1 Home (online / offline)

```
┌────────────────────────────┐
│ ☰  Logo                 👤 │
├────────────────────────────┤
│                            │
│   You are OFFLINE          │
│                            │
│  ┌──────────────────────┐  │
│  │      GO ONLINE       │  │
│  └──────────────────────┘  │
│                            │
│  Today                     │
│  Deliveries: 0             │
│  Earnings:   ₦ 0           │
├────────────────────────────┤
│ 🏠 Home  💰 Earnings  👤 Me │
└────────────────────────────┘
```

### 2.2 Incoming Request

```
┌────────────────────────────┐
│   New delivery request!    │
│        ⏱ 00:15             │
├────────────────────────────┤
│  Pickup:   Address A       │
│  Drop-off: Address B       │
│  Distance: 4.2 km          │
│  Earnings: ₦ ----          │
│                            │
│  ┌──────────┐ ┌──────────┐ │
│  │  REJECT  │ │  ACCEPT  │ │
│  └──────────┘ └──────────┘ │
└────────────────────────────┘
```

If the timer runs out, it counts as a rejection and the system reassigns.

### 2.3 Active Delivery

```
┌────────────────────────────┐
│ ←  Order #1042             │
├────────────────────────────┤
│ ┌────────────────────────┐ │
│ │       MAP + ROUTE      │ │
│ └────────────────────────┘ │
│  Next: Pick up at Address A│
│  [ 📞 Call customer ]       │
│                            │
│  ┌──────────────────────┐  │
│  │   ARRIVED AT PICKUP  │  │
│  └──────────────────────┘  │
└────────────────────────────┘
```

Button label changes per step: Arrived at pickup → Picked up → Arrived at drop-off → Delivered.

### 2.4 Earnings

```
┌────────────────────────────┐
│ ←  Earnings                │
├────────────────────────────┤
│ [ Today ][ Week ][ Month ] │
│                            │
│  Total: ₦ ------           │
│  ▂ ▃ ▅ ▇ ▄ ▆ ▃             │
│                            │
│  #1042   ₦ ---             │
│  #1039   ₦ ---             │
│                            │
│  [ Request Payout ]        │
└────────────────────────────┘
```

---

## 3. Admin (desktop)

### 3.1 Overview Dashboard

```
┌───────────────────────────────────────────────────────────────┐
│ Logo      Search…                              🔔   Admin ▾   │
├────────────┬──────────────────────────────────────────────────┤
│            │  Overview                                        │
│ Dashboard  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ │
│ Orders     │  │ Active  │ │ Pending │ │ Riders  │ │ Revenue │ │
│ Riders     │  │ orders  │ │ unassgn │ │ online  │ │ today   │ │
│ Customers  │  │   --    │ │   --    │ │   --    │ │  ₦ --   │ │
│ Payments   │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ │
│ Reports    │                                                  │
│ Settings   │  ┌──────────────────────┐ ┌───────────────────┐  │
│            │  │                      │ │ Recent orders     │  │
│            │  │     LIVE MAP         │ │ #1042 In transit  │  │
│            │  │   (riders + orders)  │ │ #1041 Unassigned  │  │
│            │  │                      │ │ #1040 Delivered   │  │
│            │  └──────────────────────┘ └───────────────────┘  │
└────────────┴──────────────────────────────────────────────────┘
```

### 3.2 Orders

```
┌───────────────────────────────────────────────────────────────┐
│ Orders      [ Search ] [ Status ▾ ] [ Date ▾ ]   [ Export ]    │
├───────┬──────────┬───────────┬──────────┬────────┬────────────┤
│ ID    │ Customer │ Rider     │ Status   │ Amount │ Actions    │
├───────┼──────────┼───────────┼──────────┼────────┼────────────┤
│ #1042 │ Name     │ Name      │ In transit│ ₦ ---  │ View       │
│ #1041 │ Name     │ Unassigned│ Pending  │ ₦ ---  │ Assign     │
│ #1040 │ Name     │ Name      │ Delivered│ ₦ ---  │ View       │
└───────┴──────────┴───────────┴──────────┴────────┴────────────┘
```

Admin actions on an order: manually assign or reassign rider, cancel, refund, view timeline.

### 3.3 Riders

```
┌───────────────────────────────────────────────────────────────┐
│ Riders      [ Search ] [ Status ▾ ]          [ + Add Rider ]   │
├────────┬──────────┬─────────┬─────────┬───────────┬───────────┤
│ Name   │ Phone    │ Status  │ Rating  │ Deliveries│ Actions   │
├────────┼──────────┼─────────┼─────────┼───────────┼───────────┤
│ Name   │ 080…     │ Online  │ 4.8     │ 120       │ View      │
│ Name   │ 080…     │ Offline │ 4.5     │ 86        │ Suspend   │
└────────┴──────────┴─────────┴─────────┴───────────┴───────────┘
```

---

## 4. Screen Inventory

| Area | Screens |
|------|---------|
| Shared | Login, Sign up, Forgot password, Profile |
| Customer | Home, Finding rider, Live tracking, Order history, Order details, Payment |
| Rider | Home, Incoming request, Active delivery, Earnings, Onboarding / documents |
| Admin | Dashboard, Orders, Riders, Customers, Payments, Reports, Settings |

## 5. Design Notes

- Customer: few fields, clear status, always show what happens next.
- Rider: large tap targets, readable outdoors, one primary action per screen.
- Admin: tables, filters, live map, fast actions.
- Design every edge state: rejected, no riders, cancelled, payment failed, offline.

## 6. Next Steps

- [ ] Turn these into mid-fidelity wireframes in Figma
- [ ] Define the design system (colors, type, components)
- [ ] Map each screen to its API endpoints