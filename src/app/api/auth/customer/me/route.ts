import { NextResponse } from "next/server";
import { getCustomerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCustomerProfileByEmail } from "@/lib/customer-profile";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const customer = await getCustomerSession();
    if (!customer) {
      return NextResponse.json({ customer: null, profile: null, activeRental: null });
    }

    const normalizedEmail = customer.email.trim().toLowerCase();
    const [profile, activeRental, memberAccount] = await Promise.all([
      getCustomerProfileByEmail(normalizedEmail),
      prisma.rental.findFirst({
        where: {
          customerEmail: normalizedEmail,
          status: { in: ["PENDING", "APPROVED", "ACTIVE"] },
        },
        orderBy: { createdAt: "desc" },
        include: { gadget: true },
      }),
      prisma.memberAccount.findUnique({
        where: { email: normalizedEmail },
        select: { membershipPlan: true, status: true },
      }),
    ]);

    const activeMembershipPlan =
      memberAccount && memberAccount.status === "ACTIVE"
        ? memberAccount.membershipPlan
        : customer.membershipPlan;

    const mappedRental = activeRental
      ? { ...activeRental, phone: activeRental.gadget }
      : null;

    return NextResponse.json({
      customer: { ...customer, membershipPlan: activeMembershipPlan },
      profile,
      activeRental: mappedRental,
    });
  } catch {
    return NextResponse.json({ customer: null, profile: null, activeRental: null }, { status: 500 });
  }
}
