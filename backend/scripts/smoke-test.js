require("dotenv").config()

const API =
  process.env.API_URL || `http://localhost:${process.env.PORT || 5000}/api`
let passed = 0
let failed = 0

const call = async (method, path, body, token) => {
  const res = await fetch(API + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  let json = {}
  try {
    json = await res.json()
  } catch {
    /* no body */
  }
  return { status: res.status, body: json }
}

const check = (name, ok, info) => {
  if (ok) {
    passed++
    console.log(`PASS  ${name}`)
  } else {
    failed++
    console.log(`FAIL  ${name}${info ? "  " + JSON.stringify(info) : ""}`)
  }
}

;(async () => {
  const stamp = Date.now()
  let r = await call("GET", "/health")
  check("health check", r.status === 200)

  r = await call("GET", "/config")
  check("config endpoint", r.status === 200, r.body)
  const fee = r.body.data ? r.body.data.deliveryFee : 0

  r = await call("POST", "/auth/login", {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  })
  check(
    "admin login",
    r.status === 200 && r.body.data?.user?.role === "admin",
    r.body,
  )
  if (r.status !== 200) {
    console.log("Cannot continue without admin login. Run npm run seed first.")
    process.exit(1)
  }
  const admin = r.body.data.token

  // Auth
  const email = `test_${stamp}@example.com`
  const email2 = `test2_${stamp}@example.com`
  r = await call("POST", "/auth/register", {
    name: "Test User",
    email,
    password: "password123",
  })
  check(
    "register customer",
    r.status === 201 && r.body.data?.user?.role === "customer",
    r.body,
  )
  const cust = r.body.data?.token
  r = await call("POST", "/auth/register", {
    name: "Test User",
    email,
    password: "password123",
  })
  check("duplicate email rejected", r.status === 409, r.body)
  r = await call("POST", "/auth/register", {
    name: "X",
    email: `short_${stamp}@example.com`,
    password: "123",
  })
  check("short password rejected", r.status === 400, r.body)
  r = await call("POST", "/auth/register", {
    name: "Hacker",
    email: `h_${stamp}@example.com`,
    password: "password123",
    role: "admin",
  })
  check(
    "cannot self-register as admin",
    r.status === 201 && r.body.data?.user?.role === "customer",
    r.body,
  )
  r = await call("POST", "/auth/login", { email, password: "wrongpass1" })
  check("wrong password rejected", r.status === 401)
  r = await call("POST", "/auth/register", {
    name: "Second",
    email: email2,
    password: "password123",
  })
  const cust2 = r.body.data?.token

  r = await call("GET", "/auth/me")
  check("no token rejected", r.status === 401)
  r = await call("GET", "/auth/me", null, "not.a.token")
  check("bad token rejected", r.status === 401)
  r = await call("GET", "/orders", null, cust)
  check("customer blocked from admin orders list", r.status === 403)
  r = await call("GET", "/users", null, cust)
  check("customer blocked from users list", r.status === 403)

  // Catalog (admin)
  r = await call("POST", "/categories", { name: `Test Cat ${stamp}` }, admin)
  check("admin creates category", r.status === 201, r.body)
  const catId = r.body.data?._id
  r = await call(
    "POST",
    "/pizzas",
    { name: `Test Pizza ${stamp}`, category: catId, price: 500, stock: 3 },
    admin,
  )
  check("admin creates pizza", r.status === 201, r.body)
  const pizzaId = r.body.data?._id
  r = await call(
    "POST",
    "/pizzas",
    { name: `Nope ${stamp}`, category: catId, price: 1 },
    cust,
  )
  check("customer cannot create pizza", r.status === 403)
  r = await call(
    "POST",
    "/pizzas",
    { name: `Bad ${stamp}`, category: catId, price: -5 },
    admin,
  )
  check("negative price rejected", r.status === 400)
  r = await call(
    "GET",
    `/pizzas?search=${encodeURIComponent("Test Pizza " + stamp)}`,
  )
  check(
    "search finds pizza",
    r.status === 200 && r.body.data?.some((p) => p._id === pizzaId),
    r.body,
  )
  r = await call("GET", `/pizzas?category=${catId}&available=true`)
  check("category filter works", r.status === 200 && r.body.total === 1, r.body)

  // Orders and stock
  const order = (qty, token = cust, extra = {}) =>
    call(
      "POST",
      "/orders",
      {
        items: [{ pizza: pizzaId, quantity: qty }],
        deliveryAddress: "1 Test Street",
        phone: "03001234567",
        paymentMethod: "cod",
        ...extra,
      },
      token,
    )

  r = await order(5)
  check("order above stock rejected", r.status === 400, r.body)
  r = await call("GET", `/pizzas/${pizzaId}`)
  check(
    "stock unchanged after rejected order",
    r.body.data?.stock === 3,
    r.body.data,
  )

  r = await order(2, cust, { price: 1, total: 1 })
  check("order placed", r.status === 201, r.body)
  const orderId = r.body.data?._id
  check(
    "total calculated by server, ignores client price",
    r.body.data?.total === 1000 + fee,
    r.body.data,
  )
  r = await call("GET", `/pizzas/${pizzaId}`)
  check("stock reduced after order", r.body.data?.stock === 1, r.body.data)

  r = await call("GET", `/orders/${orderId}`, null, cust2)
  check("other customer cannot see order", r.status === 404)
  r = await call("GET", "/orders/my", null, cust)
  check(
    "order history lists the order",
    r.body.data?.some((o) => o._id === orderId),
  )

  // Status lifecycle
  r = await call(
    "PATCH",
    `/orders/${orderId}/status`,
    { status: "Delivered" },
    admin,
  )
  check("skipping statuses rejected", r.status === 400, r.body)
  r = await call(
    "PATCH",
    `/orders/${orderId}/status`,
    { status: "Confirmed" },
    cust,
  )
  check("customer cannot change status", r.status === 403)
  for (const s of ["Confirmed", "Preparing", "Out for Delivery", "Delivered"]) {
    r = await call("PATCH", `/orders/${orderId}/status`, { status: s }, admin)
    check(
      `status -> ${s}`,
      r.status === 200 && r.body.data?.status === s,
      r.body,
    )
  }
  check(
    "COD marked paid on delivery",
    r.body.data?.paymentStatus === "paid",
    r.body.data,
  )
  r = await call("PATCH", `/orders/${orderId}/cancel`, null, cust)
  check("delivered order cannot be cancelled", r.status === 400)

  r = await order(1)
  const order2 = r.body.data?._id
  r = await call("GET", `/pizzas/${pizzaId}`)
  check("stock is 0 after second order", r.body.data?.stock === 0, r.body.data)
  r = await order(1)
  check("sold out pizza rejected", r.status === 400, r.body)
  r = await call("PATCH", `/orders/${order2}/cancel`, null, cust)
  check(
    "customer cancels pending order",
    r.status === 200 && r.body.data?.status === "Cancelled",
    r.body,
  )
  r = await call("GET", `/pizzas/${pizzaId}`)
  check("stock restored after cancel", r.body.data?.stock === 1, r.body.data)
  r = await call("PATCH", `/orders/${order2}/cancel`, null, cust)
  check("double cancel rejected", r.status === 400)

  // Payments
  r = await call(
    "POST",
    "/payments/verify",
    {
      orderId,
      razorpay_order_id: "order_x",
      razorpay_payment_id: "pay_x",
      razorpay_signature: "bad",
    },
    cust,
  )
  check("verify rejects COD order or fake data", r.status === 400, r.body)

  // Admin
  r = await call("GET", "/admin/stats", null, admin)
  check(
    "admin stats",
    r.status === 200 && r.body.data?.totalOrders >= 2,
    r.body,
  )
  r = await call("GET", "/inventory", null, admin)
  check("inventory list", r.status === 200)
  r = await call("PUT", `/inventory/${pizzaId}`, { stock: 10 }, admin)
  check(
    "inventory update",
    r.status === 200 && r.body.data?.stock === 10,
    r.body,
  )

  // Cleanup
  r = await call("DELETE", `/pizzas/${pizzaId}`, null, admin)
  check("delete pizza", r.status === 200)
  r = await call("DELETE", `/categories/${catId}`, null, admin)
  check("delete category", r.status === 200)

  console.log(`\n${passed} passed, ${failed} failed`)
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error("Test run crashed:", e.message)
  process.exit(1)
})
