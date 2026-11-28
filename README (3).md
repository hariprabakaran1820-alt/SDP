# 🌾 Farmer Direct Market

**Reduce middlemen, increase farmer income.**

Farmer Direct Market is a web app that connects farmers directly with buyers. Farmers list their vegetables, fruits and grains. Buyers compare prices, place orders, receive a bill with an order number, and follow delivery. No sign-in is needed.

**Live website:** https://hariprabakaran1820-alt.github.io/Farmer-direct-market2/

Built by **Team Quantum Minds**, students of SKCET.

---

## Modules

| No. | Module | What it does |
|-----|--------|--------------|
| 1 | User Registration | Farmer and buyer details are entered once, with no password. A phone number identifies the user. |
| 2 | Farmer Product Listing | Add crop name, quantity, price and availability. |
| 3 | Buyer Marketplace | Browse products, filter by category, search, sort and compare prices. The lowest price is highlighted. |
| 4 | Order & Payment | Place an order and record payment details (UPI, card, bank transfer or cash on delivery). |
| 5 | Delivery Tracking | Shows order status: Placed, Packed, Out for delivery, Delivered. |

## Features

- **Two dashboards**
  - *Farmer dashboard:* overview (crops listed, orders to handle, delivered orders, earnings), my crops, and orders with status buttons.
  - *Buyer dashboard:* marketplace, place order, and my orders with tracking and summary.
- **Farmer price vs middlemen price:** the farmer sets both prices for each crop. Buyers see the middlemen price crossed out, the percentage they save, and can sort by biggest saving. The home page and every bill show how much buyers have saved.
- **Full crop list:** 32 vegetables, 24 fruits and rice, each with an emoji and a typical price.
- **Bill with order number:** each order gets a number (FDM1001, FDM1002, ...) and a bill. The bill can be sent to the buyer's WhatsApp number or printed and saved as a PDF.
- **Order notification:** buttons open WhatsApp or SMS with the order details ready to send to the farmer.
- **Price calculator:** compares the farmer's price with the market price and shows the saving.
- **Home, About and Contact pages.**

## How to use

**Farmer**
1. Open **Farmer dashboard** and enter name, phone number and village.
2. Go to **My crops** and add crops with quantity and price.
3. Go to **Orders** to see incoming orders, and press the status button as the order moves along.

**Buyer**
1. Open **Buyer dashboard** and browse the **Marketplace**.
2. Press **Order this** on a crop, then fill in name, phone, WhatsApp number, address, quantity and payment.
3. Check **My orders** for the bill, the delivery tracker and the buttons to send the bill and order by WhatsApp.

Demo farmers are available with the phone numbers `9000000001` and `9000000002`.

## Run it on your computer

There is nothing to install. Download `index.html` and open it in a web browser.

## Put it online with GitHub Pages

1. Create a public repository on GitHub.
2. Upload `index.html` to the main folder of the repository.
3. Open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. After about a minute the site is live at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

## Settings you can change

Open `index.html` and look near the top of the `<script>` section:

| Setting | Meaning |
|---------|---------|
| `CUR` | Currency symbol (default `₹`). |
| `COUNTRY_CODE` | Added in front of 10-digit phone numbers for WhatsApp and SMS (default `91`). |
| `OWNER_PHONE` | Optional 10-digit number that also gets a "WhatsApp project owner" button for every order. |
| `CROPS` | The crop list, with emoji, category and typical middlemen (market) price. Sample farmer prices are set to 78% of it. |

## Limitations

- **Data stays in each visitor's browser.** The site is static and uses the browser's `localStorage`. A listing made on one device does not appear on another. For shared data, add a backend such as Firebase or Supabase.
- **No sign-in means no privacy.** Anyone who knows a phone number can open that farmer's dashboard or look up that buyer's orders.
- **WhatsApp and SMS are not sent automatically.** The buttons open the app with the message ready, and the user presses send. Automatic sending needs the WhatsApp Business API or an SMS service on a server.
- **Payments are only recorded.** The site does not move money. Real payments need a payment gateway such as Razorpay.

## Built with

- HTML, CSS and JavaScript in a single file (`index.html`), with no frameworks
- Browser `localStorage` for data
- Google Fonts (Bricolage Grotesque and Source Sans 3)
- GitHub Pages for hosting

## Team

**Quantum Minds** (students of SKCET)

- Divyasri S
- Hari Prabakaran S
- Ishaanath Gokul I

© 2026 Farmer Direct Market
