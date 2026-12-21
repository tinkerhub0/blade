/**
 * Fills a LOCAL Supabase with the people and entries from the design, for trying things out.
 *
 *   npx supabase db reset && npm run seed
 *
 * Everyone's password is "blade-demo". Sign in as anjali@example.com (owner) or dev@example.com (member).
 */
import { execFileSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";
import { chromium } from "playwright";

const cli = (...args) =>
  execFileSync("npx", ["supabase", ...args], { encoding: "utf8", shell: true, stdio: ["ignore", "pipe", "ignore"] });
const status = JSON.parse(cli("status", "--output", "json").match(/\{[\s\S]*\}/)[0]);
const { API_URL: url, SECRET_KEY: secret, PUBLISHABLE_KEY: publishable } = status;
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) throw new Error("This only runs against a local Supabase.");

const PASSWORD = "blade-demo";
const admin = createClient(url, secret, { auth: { persistSession: false } });

function must({ data, error }) {
  if (error) throw error;
  return data;
}

async function person(name, upi) {
  const email = `${name.split(" ")[0].toLowerCase()}@example.com`;
  const { user } = must(await admin.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true }));
  const db = createClient(url, publishable, { auth: { persistSession: false } });
  must(await db.auth.signInWithPassword({ email, password: PASSWORD }));
  must(await db.from("profiles").upsert({ id: user.id, name }));
  if (upi) must(await db.from("payment_details").upsert({ user_id: user.id, method: "upi", upi_id: upi }));
  return { id: user.id, name, db };
}

// Everything below goes through the same functions the app uses, then the dates are moved back.
const at = (day, hour = 11) => new Date(Date.UTC(2026, 11, day, hour - 5, 0)).toISOString();
const rupees = (n) => n * 100;
const backdate = async (table, id, columns) => must(await admin.from(table).update(columns).eq("id", id));
const latest = async (table, org, order) =>
  must(await admin.from(table).select("id").eq("org_id", org).order(order, { ascending: false }).limit(1).single()).id;

const browser = await chromium.launch();
const canvas = await browser.newPage({ deviceScaleFactor: 2 });

async function drawReceipt({ shop, sub = [], lines, total, foot, tilt = -1 }) {
  const row = ([a, b]) => `<p class="row"><span>${a}</span><span>${b}</span></p>`;
  await canvas.setContent(`
    <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&display=block" rel="stylesheet">
    <style>
      body { margin: 0; background: transparent; font: 15px/21.5px "DM Mono", monospace; color: #1d1b2e }
      #pad { display: inline-block; padding: 30px }
      #slip { width: 274px; padding: 34px 28px 48px; background: #fff; transform: rotate(${tilt}deg);
        clip-path: polygon(0 0, 100% 0, ${Array.from({ length: 37 }, (_, i) => `${100 - (i * 100) / 36}% calc(100% - ${i % 2 ? 0 : 8}px)`).join(",")}) }
      p { margin: 0; text-align: center; color: #5f5d72 } h1 { margin: 0 0 1px; font: 500 18px/24px "DM Mono"; text-align: center }
      hr { border: 0; border-top: 1px dashed #a9a8b8; margin: 18px 0 }
      .row { display: flex; justify-content: space-between; color: #1d1b2e; line-height: 31px }
      .total { font-weight: 500; font-size: 20px } #wrap { filter: drop-shadow(0 8px 16px rgb(29 27 46 / .18)) }
    </style>
    <div id="pad"><div id="wrap"><div id="slip">
      <h1>${shop}</h1>${sub.map((s) => `<p>${s}</p>`).join("")}<hr>
      ${lines.map(row).join("")}<hr><div class="total">${row(["TOTAL", total])}</div>
      ${foot ? `<p style="margin-top:14px">${foot}</p>` : ""}
    </div></div></div>`);
  await canvas.evaluate(() => document.fonts.ready);
  return canvas.locator("#pad").screenshot({ omitBackground: true });
}

async function receipt(org, who, { amount, title, day, art }) {
  const path = `${org.id}/${who.id}/${crypto.randomUUID()}.png`;
  must(await who.db.storage.from("receipts").upload(path, await drawReceipt(art), { contentType: "image/png" }));
  const id = must(
    await who.db.rpc("submit_receipt", {
      p_org: org.id, p_amount: rupees(amount), p_title: title,
      p_date: `2026-12-${String(day).padStart(2, "0")}`, p_file_path: path,
    }),
  );
  await backdate("receipts", id, { submitted_at: at(day, 10) });
  return id;
}

