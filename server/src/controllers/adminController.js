import prisma from "../config/prisma.js";

// 1. Platform-wide overview statistics
export const getAdminStats = async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [totalVerifiedAgg, totalDonationsCount, totalCreatorsCount, todayAgg, gatewayAgg, recentLedger] = await Promise.all([
      prisma.donation.aggregate({
        where: { status: "verified" },
        _sum: { amount: true },
        _count: { id: true },
        _avg: { amount: true },
      }),
      prisma.donation.count(),
      prisma.profile.count({ where: { user: { is: { role: { not: "admin" } } } } }),
      prisma.donation.aggregate({
        where: { status: "verified", createdAt: { gte: startOfToday } },
        _sum: { amount: true },
        _count: { id: true },
      }),
      prisma.donation.groupBy({
        by: ["paymentGateway"],
        where: { status: "verified" },
        _sum: { amount: true },
        _count: { id: true },
      }),
      prisma.donation.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          streamer: {
            select: { id: true, username: true, displayName: true },
          },
        },
      }),
    ]);

    const gateways = {
      esewa: { total: 0, count: 0 },
      khalti: { total: 0, count: 0 },
    };
    for (const gateway of gatewayAgg) {
      const key = (gateway.paymentGateway || "").toLowerCase();
      if (key === "esewa" || key === "khalti") {
        gateways[key] = {
          total: gateway._sum.amount || 0,
          count: gateway._count.id || 0,
        };
      }
    }

    res.status(200).json({
      totalRevenue: totalVerifiedAgg._sum.amount || 0,
      totalVerifiedCount: totalVerifiedAgg._count.id || 0,
      averageDonation: Math.round(totalVerifiedAgg._avg.amount || 0),
      totalDonationsCount,
      totalCreatorsCount,
      todayRevenue: todayAgg._sum.amount || 0,
      todayCount: todayAgg._count.id || 0,
      gateways,
      recentLedger: recentLedger.map((d) => ({
        id: d.id,
        supporterName: d.supporterName,
        amount: d.amount,
        gateway: d.paymentGateway,
        status: d.status,
        message: d.message,
        createdAt: d.createdAt,
        streamer: {
          id: d.streamer?.id,
          username: d.streamer?.username,
          displayName: d.streamer?.displayName || d.streamer?.username,
        },
      })),
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    res.status(500).json({ error: "Failed to fetch platform statistics." });
  }
};

