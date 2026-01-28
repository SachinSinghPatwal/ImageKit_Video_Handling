import { connectToDB } from "@/lib/db";
import User from "@/models/User";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and Password are required" },
        { status: 400 },
      );
    }
    await connectToDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: "User Already Exist" },
        { status: 400 },
      );
    }

    const newUser = await User.create({
      email,
      password,
    });
    return NextResponse.json(
      { message: "User Registered", data: newUser },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Error while registering User ${error.message}`);
    }
    throw new Error(`${error}`);
  }
}
