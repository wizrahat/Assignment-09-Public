// actions.js
"use server";
import { signIn } from "@/auth";
import { userModel } from "@/models/user-model";
import { dbConnect } from "@/service/mongo";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";

export async function login(formData) {
  await dbConnect();
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false,
    });
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.message) {
        case "MISSING_CREDENTIALS":
          return { error: "Please provide both email and password" };
        case "USER_NOT_FOUND":
          return { error: "No account found with this email" };
        case "INVALID_PASSWORD":
          return { error: "Incorrect password" };
        case "GOOGLE_ACCOUNT":
          return { error: "Please sign in with Google for this account" };
        default:
          return { error: "Incorrect Email or Password." };
      }
    }
    throw error;
  }
}
export async function register(data) {
  const { fname, lname, email, password } = data;
  let status = { text: "", status: "" };
  await dbConnect();

  const hashedPassword = await bcrypt.hash(password, 5);

  const newUser = {
    name: `${fname} ${lname}`,
    email,
    password: hashedPassword,
  };

  try {
    const existingUser = await userModel.findOne({
      $or: [{ email: email }, { name: newUser.name }],
    });
    if (existingUser) {
      if (existingUser.name === newUser.name) {
        status = {
          text: "An Account With this name already exists",
          status: "error",
        };
      }
      if (existingUser.email === newUser.email) {
        status = {
          text: "An Account With this email already exists",
          status: "error",
        };
      }
    } else {
      await userModel.create(newUser);
      status = {
        text: "Account Created Successfully",
        status: "success",
      };
    }
  } catch (err) {
    status = {
      text: "Unexpected Error.Please try again",
      status: "error",
    };
  }
  return status;
}
