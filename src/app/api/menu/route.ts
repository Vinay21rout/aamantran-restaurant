import { NextRequest, NextResponse } from "next/server";
import { addMenuItem, getMenuItems, updateMenuItem } from "@/lib/server-db";
import { requireStaffSession, sanitizeText } from "@/lib/security";
import { getSupabaseClient } from "@/lib/supabase";
import { MenuCategory, MenuItem } from "@/types/restaurant";

const ALLOWED_CATEGORIES: MenuCategory[] = [
  "Biryani",
  "Tandoori & Kebabs",
  "Curries & Mains",
  "Indo-Chinese",
  "Breads & Soups",
];

export async function GET() {
  try {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("menu_items")
        .select("*")
        .order("is_featured", { ascending: false });
      if (!error && data && data.length > 0) {
        const mapped: MenuItem[] = data.map((row) => ({
          id: row.id,
          name: row.name,
          category: row.category,
          dietary: row.dietary,
          price: row.price,
          description: row.description,
          image: row.image,
          available: row.available,
          tags: row.tags ?? [],
          spiceLevel: row.spice_level ?? 2,
          isFeatured: row.is_featured ?? false,
          prepNote: row.prep_note ?? undefined,
        }));
        return NextResponse.json({ items: mapped, source: "supabase" });
      }
    }

    const items = await getMenuItems();
    return NextResponse.json({ items, source: "local" });
  } catch (err) {
    console.error("GET /api/menu failed:", err);
    return NextResponse.json(
      { error: "Unable to load menu items." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!requireStaffSession(request)) {
    return NextResponse.json(
      { error: "Staff authentication required." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const id = sanitizeText(body.id, 80);
    const available =
      typeof body.available === "boolean" ? body.available : undefined;
    const price = body.price !== undefined ? Number(body.price) : undefined;
    const isFeatured =
      typeof body.isFeatured === "boolean" ? body.isFeatured : undefined;

    if (!id) {
      return NextResponse.json(
        { error: "Menu item id is required." },
        { status: 400 }
      );
    }
    if (price !== undefined && (Number.isNaN(price) || price < 20 || price > 10000)) {
      return NextResponse.json(
        { error: "Price must be between ₹20 and ₹10,000." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      const updatePayload: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      if (available !== undefined) updatePayload.available = available;
      if (price !== undefined) updatePayload.price = price;
      if (isFeatured !== undefined) updatePayload.is_featured = isFeatured;

      const { data, error } = await supabase
        .from("menu_items")
        .update(updatePayload)
        .eq("id", id)
        .select()
        .single();
      if (!error && data) {
        return NextResponse.json({ item: data, source: "supabase" });
      }
    }

    const updated = await updateMenuItem(id, { available, price, isFeatured });
    if (!updated) {
      return NextResponse.json({ error: "Menu item not found." }, { status: 404 });
    }
    return NextResponse.json({ item: updated, source: "local" });
  } catch (err) {
    console.error("PATCH /api/menu failed:", err);
    return NextResponse.json(
      { error: "Failed to update menu item." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!requireStaffSession(request)) {
    return NextResponse.json(
      { error: "Staff authentication required." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as Partial<MenuItem>;
    const cleanName = sanitizeText(body.name, 80);
    const cleanDescription = sanitizeText(
      body.description || "Freshly prepared Aamantran kitchen specialty.",
      240
    );
    const price = Number(body.price);

    if (
      !cleanName ||
      !body.category ||
      !ALLOWED_CATEGORIES.includes(body.category) ||
      (body.dietary !== "veg" && body.dietary !== "non-veg") ||
      Number.isNaN(price) ||
      price < 20 ||
      price > 10000
    ) {
      return NextResponse.json(
        { error: "Valid name, category, dietary type, and price (₹20+) are required." },
        { status: 400 }
      );
    }

    const safeImage =
      typeof body.image === "string" && body.image.startsWith("/images/")
        ? body.image
        : "/images/hero-biryani.jpg";

    const newItem: MenuItem = {
      id:
        cleanName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") +
        "-" +
        Date.now().toString().slice(-4),
      name: cleanName,
      category: body.category,
      dietary: body.dietary,
      price,
      description: cleanDescription,
      image: safeImage,
      available: body.available ?? true,
      tags: ["Chef's Special"],
      spiceLevel: 2,
      isFeatured: Boolean(body.isFeatured),
    };

    const created = await addMenuItem(newItem);
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/menu failed:", err);
    return NextResponse.json(
      { error: "Failed to create menu item." },
      { status: 500 }
    );
  }
}
