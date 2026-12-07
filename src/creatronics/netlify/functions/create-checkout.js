const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { items } = JSON.parse(event.body);

    if (!items || !items.length) {
      return { statusCode: 400, body: JSON.stringify({ error: "Cart is empty" }) };
    }

    // Map cart items to Stripe line items
    // You must create corresponding Prices in Stripe Dashboard and put their IDs here
    const PRICE_MAP = {
      "aura-pro": "price_REPLACE_AURA_PRO",
      "apex-case": "price_REPLACE_APEX_CASE"
    };

    const line_items = items.map(item => {
      const priceId = PRICE_MAP[item.productId];
      if (!priceId || priceId.includes("REPLACE")) {
        throw new Error(`Missing Stripe Price ID for ${item.productId}`);
      }
      return {
        price: priceId,
        quantity: item.qty
      };
    });

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      success_url: `${event.headers.origin || "https://yoursite.com"}/?success=true`,
      cancel_url: `${event.headers.origin || "https://yoursite.com"}/`,
      shipping_address_collection: {
        allowed_countries: ["US", "CA", "GB", "AU", "HK", "SG", "JP", "KR"]
      },
      allow_promotion_codes: true
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ url: session.url })
    };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message })
    };
  }
};
