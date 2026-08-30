import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";
import { verifyMediaLibraryStaffSession } from "./cmsRouter";

process.env.JWT_SECRET ??= "cms-media-library-test-secret";

const staffSecret = () => new TextEncoder().encode(`${process.env.JWT_SECRET}_staff`);

async function signedStaffCookie(role: "admin" | "teacher" | "admissions") {
  const token = await new SignJWT({ staffId: 42, role, name: "CMS Test Staff" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("5m")
    .sign(staffSecret());
  return { headers: { cookie: `staff_session=${token}` } };
}

describe("CMS media library staff-session access", () => {
  it("accepts a valid admin staff session", async () => {
    const session = await verifyMediaLibraryStaffSession(await signedStaffCookie("admin"));
    expect(session).toMatchObject({ staffId: 42, role: "admin", name: "CMS Test Staff" });
  });

  it("rejects a missing staff session", async () => {
    await expect(verifyMediaLibraryStaffSession({ headers: {} })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rejects authenticated staff without the admin media-library role", async () => {
    await expect(verifyMediaLibraryStaffSession(await signedStaffCookie("teacher"))).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
