# NeighbourPlate (working name): clickable prototype

A demo of a Toronto marketplace where home cooks and small food makers sell to their neighbours. It's built to show the idea and collect feedback before anything real gets built.

**Live demo:** https://planb438.github.io/neighbourplate-demo/

## The idea
- Weekly pre-order "drops", not on-demand delivery. Makers cook only what's ordered.
- Pickup on drop day, or flat-fee delivery per maker.
- Home kitchens sell **low-risk foods only** (baked goods, sweets, pickles, sauces), as Ontario allows once the maker notifies public health and has a food handler certificate.
- Meals, meat and dairy dishes come from an inspected partner kitchen.
- The platform keeps a commission (15% in the demo, changeable in Admin settings).

## What you can click through
- **Public site:** cuisines (Punjabi, Indian, Sri Lankan, Caribbean, Bakery), types, veg/halal filters, search, sorting, maker pages, dish details with allergens, cart and checkout.
- **Buyer portal:** order history with a live status timeline, cancel, order again, saved makers.
- **Seller portal:** dashboard and payout, accept/decline orders and mark them ready, turn dishes on/off and set quantities, add a dish (with the home-kitchen rule enforced), compliance checklist.
- **Admin portal:** sales and commission, all orders with cancel/refund, suspend makers, approve or reject applications, flag listings that break the home-kitchen rule, settings.

There's no server or database. Everything is saved in the visitor's own browser, and the **Reset demo** link restores the starting data. All makers, dishes and customers are made up.

## Files
- `index.html`: page shell
- `styles.css`: design
- `data.js`: sample cuisines, makers, dishes, orders and applications
- `app.js`: pages, portals and the order flow