async function approve(owner, id, day) {
  must(await owner.db.rpc("approve_receipt", { p_receipt: id }));
  await backdate("receipts", id, { decided_at: at(day) });
}

async function donation(org, owner, { amount, name, message = "", day }) {
  must(await admin.rpc("donate", { p_slug: org.slug, p_amount: rupees(amount), p_name: name, p_message: message }));
  const id = await latest("donations", org.id, "created_at");
  if (!day) return;
  must(await owner.db.rpc("answer_donation", { p_donation: id, p_received: true }));
  await backdate("donations", id, { created_at: at(day, 9), decided_at: at(day) });
}

async function advance(org, owner, to, amount, day) {
  must(await owner.db.rpc("give_advance", { p_org: org.id, p_user: to.id, p_amount: rupees(amount) }));
  await backdate("advances", await latest("advances", org.id, "created_at"), { created_at: at(day) });
}

async function org(owner, name, budget, visibility, members, day) {
  const slug = must(
    await owner.db.rpc("create_org", { p_name: name, p_budget: rupees(budget), p_visibility: visibility }),
  );
  const { id } = must(await owner.db.from("orgs").select("id").eq("slug", slug).single());
  const { token } = must(await owner.db.from("org_invites").select("token").eq("org_id", id).single());
  for (const member of members) must(await member.db.rpc("accept_invite", { p_token: token }));
  must(await admin.from("budget_entries").update({ created_at: at(day) }).eq("org_id", id));
  return { id, slug };
}

const shop = (name, item, total) => ({ shop: name, lines: [[item, total]], total });

const anjali = await person("Anjali Menon", "anjali.menon@upi");
const dev = await person("Dev Thomas", "dev.thomas@upi");
const meera = await person("Meera Pillai", "meera.pillai@upi");
const fathima = await person("Fathima K", "fathima.k@upi");
const rahul = await person("Rahul Nair", "rahul.nair@upi");
const kiran = await person("Kiran Joseph");

const hack = await org(anjali, "Monsoon Hack", 5000, "public", [dev, meera, fathima, rahul], 8);
await donation(hack, anjali, { amount: 1500, name: "Nikhil Varma", day: 12 });
const banner = await receipt(hack, rahul, { amount: 850, title: "Banner printing", day: 13, art: shop("FLEX PRINTS", "Banner 6x3", "850") });
await approve(anjali, banner, 14);
must(await anjali.db.rpc("mark_paid", { p_org: hack.id, p_receipts: [banner], p_reference: "" }));
await backdate("receipts", banner, { paid_at: at(14, 15) });
await advance(hack, anjali, dev, 1500, 15);
const boards = await receipt(hack, fathima, { amount: 1240, title: "Extension boards, 4", day: 15, art: shop("CITY ELECTRICALS", "Ext board x4", "1,240") });
await approve(anjali, boards, 16);
await donation(hack, anjali, { amount: 1000, name: "Sana Rahman", message: "Good luck, all of you!", day: 17 });
await advance(hack, anjali, meera, 500, 18);
const stickers = await receipt(hack, dev, { amount: 600, title: "Sticker sheets", day: 18, art: shop("PRINT HOUSE", "Stickers x40", "600") });
await approve(anjali, stickers, 19);
await receipt(hack, rahul, {
  amount: 1120, title: "Snacks for 30", day: 20,
  art: {
    shop: "CORNER BAKERY", sub: ["Kaloor, Kochi", "20 Dec 2026, 4:12 pm"],
    lines: [["Samosa x40", "600"], ["Tea x30", "300"], ["Banana chips 1kg", "220"]], total: "1,120", foot: "Paid by UPI",
  },
});
await receipt(hack, meera, { amount: 340, title: "Name tags and markers", day: 21, art: shop("PAPER MART", "Tags, markers", "340") });

const film = await org(kiran, "Film Club", 3000, "invite", [anjali], 1);
const lights = await receipt(film, kiran, { amount: 720, title: "Lights", day: 3, art: shop("STAGE HIRE", "Lights 1 day", "720") });
await approve(kiran, lights, 3);
await approve(kiran, await receipt(film, anjali, { amount: 380, title: "tape and gels", day: 10, art: shop("STAGE HIRE", "Tape, gels", "380") }), 11);

const library = await org(kiran, "Street Library", 8000, "public", [anjali], 2);
await approve(kiran, await receipt(library, kiran, { amount: 1800, title: "Shelves", day: 6, art: shop("WOODCRAFT", "Shelf x3", "1,800") }), 6);
await advance(library, kiran, anjali, 1000, 9);

await browser.close();
console.log(`Seeded. Sign in as anjali@example.com or dev@example.com with "${PASSWORD}".`);
