import dotenv from "dotenv";
dotenv.config();

import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";

async function main() {
  const adminEmail = "admin@superchatnepal.com";
  const adminPassword = "admin1234";
  const adminUsername = "admin";
  const adminDisplayName = "Super Admin";

  console.log("Seeding superadmin credentials...");

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  // 1. Check if admin user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: adminEmail },
    include: { profile: true },
  });

  let adminUser;

  if (existingUser) {
    console.log(`Updating existing admin user (${adminEmail})...`);
    adminUser = await prisma.user.update({
      where: { id: existingUser.id },
      data: {
        passwordHash,
        role: "admin",
      },
      include: { profile: true },
    });

    if (existingUser.profile) {
      await prisma.profile.update({
        where: { id: existingUser.id },
        data: {
          displayName: adminDisplayName,
        },
      });
    } else {
      await prisma.profile.create({
        data: {
          id: existingUser.id,
          username: adminUsername,
          displayName: adminDisplayName,
        },
      });
    }
  } else {
    console.log(`Creating new superadmin account (${adminEmail})...`);
    // Ensure username is not taken by another user
    const existingProfileWithUsername = await prisma.profile.findUnique({
      where: { username: adminUsername },
    });

    const finalUsername = existingProfileWithUsername ? `admin_${Date.now().toString(36)}` : adminUsername;

    adminUser = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email: adminEmail,
          passwordHash,
          role: "admin",
        },
      });

      await tx.profile.create({
        data: {
          id: createdUser.id,
          username: finalUsername,
          displayName: adminDisplayName,
        },
      });

      return tx.user.findUnique({
        where: { id: createdUser.id },
        include: { profile: true },
      });
    });
  }

  // 2. Enforce constraint: ONLY ONE ADMIN
  // Ensure no other accounts have admin privileges
  const otherAdmins = await prisma.user.updateMany({
    where: {
      email: { not: adminEmail },
      role: "admin",
    },
    data: {
      role: "streamer",
    },
  });

  if (otherAdmins.count > 0) {
    console.log(`Demoted ${otherAdmins.count} other user(s) to streamer. Only 1 superadmin active.`);
  }

  console.log("✅ Superadmin seeded successfully!");
  console.log(`Email:    ${adminEmail}`);
  console.log(`Role:     admin`);
  console.log(`Username: ${adminUser.profile?.username || adminUsername}`);
}

main()
  .catch((err) => {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
