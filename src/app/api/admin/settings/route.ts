import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import {
  getAcceptableAccounts,
  addAcceptableAccount,
  updateAcceptableAccount,
  deleteAcceptableAccount,
  getAcceptableBanksAdmin,
  addAcceptableBank,
  updateAcceptableBank,
  deleteAcceptableBank,
  getAppSettings,
  updateAppSettings,
} from "@/actions/admin.actions";

async function checkAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") return null;
  return session;
}

export async function GET(req: NextRequest) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const type = req.nextUrl.searchParams.get("type");

  if (type === "accounts")
    return NextResponse.json(await getAcceptableAccounts());
  if (type === "banks")
    return NextResponse.json(await getAcceptableBanksAdmin());
  if (type === "settings") return NextResponse.json(await getAppSettings());

  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}

export async function POST(req: NextRequest) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  if (body.type === "account") {
    const { type, ...accountData } = body;
    return NextResponse.json(await addAcceptableAccount(accountData));
  }
  if (body.type === "bank")
    return NextResponse.json(await addAcceptableBank(body.name));
  if (body.type === "settings")
    return NextResponse.json(
      await updateAppSettings(body.defaultTransactionLimit),
    );

  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  if (body.type === "account") {
    const { type, id, ...accountData } = body;
    return NextResponse.json(await updateAcceptableAccount(id, accountData));
  }
  if (body.type === "bank")
    return NextResponse.json(await updateAcceptableBank(body.id, body.name));

  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  if (body.type === "account")
    return NextResponse.json(await deleteAcceptableAccount(body.id));
  if (body.type === "bank")
    return NextResponse.json(await deleteAcceptableBank(body.id));

  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}
