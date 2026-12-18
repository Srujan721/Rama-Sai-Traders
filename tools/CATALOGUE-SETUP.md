# Shop catalogue in Google Sheets (prices, stock, offers, "Most ordered")

The website reads its products, prices, stock and offers from three tabs in the
same Google Sheet that logs the orders (**RST Orders**). Change a cell there and
the next time any customer opens or refreshes the website, it shows the change.
No change to the website files is needed.

If the sheet cannot be read (no internet to Google, tabs not set up yet, or a
broken tab), the website shows the list built into `index.html`, so the shop is
never empty.

## One-time setup (about 5 minutes)

1. Open the **RST Orders** Google Sheet and choose **Extensions > Apps Script**.
2. In `Code.gs`, select everything, delete it, and paste the whole of
   [`order-id-apps-script.gs`](order-id-apps-script.gs). Click **Save**.
3. In the function list at the top (next to **Run**), choose
   **setupCatalogue**, then click **Run**. If Google asks for permission,
   allow it as before. Three new tabs appear in the sheet: **Catalogue**,
   **Offers** and **Settings**, filled with today's website prices and the
   LAUNCH10 offer. Running it again never overwrites a tab that exists.
4. Click **Deploy > Manage deployments**, click the pencil (**Edit**), set
   **Version: New version**, and click **Deploy**. The web app URL stays the
   same, so nothing changes in the website.
5. Check: open the web app URL with `?catalogue=1` added at the end. It should
   show `{"ok":true,"products":[...` . Opening it does not use up an order ID.

## Catalogue tab: one row per product grade

| Column | What to enter |
| --- | --- |
| Category | Dropdown: Dry fruits, Nuts and seeds, Whole spices, Masala and more |
| Product | Name shown on the website. Rows with the same name show as one product with several grades. |
| Telugu name | Shown under the name. |
| Grade | Classic, Premium, Royal, Raw, Roasted, ... Leave blank if there is only one. |
| 100 g ... 1 packet | Price in ₹ for that pack size, **On request**, or blank if that size is not sold. Other entries are refused. |
| Stock | Dropdown: **In stock** / **Out of stock**. Out of stock: shown with an "Out of stock" label, cannot be added to the cart. |
| Show on website | Dropdown: **Yes** / **No**. No: hidden from the website. |
| Photo file | Photo in the website `images` folder, e.g. `images/almonds.webp`. Blank: the drawn icon. |

- New product: add a row. A new photo has to be added to the `images` folder
  of the website repository first.
- New pack size: insert a column before **Stock** with the size as its header,
  e.g. `2 kg`.
- If a customer already has an item in the cart and it goes out of stock or is
  hidden, the website removes it from the cart and tells them.

## Offers tab: one row per offer code

| Column | What to enter |
| --- | --- |
| Code | What the customer types or taps, e.g. LAUNCH10 (letters, numbers, - or _) |
| Offer text | Shown in the moving offer line and in the cart |
| Type | Dropdown: **Percent off**, **Flat ₹ off**, **Free delivery** |
| Value | Percent, or rupees. Blank for Free delivery. |
| Max discount ₹ | Upper limit for Percent off. Blank: no limit. |
| Minimum items total ₹ | Offer works only from this items total. Blank: any order. |
| Start date / End date | Optional. The offer is on only between these dates (India time). |
| Active | Dropdown: **Yes** turns the offer on, **No** turns it off. |
| Show in cart | **No**: not listed in the cart; works only when the customer types the code. |

To end the launch offer: set **Active** of LAUNCH10 to **No**. To start a new
offer: add a row, or set **Active** of one of the prepared rows (INTRO10,
FLAT50, FREEDEL) to **Yes**.

## Settings tab: "Most ordered" badge

| Setting | Default | Meaning |
| --- | --- | --- |
| Show Most ordered badge | Yes | No: no badges |
| Number of products with the badge | 3 | How many products get "★ Most ordered" |
| Days of orders counted | 30 | Orders from the last this many days count |
| Minimum orders for the badge | 1 | A product needs at least this many orders |

The count is the number of orders that included the product, read from the
**Items** column of the **Orders** tab. Out-of-stock products never show the
badge. The count is refreshed about every 5 minutes. Test orders also count;
delete their rows in the Orders tab to remove them.

## Notes

- The website keeps the last sheet it read in the customer's browser, so a
  returning customer sees the latest prices at once; a first-time visitor sees
  them a second or two after the page opens.
- Prices in the WhatsApp message and bill are always taken from what the
  website shows at the moment the customer sends the order.
- Editing the sheet needs no new deployment. Only changing the script code
  needs step 4 again.