// 2. All creators with revenue & donation counts
export const getAdminCreators = async (req, res) => {
  const { search } = req.query;

  try {
    const [creators, donationAgg] = await Promise.all([
      prisma.user.findMany({
        where: {
          role: { not: "admin" },
          profile: { isNot: null },
          ...(search
            ? {
                OR: [
                  { email: { contains: search, mode: "insensitive" } },
                  { profile: { username: { contains: search, mode: "insensitive" } } },
                  { profile: { displayName: { contains: search, mode: "insensitive" } } },
                ],
              }
            : {}),
        },
        include: { profile: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.donation.groupBy({
        by: ["streamerId"],
        where: { status: "verified" },
        _sum: { amount: true },
        _count: { id: true },
        _max: { createdAt: true },
      }),
    ]);

    const totalsByStreamer = new Map(donationAgg.map((row) => [row.streamerId, row]));
    const result = creators.map((c) => {
      const donationTotals = totalsByStreamer.get(c.profile.id);
      return {
        id: c.id,
        email: c.email,
        username: c.profile.username,
        displayName: c.profile.displayName || c.profile.username,
        bio: c.profile.bio || "",
        avatarUrl: c.profile.avatarUrl || null,
        themeColor: c.profile.themeColor || "#FF4D0A",
        totalCollected: donationTotals?._sum.amount || 0,
        donationCount: donationTotals?._count.id || 0,
        lastDonationAt: donationTotals?._max.createdAt || null,
        joinedAt: c.createdAt,
      };
    });

    res.status(200).json(result);
  } catch (err) {
    console.error("Admin creators error:", err);
    res.status(500).json({ error: "Failed to fetch creators list." });
  }
};

// 3. Single creator detailed view
export const getAdminCreatorDetail = async (req, res) => {
  const { id } = req.params;

  try {
    const creator = await prisma.user.findFirst({
      where: {
        role: { not: "admin" },
        OR: [{ id }, { profile: { username: id } }],
      },
      include: { profile: true },
    });

    if (!creator || !creator.profile) {
      return res.status(404).json({ error: "Creator not found." });
    }

    const [verifiedTotals, gatewayTotals, allDonations] = await Promise.all([
      prisma.donation.aggregate({
        where: { streamerId: creator.profile.id, status: "verified" },
        _sum: { amount: true },
        _count: { id: true },
        _avg: { amount: true },
        _max: { amount: true },
      }),
      prisma.donation.groupBy({
        by: ["paymentGateway"],
        where: { streamerId: creator.profile.id, status: "verified" },
        _sum: { amount: true },
        _count: { id: true },
      }),
      prisma.donation.findMany({
        where: { streamerId: creator.profile.id },
        orderBy: { createdAt: "desc" },
        take: 500,
      }),
    ]);
    const gateways = {
      esewa: { total: 0, count: 0 },
      khalti: { total: 0, count: 0 },
    };
    for (const gateway of gatewayTotals) {
      const key = (gateway.paymentGateway || "").toLowerCase();
      if (key === "esewa" || key === "khalti") {
        gateways[key] = {
          total: gateway._sum.amount || 0,
          count: gateway._count.id || 0,
        };
      }
    }

    res.status(200).json({
      creator: {
        id: creator.id,
        email: creator.email,
        username: creator.profile.username,
        displayName: creator.profile.displayName || creator.profile.username,
        bio: creator.profile.bio || "",
        avatarUrl: creator.profile.avatarUrl || null,
        themeColor: creator.profile.themeColor || "#FF4D0A",
        welcomeTitle: creator.profile.welcomeTitle || "Support My Stream",
        welcomeSub: creator.profile.welcomeSub || "",
        youtubeUrl: creator.profile.youtubeUrl || "",
        facebookUrl: creator.profile.facebookUrl || "",
        alertMinAmount: creator.profile.alertMinAmount || 0,
        alertDuration: creator.profile.alertDuration || 5,
        totalCollected: verifiedTotals._sum.amount || 0,
        donationCount: verifiedTotals._count.id || 0,
        avgDonation: Math.round(verifiedTotals._avg.amount || 0),
        highestDonation: verifiedTotals._max.amount || 0,
        gateways,
        joinedAt: creator.createdAt,
      },
      donations: allDonations.map((d) => ({
        id: d.id,
        supporterName: d.supporterName || "Anonymous",
        amount: d.amount || 0,
        gateway: d.paymentGateway || "eSewa",
        status: d.status || "verified",
        message: d.message || "",
        createdAt: d.createdAt,
        transactionId: d.transactionId || "",
      })),
    });
  } catch (err) {
    console.error("Admin creator detail error:", err);
    res.status(500).json({ error: "Failed to fetch creator details." });
  }
};

// 4. Complete Platform Transaction Ledger
export const getAdminDonations = async (req, res) => {
  const { streamerId, gateway, status, search, limit = 500 } = req.query;
  const parsedLimit = Number.parseInt(limit, 10);
  const take = Number.isFinite(parsedLimit)
    ? Math.max(1, Math.min(parsedLimit, 1000))
    : 500;

  try {
    const donations = await prisma.donation.findMany({
      where: {
        ...(streamerId ? { streamerId } : {}),
        ...(gateway && gateway !== "all" ? { paymentGateway: { equals: gateway, mode: "insensitive" } } : {}),
        ...(status && status !== "all" ? { status: { equals: status, mode: "insensitive" } } : {}),
        ...(search
          ? {
              OR: [
                { supporterName: { contains: search, mode: "insensitive" } },
                { message: { contains: search, mode: "insensitive" } },
                { streamer: { username: { contains: search, mode: "insensitive" } } },
                { streamer: { displayName: { contains: search, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      include: {
        streamer: {
          select: {
            id: true,
            username: true,
            displayName: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take,
    });

    const result = donations.map((d) => ({
      id: d.id,
      supporterName: d.supporterName,
      amount: d.amount,
      gateway: d.paymentGateway,
      status: d.status,
      message: d.message,
      transactionId: d.transactionId,
      createdAt: d.createdAt,
      streamer: {
        id: d.streamer?.id,
        username: d.streamer?.username,
        displayName: d.streamer?.displayName || d.streamer?.username,
      },
    }));

    res.status(200).json(result);
  } catch (err) {
    console.error("Admin donations ledger error:", err);
    res.status(500).json({ error: "Failed to fetch donation ledger." });
  }
};
