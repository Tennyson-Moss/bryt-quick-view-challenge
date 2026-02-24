import { NextResponse } from "next/server";
import { client } from "@/lib/shopify/serverClient";
import { getProduct } from "@/lib/shopify/graphql/query";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const handle = searchParams.get("handle");

  if (!handle) {
    return NextResponse.json({ error: "Missing handle" }, { status: 400 });
  }

  const resp = await (client as any).request(getProduct as any, {
  variables: { handle },
});

return NextResponse.json(resp.data?.product ?? null);
}