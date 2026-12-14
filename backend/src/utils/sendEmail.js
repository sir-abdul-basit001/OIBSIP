const nodemailer = require("nodemailer")

let transporter
const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: Number(process.env.EMAIL_PORT) === 465,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    })
  }
  return transporter
}

const sendEmail = async ({ to, subject, html }) => {
  if (
    !process.env.EMAIL_USER ||
    !process.env.EMAIL_PASS ||
    !process.env.EMAIL_HOST
  ) {
    console.warn("Email skipped: email settings are missing in .env")
    return false
  }
  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      html,
    })
    return true
  } catch (err) {
    console.error("Email failed:", err.message)
    return false
  }
}

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  )

const money = (n) => `${process.env.CURRENCY || "INR"} ${Number(n).toFixed(2)}`

const itemsTable = (order) =>
  order.items
    .map(
      (i) =>
        `<tr><td>${esc(i.name)}</td><td>${i.quantity}</td><td>${money(i.price * i.quantity)}</td></tr>`,
    )
    .join("")

const sendOrderPlacedEmail = (order, user) =>
  sendEmail({
    to: user.email,
    subject: `Order confirmation #${String(order._id).slice(-6).toUpperCase()}`,
    html: `<h2>Thanks for your order, ${esc(user.name)}</h2>
      <table border="1" cellpadding="6" cellspacing="0"><tr><th>Item</th><th>Qty</th><th>Price</th></tr>${itemsTable(order)}</table>
      <p>Subtotal: ${money(order.subtotal)}<br>Delivery: ${money(order.deliveryFee)}<br><b>Total: ${money(order.total)}</b></p>
      <p>Payment: ${order.paymentMethod === "cod" ? "Cash on delivery" : "Paid online"}<br>Address: ${esc(order.deliveryAddress)}</p>`,
  })

const sendStatusEmail = (order, user) =>
  sendEmail({
    to: user.email,
    subject: `Order #${String(order._id).slice(-6).toUpperCase()} is now ${order.status}`,
    html: `<p>Hi ${esc(user.name)},</p><p>Your order status changed to <b>${esc(order.status)}</b>.</p>`,
  })

module.exports = { sendEmail, sendOrderPlacedEmail, sendStatusEmail }
